import { describe, expect, it } from 'vitest';
import {
  CODE_PATTERN,
  RECONNECT_GRACE_MS,
  ROOM_TTL_MS,
  generateCode,
  generateToken,
  normalizeName,
} from '../../shared/protocol';
import {
  applySignal,
  assertActive,
  createRoom,
  joinRoom,
  pruneMembers,
  snapshot,
} from '../../shared/room';

const now = 100_000;
function setup() {
  const room = createRoom('ABCDEFGH', now);
  const ada = joinRoom(room, 'Ada', 'hash-a', now);
  const lin = joinRoom(room, 'Lin', 'hash-b', now);
  return { room, ada, lin, connected: new Set([ada.id, lin.id]) };
}
describe('room identities and membership', () => {
  it('generates correctly formatted random codes and private tokens', () => {
    const codes = new Set(Array.from({ length: 1000 }, generateCode));
    expect(codes.size).toBe(1000);
    for (const code of codes) expect(code).toMatch(CODE_PATTERN);
    expect(generateToken()).toMatch(/^[a-f0-9]{64}$/);
    expect(generateToken()).not.toBe(generateToken());
  });
  it('normalizes names and rejects missing, long or control-character names', () => {
    expect(normalizeName('  Ada   Lovelace ')).toBe('Ada Lovelace');
    for (const value of ['', ' '.repeat(10), 'a'.repeat(25), 42, null, 'bad\u0000name'])
      expect(() => normalizeName(value)).toThrow();
  });
  it('assigns all three timelines and rejects a fourth player', () => {
    const { room } = setup();
    joinRoom(room, 'Sam', 'hash-c', now);
    expect(room.members.map((member) => member.timeline)).toEqual([1986, 2026, 2066]);
    expect(() => joinRoom(room, 'Fourth', 'hash-d', now)).toThrow('full');
  });
  it('makes repeated joins with the same token idempotent', () => {
    const { room, ada } = setup();
    expect(joinRoom(room, 'Another name', 'hash-a', now)).toBe(ada);
    expect(room.members).toHaveLength(2);
  });
  it('rejects case-insensitive duplicate names', () => {
    const { room } = setup();
    expect(() => joinRoom(room, 'ADA', 'other-token', now)).toThrow('already');
  });
  it('holds a disconnected seat for two minutes, then reuses its role', () => {
    const { room, ada, lin } = setup();
    const connected = new Set([lin.id]);
    expect(pruneMembers(room, connected, now + RECONNECT_GRACE_MS - 1)).toBe(false);
    expect(pruneMembers(room, connected, now + RECONNECT_GRACE_MS)).toBe(true);
    expect(room.members).not.toContain(ada);
    expect(joinRoom(room, 'New traveler', 'new-hash', now + RECONNECT_GRACE_MS).timeline).toBe(
      1986,
    );
  });
  it('never prunes a live player just because their stored timestamp is old', () => {
    const { room, connected } = setup();
    expect(pruneMembers(room, connected, now + RECONNECT_GRACE_MS * 2)).toBe(false);
  });
  it('rejects missing and expired rooms at the boundary', () => {
    const { room } = setup();
    expect(() => assertActive(undefined, now)).toThrow('not found');
    expect(() => assertActive(room, now + ROOM_TTL_MS)).toThrow('expired');
    expect(() => joinRoom(room, 'Late', 'hash', now + ROOM_TTL_MS)).toThrow('expired');
  });
});
describe('authoritative signal reducer', () => {
  it('applies a signal once and acknowledges duplicates even after later actions', () => {
    const { room, ada, connected } = setup();
    expect(applySignal(room, ada, 1, connected, now)).toBe(true);
    expect(applySignal(room, ada, 1, connected, now + 1)).toBe(false);
    expect(applySignal(room, ada, 2, connected, now + 500)).toBe(true);
    expect(applySignal(room, ada, 1, connected, now + 1000)).toBe(false);
    expect(room.signal).toEqual({ count: 2, lastPlayer: 'Ada', lastTimeline: 1986 });
  });
  it('does not accept optimistic client totals or out-of-order sequences', () => {
    const { room, ada, connected } = setup();
    for (const sequence of [0, -1, 1.2, '1', Infinity, Number.MAX_SAFE_INTEGER + 1, undefined, 2]) {
      expect(() => applySignal(room, ada, sequence, connected, now)).toThrow();
    }
    expect(room.signal.count).toBe(0);
    expect(ada.lastSequence).toBe(0);
  });
  it('requires two connected members and rejects a disconnected actor', () => {
    const { room, ada, lin } = setup();
    expect(() => applySignal(room, ada, 1, new Set([ada.id]), now)).toThrow('two');
    expect(() => applySignal(room, ada, 1, new Set([lin.id]), now)).toThrow('Reconnect');
  });
  it('rate-limits new signals without consuming the sequence', () => {
    const { room, ada, connected } = setup();
    applySignal(room, ada, 1, connected, now);
    expect(() => applySignal(room, ada, 2, connected, now + 299)).toThrow('settle');
    expect(ada.lastSequence).toBe(1);
    expect(applySignal(room, ada, 2, connected, now + 300)).toBe(true);
  });
  it('supports simultaneous signals by independent actors', () => {
    const { room, ada, lin, connected } = setup();
    applySignal(room, ada, 1, connected, now);
    applySignal(room, lin, 1, connected, now);
    expect(room.signal.count).toBe(2);
    expect(ada.lastSequence).toBe(1);
    expect(lin.lastSequence).toBe(1);
  });
  it('deduplicates after storage serialization and rehydration', () => {
    const { room, ada, connected } = setup();
    applySignal(room, ada, 1, connected, now);
    const restored = JSON.parse(JSON.stringify(room)) as typeof room;
    expect(applySignal(restored, restored.members[0], 1, connected, now + 500)).toBe(false);
    expect(restored.signal.count).toBe(1);
  });
  it('exposes no token hashes or private action metadata in snapshots', () => {
    const { room, ada } = setup();
    const state = snapshot(room, new Set([ada.id]));
    expect(state.players[0].connected).toBe(true);
    expect(state.players[1].connected).toBe(false);
    expect(Object.keys(state.players[0]).sort()).toEqual(['connected', 'id', 'name', 'timeline']);
    expect(JSON.stringify(state)).not.toContain('hash-a');
    state.signal.count = 99;
    expect(room.signal.count).toBe(0);
  });
});
