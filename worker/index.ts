import { applyGameAction, ensureGame, gameView, reconcileGame } from '../shared/game';
import { DurableObject } from 'cloudflare:workers';
import {
  CODE_PATTERN,
  AUTH_TIMEOUT_MS,
  HEARTBEAT_REQUEST,
  HEARTBEAT_RESPONSE,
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
import { nextRoomAlarm, type SocketDeadline } from './schedule';

interface Env {
  ROOMS: DurableObjectNamespace<Room>;
  ASSETS: Fetcher;
  ROOM_CREATION_LIMIT: RateLimit;
  ROOM_ADMISSION_LIMIT: RateLimit;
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
  let timer: ReturnType<typeof setTimeout>;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new RoomError('Request body timed out. Try again.', 408));
      void reader.cancel().catch(() => {});
    }, 5000);
  });
  try {
    while (true) {
      const { value, done } = await Promise.race([reader.read(), deadline]);
      if (done) break;
      length += value.byteLength;
      if (length > 2048) {
        void reader.cancel().catch(() => {});
        throw new RoomError('Request is too large.', 413);
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    clearTimeout(timer!);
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
        if (
          !(
            await env.ROOM_CREATION_LIMIT.limit({
              key: `create:${request.headers.get('CF-Connecting-IP') ?? 'local'}`,
            })
          ).success
        )
          return json(
            { error: 'Too many rooms created from this network. Wait a minute and try again.' },
            429,
          );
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
      if (
        !(
          await env.ROOM_ADMISSION_LIMIT.limit({
            key: `admit:${request.headers.get('CF-Connecting-IP') ?? 'local'}`,
          })
        ).success
      )
        return json(
          { error: 'Too many connection attempts from this network. Wait a minute and try again.' },
          429,
        );
      // Never carry a client-controlled stream into the room's serial critical
      // section: a stalled upload would stop gameplay, alarms and reconnections.
      if (match[2] === 'join') {
        const body = await readBody(request);
        normalizeName(body.name);
        await tokenHash(body.token);
        return env.ROOMS.get(env.ROOMS.idFromName(match[1])).fetch(
          new Request('https://room/join', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: body.name, token: body.token }),
          }),
        );
      }
      return env.ROOMS.get(env.ROOMS.idFromName(match[1])).fetch(
        new Request('https://room/socket', request),
      );
    } catch (error) {
      return failure(error);
    }
  },
} satisfies ExportedHandler<Env>;

export class Room extends DurableObject<Env> {
  private room: RoomData | undefined;
  private scheduledAlarm: number | null = null;
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair(HEARTBEAT_REQUEST, HEARTBEAT_RESPONSE),
    );
    ctx.blockConcurrencyWhile(async () => {
      [this.room, this.scheduledAlarm] = await Promise.all([
        ctx.storage.get<RoomData>('room'),
        ctx.storage.getAlarm(),
      ]);
    });
  }
  private lastSeen(socket: WebSocket, data: Attachment): number {
    return Math.max(
      data.lastSeen,
      this.ctx.getWebSocketAutoResponseTimestamp(socket)?.getTime() ?? 0,
    );
  }
  private sockets(): SocketDeadline[] {
    return this.ctx.getWebSockets().flatMap((socket) => {
      const data = socket.deserializeAttachment() as Attachment;
      return socket.readyState === WebSocket.OPEN
        ? [{ ...data, lastSeen: this.lastSeen(socket, data) }]
        : [];
    });
  }
  private connected(now = Date.now()): Set<string> {
    return new Set(
      this.sockets().flatMap((data) => {
        return data.playerId && now - data.lastSeen < HEARTBEAT_TIMEOUT_MS ? [data.playerId] : [];
      }),
    );
  }
  private async schedule(): Promise<void> {
    const next = this.room ? nextRoomAlarm(this.room, this.sockets()) : null;
    // Replace later as well as earlier deadlines: wins, pauses, auth and disconnects
    // must remove obsolete deadlines, including pre-fix five-second alarms.
    if (next === this.scheduledAlarm) return;
    if (next === null) await this.ctx.storage.deleteAlarm();
    else await this.ctx.storage.setAlarm(next);
    this.scheduledAlarm = next;
  }
  private async persist(changed = true): Promise<void> {
    if (this.room && changed) await this.ctx.storage.put('room', this.room);
    await this.schedule();
  }
  private maintain(now: number): boolean {
    if (!this.room) return false;
    const revision = this.room.revision;
    const disconnected = new Map<string, number>();
    for (const socket of this.ctx.getWebSockets()) {
      const data = socket.deserializeAttachment() as Attachment;
      if (socket.readyState !== WebSocket.OPEN) continue;
      const deadline = data.playerId
        ? this.lastSeen(socket, data) + HEARTBEAT_TIMEOUT_MS
        : data.openedAt + AUTH_TIMEOUT_MS;
      if (deadline > now) continue;
      if (data.playerId) disconnected.set(data.playerId, deadline);
      data.playerId = null;
      socket.serializeAttachment(data);
      socket.close(4000, 'Connection timed out.');
    }
    const connected = this.connected(now);
    let pauseAt = now;
    for (const member of this.room.members) {
      const lostAt = disconnected.get(member.id);
      if (lostAt !== undefined && !connected.has(member.id)) {
        member.lastSeen = lostAt;
        this.room.revision++;
      }
      if (this.room.game?.party.includes(member.id) && !connected.has(member.id)) {
        // A late alarm must pause at the missed liveness deadline, before charging
        // disconnected time to the timer. Never move the persisted anchor backwards.
        pauseAt = Math.min(pauseAt, lostAt ?? member.lastSeen + HEARTBEAT_TIMEOUT_MS);
      }
    }
    reconcileGame(this.room, connected, Math.max(this.room.game?.anchor ?? 0, pauseAt));
    pruneMembers(this.room, connected, now);
    return this.room.revision !== revision;
  }
  private send(socket: WebSocket, message: ServerMessage): void {
    try {
      socket.send(JSON.stringify(message));
    } catch {
      /* Close callback / liveness deadline reconciles presence. */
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
        const changed = this.maintain(now);
        await this.persist(changed);
        if (changed) this.broadcast();
        if (path === '/join') {
          const hash = await tokenHash(joinBody?.token);
          const revision = this.room.revision;
          const player = joinRoom(this.room, joinBody?.name, hash, now);
          await this.persist(this.room.revision !== revision);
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
          await this.schedule();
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
        // Closing sockets may still deliver frames, including a queued re-auth.
        if (socket.readyState !== WebSocket.OPEN) return;
        const now = Date.now();
        assertActive(this.room, now);
        const changed = this.maintain(now);
        await this.persist(changed);
        if (changed) this.broadcast();
        if (socket.readyState !== WebSocket.OPEN) return;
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
        if (typeof raw !== 'string' || raw.length > 1024)
          throw new RoomError('Invalid message.', 400);
        const message: unknown = JSON.parse(raw);
        if (!message || typeof message !== 'object' || !('type' in message))
          throw new RoomError('Invalid message.');
        if (message.type === 'auth') {
          if (data.playerId) throw new RoomError('This connection is already authenticated.');
          const hash = await tokenHash('token' in message ? message.token : undefined);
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
        // Exact ping frames are answered by the runtime. Keep compatibility with
        // older clients' noncanonical JSON without persisting heartbeat traffic.
        if (message.type === 'ping') {
          data.lastSeen = now;
          socket.serializeAttachment(data);
          await this.schedule();
          this.send(socket, { type: 'pong' });
          return;
        }
        data.lastSeen = now;
        member.lastSeen = now;
        socket.serializeAttachment(data);
        const revision = this.room.revision;
        if (message.type === 'signal') {
          applySignal(
            this.room,
            member,
            'sequence' in message ? message.sequence : undefined,
            this.connected(),
            now,
          );
          await this.persist(this.room.revision !== revision);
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
          await this.persist(this.room.revision !== revision);
          this.broadcast();
        } else if (message.type === 'leave') {
          if (!this.room.game || ['lobby', 'won'].includes(this.room.game.stage)) {
            this.room.members = this.room.members.filter((item) => item.id !== member.id);
            if (this.room.game) this.room.game.ready = [];
          }
          data.playerId = null;
          socket.serializeAttachment(data);
          socket.close(1000, 'Left room.');
          reconcileGame(this.room, this.connected(), now);
          this.room.revision++;
          await this.persist();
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
      data.playerId = null;
      socket.serializeAttachment(data);
      if (member && !this.connected().has(member.id)) {
        member.lastSeen = Date.now();
        reconcileGame(this.room!, this.connected(), Date.now());
        this.room!.revision++;
        await this.persist();
        this.broadcast();
      } else await this.schedule();
    });
  }
  async webSocketError(socket: WebSocket): Promise<void> {
    await this.webSocketClose(socket, 1011);
  }
  async alarm(): Promise<void> {
    await this.ctx.blockConcurrencyWhile(async () => {
      // getAlarm() is null during delivery. The cached deadline must agree, even
      // after recovery or an at-least-once retry.
      this.scheduledAlarm = null;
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
      const changed = this.maintain(now);
      await this.persist(changed);
      if (changed) this.broadcast();
    });
  }
}
