import type { GameData } from './game';
import {
  RECONNECT_GRACE_MS,
  ROOM_TTL_MS,
  TIMELINES,
  normalizeName,
  type RoomSnapshot,
  type Signal,
  type Timeline,
} from './protocol';

export class RoomError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export interface Member {
  id: string;
  name: string;
  timeline: Timeline;
  tokenHash: string;
  lastSeen: number;
  lastSequence: number;
  lastSignalAt: number;
}
export interface RoomData {
  code: string;
  revision: number;
  expiresAt: number;
  members: Member[];
  signal: Signal;
  game?: GameData;
}
export function createRoom(code: string, now: number): RoomData {
  return {
    code,
    revision: 0,
    expiresAt: now + ROOM_TTL_MS,
    members: [],
    signal: { count: 0, lastPlayer: null, lastTimeline: null },
  };
}
export function assertActive(room: RoomData | undefined, now: number): asserts room is RoomData {
  if (!room || room.expiresAt <= now)
    throw new RoomError('Room not found or expired. Check the code or create a new room.', 404);
}
export function pruneMembers(room: RoomData, connected: ReadonlySet<string>, now: number): boolean {
  if (room.game && room.game.stage !== 'lobby') return false;
  const remaining = room.members.filter(
    (member) => connected.has(member.id) || now - member.lastSeen < RECONNECT_GRACE_MS,
  );
  if (remaining.length === room.members.length) return false;
  room.members = remaining;
  if (room.game) room.game.ready = [];
  room.revision++;
  return true;
}
export function joinRoom(room: RoomData, name: unknown, tokenHash: string, now: number): Member {
  assertActive(room, now);
  const existing = room.members.find((member) => member.tokenHash === tokenHash);
  if (existing) return existing;
  if (room.game && room.game.stage !== 'lobby')
    throw new RoomError(
      'This room has already started. Ask your friends to return to the lobby.',
      409,
    );
  const cleanName = normalizeName(name);
  const timeline = TIMELINES.find(
    (year) => !room.members.some((member) => member.timeline === year),
  );
  if (timeline === undefined)
    throw new RoomError('This room is full. Disconnected seats are held for two minutes.', 409);
  if (room.members.some((member) => member.name.toLowerCase() === cleanName.toLowerCase())) {
    throw new RoomError('That name is already in this room. Choose another name.', 409);
  }
  const member: Member = {
    id: crypto.randomUUID(),
    name: cleanName,
    timeline,
    tokenHash,
    lastSeen: now,
    lastSequence: 0,
    lastSignalAt: 0,
  };
  room.members.push(member);
  if (room.game) room.game.ready = [];
  room.revision++;
  return member;
}
export function applySignal(
  room: RoomData,
  member: Member,
  sequence: unknown,
  connected: ReadonlySet<string>,
  now: number,
): boolean {
  assertActive(room, now);
  if (!room.members.includes(member) || !connected.has(member.id))
    throw new RoomError('Reconnect before sending a signal.', 401);
  if (!Number.isSafeInteger(sequence) || (sequence as number) < 1)
    throw new RoomError('Invalid signal sequence.');
  const seq = sequence as number;
  if (seq <= member.lastSequence) return false;
  if (seq !== member.lastSequence + 1)
    throw new RoomError('Signal out of order. Reconnect and try again.');
  if (connected.size < 2)
    throw new RoomError('At least two connected players are needed to send a signal.');
  if (now - member.lastSignalAt < 300)
    throw new RoomError('Let the signal settle, then try again.', 429);
  member.lastSequence = seq;
  member.lastSignalAt = now;
  room.signal = {
    count: room.signal.count + 1,
    lastPlayer: member.name,
    lastTimeline: member.timeline,
  };
  room.revision++;
  return true;
}
export function snapshot(room: RoomData, connected: ReadonlySet<string>): RoomSnapshot {
  return {
    code: room.code,
    revision: room.revision,
    expiresAt: room.expiresAt,
    signal: { ...room.signal },
    players: room.members.map(({ id, name, timeline }) => ({
      id,
      name,
      timeline,
      connected: connected.has(id),
    })),
  };
}

// Normalize the occupied years before rotating. A surviving 2026 seat is not
// in the two-player cycle; mapping each old year independently can duplicate 1986.
export function assignTimelines(room: RoomData, rotate = false): void {
  const years: readonly Timeline[] = room.members.length === 2 ? [1986, 2066] : TIMELINES;
  if (
    new Set(room.members.map((m) => m.timeline)).size !== room.members.length ||
    room.members.some((m) => !years.includes(m.timeline))
  ) {
    [...room.members]
      .sort((a, b) => a.timeline - b.timeline)
      .forEach((m, i) => {
        m.timeline = years[i];
      });
  }
  if (rotate)
    room.members.forEach((m) => {
      m.timeline = years[(years.indexOf(m.timeline) + 1) % years.length];
    });
}
