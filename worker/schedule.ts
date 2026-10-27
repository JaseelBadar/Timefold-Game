import type { RoomData } from '../shared/room';
import { AUTH_TIMEOUT_MS, HEARTBEAT_TIMEOUT_MS, RECONNECT_GRACE_MS } from '../shared/protocol';

export interface SocketDeadline {
  playerId: string | null;
  openedAt: number;
  lastSeen: number;
}

// One alarm represents the earliest real event. No stage has a polling interval.
export function nextRoomAlarm(room: RoomData, sockets: readonly SocketDeadline[]): number {
  let next = room.expiresAt;
  const game = room.game;
  if (
    game &&
    game.stage !== 'lobby' &&
    game.stage !== 'won' &&
    !game.paused &&
    !game.expired &&
    game.timed &&
    game.anchor !== null
  ) {
    next = Math.min(next, game.anchor + game.remainingMs);
  }
  for (const socket of sockets) {
    next = Math.min(
      next,
      socket.playerId ? socket.lastSeen + HEARTBEAT_TIMEOUT_MS : socket.openedAt + AUTH_TIMEOUT_MS,
    );
  }
  if (!game || game.stage === 'lobby') {
    const connected = new Set(
      sockets.flatMap((socket) => (socket.playerId ? [socket.playerId] : [])),
    );
    for (const member of room.members) {
      if (!connected.has(member.id)) next = Math.min(next, member.lastSeen + RECONNECT_GRACE_MS);
    }
  }
  return next;
}
