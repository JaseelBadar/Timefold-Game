import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { Room } from '../../worker/index';
import { nextRoomAlarm } from '../../worker/schedule';
import { createRoom, joinRoom } from '../../shared/room';
import { newGame } from '../../shared/game';
import {
  AUTH_TIMEOUT_MS,
  HEARTBEAT_TIMEOUT_MS,
  RECONNECT_GRACE_MS,
  HEARTBEAT_REQUEST,
  HEARTBEAT_RESPONSE,
  ROOM_TTL_MS,
  generateToken,
} from '../../shared/protocol';

const start = 1_800_000_000_000;
function fixture(stage = 'lobby', count = 2) {
  const room = createRoom('ABCDEFGH', start);
  for (let i = 0; i < count; i++) joinRoom(room, `Player ${i}`, `hash-${i}`, start);
  room.game = newGame();
  room.game.stage = stage;
  if (stage !== 'lobby') room.game.party = room.members.map((m) => m.id);
  if (!['lobby', 'won'].includes(stage)) room.game.anchor = start;
  return room;
}
class Socket {
  readyState = WebSocket.OPEN;
  sent = [];
  constructor(playerId, seen = start) {
    this.data = { playerId, openedAt: seen, lastSeen: seen, windowAt: seen, messages: 0 };
  }
  serializeAttachment(value) {
    this.data = structuredClone(value);
  }
  deserializeAttachment() {
    return structuredClone(this.data);
  }
  send(raw) {
    this.sent.push(JSON.parse(raw));
  }
  close(code) {
    this.readyState = WebSocket.CLOSING;
    this.code = code;
  }
}
async function harness(initial = fixture(), alarm = null, sockets = []) {
  const records = new Map([['allocated', true]]);
  if (initial) records.set('room', structuredClone(initial));
  const responses = new Map();
  let scheduled = alarm;
  const storage = {
    get: vi.fn(async (key) => structuredClone(records.get(key))),
    put: vi.fn(async (key, value) => {
      records.set(key, structuredClone(value));
    }),
    delete: vi.fn(async (key) => records.delete(key)),
    getAlarm: vi.fn(async () => scheduled),
    setAlarm: vi.fn(async (time) => {
      scheduled = time;
    }),
    deleteAlarm: vi.fn(async () => {
      scheduled = null;
    }),
  };
  let gate;
  const ctx = {
    storage,
    getWebSockets: () => sockets,
    getWebSocketAutoResponseTimestamp: (socket) => responses.get(socket) ?? null,
    setWebSocketAutoResponse: vi.fn(),
    blockConcurrencyWhile: (callback) => (gate = callback()),
  };
  let object = new Room(ctx, {});
  await gate;
  return {
    storage,
    records,
    responses,
    ctx,
    sockets,
    get object() {
      return object;
    },
    get scheduled() {
      return scheduled;
    },
    saved: () => structuredClone(records.get('room')),
    async recover() {
      object = new Room(ctx, {});
      await gate;
    },
    async fire(time = scheduled) {
      expect(time).not.toBeNull();
      vi.setSystemTime(time);
      scheduled = null;
      await object.alarm();
    },
    async day() {
      let alarms = 0;
      while (scheduled !== null && scheduled <= start + ROOM_TTL_MS) {
        if (++alarms > 10) throw Error('Idle room scheduled a recurring alarm loop');
        await this.fire();
      }
      return alarms;
    },
  };
}
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(start);
  vi.stubGlobal(
    'WebSocketRequestResponsePair',
    class {
      constructor(request, response) {
        this.request = request;
        this.response = response;
      }
    },
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('event deadlines', () => {
  it.each(['lobby', 'won', 'power', 'wall', 'door', 'exit'])(
    '%s has no five/30-second sweep',
    (stage) => {
      const room = fixture(stage, 0);
      if (!['lobby', 'won'].includes(stage)) room.game.paused = true;
      expect(nextRoomAlarm(room, [])).toBe(room.expiresAt);
    },
  );
  it('schedules the actual running timer, and removes it on pause, timeout, win or untimed play', () => {
    const room = fixture('power', 0);
    room.game.remainingMs = 7000;
    expect(nextRoomAlarm(room, [])).toBe(start + 7000);
    for (const field of ['paused', 'expired']) {
      room.game[field] = true;
      expect(nextRoomAlarm(room, [])).toBe(room.expiresAt);
      room.game[field] = false;
    }
    room.game.timed = false;
    expect(nextRoomAlarm(room, [])).toBe(room.expiresAt);
    room.game.stage = 'won';
    room.game.timed = true;
    expect(nextRoomAlarm(room, [])).toBe(room.expiresAt);
  });
  it('chooses auth, liveness, reconnect and absolute expiry deadlines', () => {
    const room = fixture();
    expect(nextRoomAlarm(room, [])).toBe(start + RECONNECT_GRACE_MS);
    expect(nextRoomAlarm(room, [{ playerId: null, openedAt: start, lastSeen: start }])).toBe(
      start + AUTH_TIMEOUT_MS,
    );
    const sockets = room.members.map((m) => ({ playerId: m.id, openedAt: start, lastSeen: start }));
    expect(nextRoomAlarm(room, sockets)).toBe(start + HEARTBEAT_TIMEOUT_MS);
    room.expiresAt = start + 1;
    expect(nextRoomAlarm(room, sockets)).toBe(start + 1);
  });
});

describe('real Room handlers with virtual time and counted storage', () => {
  it('audit: oversized frames cannot bypass the socket message budget', async () => {
    const room = fixture();
    const socket = new Socket(room.members[0].id);
    const h = await harness(room, null, [socket]);
    for (let i = 0; i < 16; i++) await h.object.webSocketMessage(socket, 'x'.repeat(1025));
    expect(socket.code).toBe(4003);
  });

  it('audit: a replaced closing socket cannot authenticate and evict its replacement', async () => {
    const room = fixture();
    const token = generateToken();
    room.members[0].tokenHash = createHash('sha256').update(token).digest('hex');
    const old = new Socket(null);
    old.close(4001);
    const current = new Socket(room.members[0].id);
    const h = await harness(room, null, [old, current]);
    await h.object.webSocketMessage(old, JSON.stringify({ type: 'auth', token }));
    expect(current.readyState).toBe(WebSocket.OPEN);
    expect(h.storage.put).not.toHaveBeenCalled();
  });

  it.each(['power', 'wall', 'door', 'exit', 'won'])(
    'an abandoned legacy %s room stops after recovery and expiry',
    async (stage) => {
      const h = await harness(fixture(stage), start + 5000);
      await h.fire();
      expect(h.scheduled).toBe(start + ROOM_TTL_MS);
      if (stage !== 'won') expect(h.saved().game.paused).toBe(true);
      await h.recover();
      expect(await h.day()).toBe(1);
      expect(h.saved()).toBeUndefined();
      expect(h.records.get('allocated')).toBe(true);
      expect(h.scheduled).toBeNull();
      await h.object.alarm(); // at-least-once duplicate delivery is harmless
      expect(h.scheduled).toBeNull();
    },
  );
  it.each([0, 1, 3])(
    'an idle lobby with %i seats needs at most reservation cleanup plus expiry',
    async (count) => {
      const room = fixture('lobby', count);
      const h = await harness(room, nextRoomAlarm(room, []));
      expect(await h.day()).toBe(count ? 2 : 1);
      expect(h.storage.put).toHaveBeenCalledTimes(count ? 1 : 0);
    },
  );
  it('times out an unauthenticated socket exactly once even if it sends runtime heartbeats', async () => {
    const room = fixture('won');
    const socket = new Socket(null);
    const h = await harness(room, start + AUTH_TIMEOUT_MS, [socket]);
    h.responses.set(socket, new Date(start + 9000));
    await h.fire();
    expect(socket.code).toBe(4000);
    expect(h.scheduled).toBe(room.expiresAt);
    expect(h.storage.put).not.toHaveBeenCalled();
    expect(await h.day()).toBe(1);
  });
  it('uses runtime heartbeat timestamps after hibernation without room writes or alarm reads', async () => {
    const room = fixture('power');
    const sockets = room.members.map((m) => new Socket(m.id));
    const h = await harness(room, start + HEARTBEAT_TIMEOUT_MS, sockets);
    expect(h.ctx.setWebSocketAutoResponse).toHaveBeenCalledWith(
      expect.objectContaining({ request: HEARTBEAT_REQUEST, response: HEARTBEAT_RESPONSE }),
    );
    for (const socket of sockets) h.responses.set(socket, new Date(start + 30_000));
    await h.recover();
    await h.fire();
    expect(h.scheduled).toBe(start + 75_000);
    expect(h.storage.put).not.toHaveBeenCalled();
    expect(h.storage.getAlarm).toHaveBeenCalledTimes(2); // constructors only
    expect(sockets.every((s) => s.readyState === WebSocket.OPEN)).toBe(true);
  });
  it('bounds eight-minute healthy-game watchdogs and writes only at the actual timeout', async () => {
    const room = fixture('power');
    const sockets = room.members.map((m) => new Socket(m.id));
    const h = await harness(room, start + HEARTBEAT_TIMEOUT_MS, sockets);
    let alarms = 0;
    for (let elapsed = 15_000; elapsed <= 480_000; elapsed += 15_000) {
      for (const socket of sockets) h.responses.set(socket, new Date(start + elapsed));
      if (h.scheduled <= start + elapsed) {
        alarms++;
        await h.fire(start + elapsed);
      }
    }
    expect(alarms).toBeLessThanOrEqual(16);
    expect(h.storage.put).toHaveBeenCalledTimes(1);
    expect(h.saved().game.expired).toBe(true);
  });
  it('recovers disconnect reservations, reconnects the same seat, and requires explicit resume', async () => {
    const token = generateToken();
    const room = fixture('power');
    room.members[0].tokenHash = createHash('sha256').update(token).digest('hex');
    const sockets = room.members.map((m) => new Socket(m.id));
    const h = await harness(room, start + HEARTBEAT_TIMEOUT_MS, sockets);
    vi.setSystemTime(start + 20_000);
    await h.object.webSocketClose(sockets[0], 1006);
    expect(h.saved().members[0].lastSeen).toBe(start + 20_000);
    expect(h.saved().game).toMatchObject({ paused: true, anchor: null, remainingMs: 460_000 });
    await h.recover();
    vi.setSystemTime(start + 80_000);
    h.responses.set(sockets[1], new Date(start + 80_000));
    const replacement = new Socket(null, start + 80_000);
    sockets.push(replacement);
    await h.object.webSocketMessage(replacement, JSON.stringify({ type: 'auth', token }));
    expect(h.saved().members).toHaveLength(2);
    expect(replacement.data.playerId).toBe(room.members[0].id);
    expect(h.saved().game.paused).toBe(true);
    await h.object.webSocketMessage(
      replacement,
      JSON.stringify({
        type: 'action',
        sequence: 1,
        runId: room.game.runId,
        action: { kind: 'resume' },
      }),
    );
    expect(h.saved().game).toMatchObject({
      paused: false,
      anchor: start + 80_000,
      remainingMs: 460_000,
    });
  });
  it('rejects lobby authentication after the recovered two-minute reservation expires', async () => {
    const token = generateToken();
    const room = fixture('lobby', 1);
    room.members[0].tokenHash = createHash('sha256').update(token).digest('hex');
    const h = await harness(room, start + RECONNECT_GRACE_MS);
    await h.recover();
    vi.setSystemTime(start + RECONNECT_GRACE_MS);
    const socket = new Socket(null, Date.now());
    h.sockets.push(socket);
    await h.object.webSocketMessage(socket, JSON.stringify({ type: 'auth', token }));
    expect(socket.code).toBe(4003);
    expect(socket.sent.at(-1)).toMatchObject({ type: 'error', fatal: true });
    expect(h.saved().members).toEqual([]);
    await h.object.webSocketClose(socket, 4003);
    expect(h.scheduled).toBe(room.expiresAt);
  });
  it('pauses at lost liveness, retains active seats and readiness rules, and stops empty-room alarms', async () => {
    const room = fixture('exit');
    room.game.exitReady = room.members.map((m) => m.id);
    const sockets = room.members.map((m) => new Socket(m.id));
    const h = await harness(room, start + HEARTBEAT_TIMEOUT_MS, sockets);
    await h.fire(start + 600_000); // delayed delivery, beyond the game deadline
    expect(h.saved().game).toMatchObject({
      paused: true,
      expired: false,
      remainingMs: 435_000,
      exitReady: [],
    });
    expect(h.saved().members).toHaveLength(2);
    expect(h.scheduled).toBe(room.expiresAt);
    // A later close callback cannot restart the grace period or polling.
    await h.object.webSocketClose(sockets[0], 1006);
    expect(h.scheduled).toBe(room.expiresAt);
    expect(await h.day()).toBe(1);
  });
  it('expires the running game exactly once and preserves timed-out progress', async () => {
    const room = fixture('door');
    room.game.remainingMs = 1000;
    const sockets = room.members.map((m) => new Socket(m.id));
    const h = await harness(room, start + 1000, sockets);
    await h.fire();
    expect(h.saved().game).toMatchObject({
      expired: true,
      anchor: null,
      remainingMs: 0,
      stage: 'door',
    });
    expect(h.scheduled).toBe(start + HEARTBEAT_TIMEOUT_MS);
    await h.fire();
    expect(h.scheduled).toBe(room.expiresAt);
    expect(await h.day()).toBe(1);
  });
  it('a real win removes the old game deadline and the last close leaves only expiry', async () => {
    const room = fixture('exit');
    room.game.remainingMs = 1000;
    room.game.exitReady = [room.members[0].id];
    const sockets = room.members.map((m) => new Socket(m.id));
    const h = await harness(room, start + 1000, sockets);
    await h.object.webSocketMessage(
      sockets[1],
      JSON.stringify({
        type: 'action',
        sequence: 1,
        runId: room.game.runId,
        action: { kind: 'exit', value: true },
      }),
    );
    expect(h.saved().game).toMatchObject({ stage: 'won', anchor: null });
    expect(h.scheduled).toBe(start + HEARTBEAT_TIMEOUT_MS);
    for (const socket of sockets) await h.object.webSocketClose(socket, 1000);
    expect(h.scheduled).toBe(room.expiresAt);
    expect(await h.day()).toBe(1);
  });
  it('rejects an expired seat and frees lobby reservations at the exact deadline', async () => {
    const room = fixture('lobby', 1);
    const h = await harness(room, start + RECONNECT_GRACE_MS);
    await h.fire();
    expect(h.saved().members).toEqual([]);
    expect(h.scheduled).toBe(room.expiresAt);
  });
  it('removes obsolete short alarms on a read and avoids duplicate-action writes', async () => {
    const room = fixture('won');
    const socket = new Socket(room.members[0].id);
    const h = await harness(room, start + 5000, [socket]);
    await h.object.webSocketMessage(
      socket,
      JSON.stringify({
        type: 'action',
        sequence: 1,
        runId: room.game.runId,
        action: { kind: 'chat', text: 'Hello' },
      }),
    );
    expect(h.storage.put).toHaveBeenCalledTimes(1);
    const saved = h.saved();
    await h.object.webSocketMessage(
      socket,
      JSON.stringify({
        type: 'action',
        sequence: 1,
        runId: room.game.runId,
        action: { kind: 'chat', text: 'Hello' },
      }),
    );
    expect(h.saved()).toEqual(saved);
    expect(h.storage.put).toHaveBeenCalledTimes(1);
    expect(h.scheduled).toBe(start + HEARTBEAT_TIMEOUT_MS);
  });
  it('supports old-client ping JSON without room persistence', async () => {
    const room = fixture('won', 1);
    const socket = new Socket(room.members[0].id);
    const h = await harness(room, start + HEARTBEAT_TIMEOUT_MS, [socket]);
    vi.setSystemTime(start + 10_000);
    await h.object.webSocketMessage(socket, '{ "type": "ping" }');
    expect(socket.sent.at(-1)).toEqual({ type: 'pong' });
    expect(h.storage.put).not.toHaveBeenCalled();
    expect(h.scheduled).toBe(start + 55_000);
  });
});
