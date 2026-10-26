import { applyGameAction, ensureGame, gameView, reconcileGame } from '../shared/game';
import { DurableObject } from 'cloudflare:workers';
import {
  CODE_PATTERN,
  HEARTBEAT_TIMEOUT_MS,
  TOKEN_PATTERN,
  generateCode,
  normalizeName,
  type ServerMessage,
} from '../shared/protocol';
import {
  RoomError,
  applySignal,
  assertActive,
  createRoom,
  joinRoom,
  pruneMembers,
  snapshot,
  type RoomData,
} from '../shared/room';

interface Env {
  ROOMS: DurableObjectNamespace<Room>;
  ASSETS: Fetcher;
}
interface Attachment {
  playerId: string | null;
  openedAt: number;
  lastSeen: number;
  windowAt: number;
  messages: number;
}
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
function failure(error: unknown): Response {
  return json(
    { error: error instanceof Error ? error.message : 'Unable to complete this request.' },
    error instanceof RoomError ? error.status : 400,
  );
}
async function readBody(request: Request): Promise<Record<string, unknown>> {
  if (!request.headers.get('content-type')?.includes('application/json'))
    throw new RoomError('Send JSON.', 415);
  const reader = request.body?.getReader();
  if (!reader) throw new RoomError('Missing request body.');
  let text = '';
  let length = 0;
  const decoder = new TextDecoder();
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > 2048) {
      await reader.cancel();
      throw new RoomError('Request is too large.', 413);
    }
    text += decoder.decode(value, { stream: true });
  }
  text += decoder.decode();
  try {
    const result: unknown = JSON.parse(text);
    if (!result || typeof result !== 'object' || Array.isArray(result)) throw new Error();
    return result as Record<string, unknown>;
  } catch {
    throw new RoomError('Invalid JSON.');
  }
}
async function tokenHash(token: unknown): Promise<string> {
  if (typeof token !== 'string' || !TOKEN_PATTERN.test(token))
    throw new RoomError('Invalid player session.', 401);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    const origin = request.headers.get('origin');
    // Browser mutations and upgrades must originate on the application itself.
    if (origin && origin !== url.origin) return json({ error: 'Origin is not allowed.' }, 403);
    try {
      if (url.pathname === '/api/health' && request.method === 'GET') return json({ ok: true });
      if (url.pathname === '/api/rooms' && request.method === 'POST') {
        const body = await readBody(request);
        normalizeName(body.name);
        await tokenHash(body.token);
        for (let attempt = 0; attempt < 5; attempt++) {
          const code = generateCode();
          const response = await env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(
            new Request(`https://room/create/${code}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(body),
            }),
          );
          if (response.status !== 409) return response;
        }
        throw new RoomError('Unable to allocate a room. Try again.', 503);
      }
      const match = /^\/api\/rooms\/([^/]+)\/(join|socket)$/.exec(url.pathname);
      if (!match || !CODE_PATTERN.test(match[1]))
        return json({ error: 'Room not found. Check the eight-character code.' }, 404);
      if (match[2] === 'join' && request.method !== 'POST')
        return json({ error: 'Method not allowed.' }, 405);
      if (
        match[2] === 'socket' &&
        (request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket')
      ) {
        return json({ error: 'A WebSocket connection is required.' }, 426);
      }
      return env.ROOMS.get(env.ROOMS.idFromName(match[1])).fetch(
        new Request(`https://room/${match[2]}`, request),
      );
    } catch (error) {
      return failure(error);
    }
  },
} satisfies ExportedHandler<Env>;

export class Room extends DurableObject<Env> {
  private room: RoomData | undefined;
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.room = await ctx.storage.get<RoomData>('room');
    });
  }
  private connected(): Set<string> {
    return new Set(
      this.ctx.getWebSockets().flatMap((socket) => {
        const data = socket.deserializeAttachment() as Attachment;
        return socket.readyState === WebSocket.OPEN &&
          data.playerId &&
          Date.now() - data.lastSeen < HEARTBEAT_TIMEOUT_MS
          ? [data.playerId]
          : [];
      }),
    );
  }
  private async persist(): Promise<void> {
    if (this.room) {
      await this.ctx.storage.put('room', this.room);
      // One alarm also expires abandoned rooms, unauthenticated sockets and stale seats.
      const next = Math.min(
        this.room.expiresAt,
        Date.now() + (this.room.game?.stage && this.room.game.stage !== 'lobby' ? 5_000 : 30_000),
        this.room.game?.anchor !== null && this.room.game?.timed
          ? this.room.game.anchor + this.room.game.remainingMs
          : Infinity,
      );
      const scheduled = await this.ctx.storage.getAlarm();
      if (scheduled === null || next < scheduled) await this.ctx.storage.setAlarm(next);
    }
  }
  private send(socket: WebSocket, message: ServerMessage): void {
    try {
      socket.send(JSON.stringify(message));
    } catch {
      /* Close callback / heartbeat sweep reconciles presence. */
    }
  }
  private broadcast(): void {
    if (!this.room) return;
    const connected = this.connected();
    const room = snapshot(this.room, connected);
    for (const socket of this.ctx.getWebSockets()) {
      const attachment = socket.deserializeAttachment() as Attachment;
      const member = this.room.members.find((item) => item.id === attachment.playerId);
      if (member)
        this.send(socket, {
          type: 'state',
          room: { ...room, game: gameView(this.room, member, connected, Date.now()) },
          acknowledgedSequence: member.lastSequence,
        });
    }
  }
  async fetch(request: Request): Promise<Response> {
    return this.ctx.blockConcurrencyWhile(async () => {
      try {
        const path = new URL(request.url).pathname;
        const now = Date.now();
        if (path.startsWith('/create/')) {
          // Never reuse a code, including after expiry: old invitations cannot address a new room.
          if (await this.ctx.storage.get('allocated')) throw new RoomError('Code collision.', 409);
          const body = await readBody(request);
          const hash = await tokenHash(body.token);
          const room = createRoom(path.split('/')[2], now);
          const player = joinRoom(room, body.name, hash, now);
          this.room = room;
          ensureGame(room);
          await this.ctx.storage.put('allocated', true);
          await this.persist();
          return json({ code: room.code, playerId: player.id, name: player.name }, 201);
        }
        // Consume a forwarded HTTP body before returning even when the room is missing.
        const joinBody = path === '/join' ? await readBody(request) : undefined;
        assertActive(this.room, now);
        if (path === '/join') {
          const hash = await tokenHash(joinBody?.token);
          pruneMembers(this.room, this.connected(), now);
          const player = joinRoom(this.room, joinBody?.name, hash, now);
          await this.persist();
          this.broadcast();
          return json({ code: this.room.code, playerId: player.id, name: player.name });
        }
        if (path === '/socket') {
          if (this.ctx.getWebSockets().length >= 12)
            throw new RoomError('Too many connection attempts. Try again shortly.', 429);
          const pair = new WebSocketPair();
          const [client, server] = Object.values(pair);
          this.ctx.acceptWebSocket(server);
          server.serializeAttachment({
            playerId: null,
            openedAt: now,
            lastSeen: now,
            windowAt: now,
            messages: 0,
          } satisfies Attachment);
          await this.persist();
          return new Response(null, { status: 101, webSocket: client });
        }
        return json({ error: 'Not found.' }, 404);
      } catch (error) {
        return failure(error);
      }
    });
  }
  async webSocketMessage(socket: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    await this.ctx.blockConcurrencyWhile(async () => {
      try {
        const now = Date.now();
        assertActive(this.room, now);
        if (typeof raw !== 'string' || raw.length > 1024)
          throw new RoomError('Invalid message.', 400);
        const data = socket.deserializeAttachment() as Attachment;
        if (now - data.windowAt >= 1000) {
          data.windowAt = now;
          data.messages = 0;
        }
        data.messages++;
        socket.serializeAttachment(data);
        if (data.messages > 15) {
          this.send(socket, {
            type: 'error',
            message: 'Too many messages. Rejoin the room to continue.',
            fatal: true,
          });
          socket.close(4003, 'Message limit exceeded.');
          return;
        }
        const message: unknown = JSON.parse(raw);
        if (!message || typeof message !== 'object' || !('type' in message))
          throw new RoomError('Invalid message.');
        if (message.type === 'auth') {
          if (data.playerId) throw new RoomError('This connection is already authenticated.');
          const hash = await tokenHash('token' in message ? message.token : undefined);
          pruneMembers(this.room, this.connected(), now);
          const member = this.room.members.find((item) => item.tokenHash === hash);
          if (!member) throw new RoomError('Your seat expired. Join the room again.', 401);
          for (const other of this.ctx.getWebSockets()) {
            if (
              other !== socket &&
              (other.deserializeAttachment() as Attachment).playerId === member.id
            ) {
              const old = other.deserializeAttachment() as Attachment;
              old.playerId = null;
              other.serializeAttachment(old);
              other.close(4001, 'Session opened in another tab.');
            }
          }
          data.playerId = member.id;
          data.lastSeen = now;
          socket.serializeAttachment(data);
          member.lastSeen = now;
          reconcileGame(this.room, this.connected(), now);
          this.room.revision++;
          await this.persist();
          this.broadcast();
          return;
        }
        const member = this.room.members.find((item) => item.id === data.playerId);
        if (!member) throw new RoomError('Authenticate your player session first.', 401);
        data.lastSeen = now;
        member.lastSeen = now;
        socket.serializeAttachment(data);
        const gameChanged = reconcileGame(this.room, this.connected(), now);
        if (gameChanged) {
          await this.persist();
          this.broadcast();
        }
        if (message.type === 'ping') {
          await this.persist();
          this.send(socket, { type: 'pong' });
        } else if (message.type === 'signal') {
          applySignal(
            this.room,
            member,
            'sequence' in message ? message.sequence : undefined,
            this.connected(),
            now,
          );
          await this.persist();
          this.broadcast();
        } else if (message.type === 'action') {
          const input = message as Record<string, unknown>;
          applyGameAction(
            this.room,
            member,
            input.sequence,
            input.runId,
            input.action,
            this.connected(),
            now,
          );
          await this.persist();
          this.broadcast();
        } else if (message.type === 'leave') {
          if (!this.room.game || ['lobby', 'won'].includes(this.room.game.stage)) {
            this.room.members = this.room.members.filter((item) => item.id !== member.id);
            if (this.room.game) this.room.game.ready = [];
          }
          data.playerId = null;
          socket.serializeAttachment(data);
          reconcileGame(this.room, this.connected(), now);
          this.room.revision++;
          await this.persist();
          socket.close(1000, 'Left room.');
          this.broadcast();
        } else {
          throw new RoomError('Unknown action.');
        }
      } catch (error) {
        const fatal = error instanceof RoomError && [401, 404].includes(error.status);
        this.send(socket, {
          type: 'error',
          message: error instanceof Error ? error.message : 'Invalid message.',
          fatal,
        });
        if (fatal) socket.close(4003, 'Session rejected.');
      }
    });
  }
  async webSocketClose(socket: WebSocket, code: number): Promise<void> {
    await this.ctx.blockConcurrencyWhile(async () => {
      const data = socket.deserializeAttachment() as Attachment;
      // Browsers may report reserved sentinel codes (1005/1006), which cannot be sent.
      const replyCode = code === 1000 || (code >= 3000 && code <= 4999) ? code : 1000;
      socket.close(replyCode, 'Connection closed.');
      const member = this.room?.members.find((item) => item.id === data.playerId);
      if (member && !this.connected().has(member.id)) {
        member.lastSeen = Date.now();
        reconcileGame(this.room!, this.connected(), Date.now());
        this.room!.revision++;
        await this.persist();
        this.broadcast();
      }
    });
  }
  async webSocketError(socket: WebSocket): Promise<void> {
    await this.webSocketClose(socket, 1011);
  }
  async alarm(): Promise<void> {
    await this.ctx.blockConcurrencyWhile(async () => {
      if (!this.room) return;
      const now = Date.now();
      if (this.room.expiresAt <= now) {
        for (const socket of this.ctx.getWebSockets()) {
          this.send(socket, {
            type: 'error',
            message: 'This room has expired. Create a new room.',
            fatal: true,
          });
          socket.close(4003, 'Room expired.');
        }
        this.room = undefined;
        await this.ctx.storage.delete('room');
        return;
      }
      let changed = false;
      for (const socket of this.ctx.getWebSockets()) {
        const data = socket.deserializeAttachment() as Attachment;
        if (
          (!data.playerId && now - data.openedAt > 10_000) ||
          now - data.lastSeen >= HEARTBEAT_TIMEOUT_MS
        ) {
          socket.close(4000, 'Connection timed out.');
          changed = true;
        }
      }
      changed = pruneMembers(this.room, this.connected(), now) || changed;
      changed = reconcileGame(this.room, this.connected(), now) || changed;
      if (changed) this.room.revision++;
      await this.persist();
      if (changed) this.broadcast();
    });
  }
}
