import type { GameAction, GameView } from './game-types';
export const TIMELINES = [1986, 2026, 2066] as const;
export type Timeline = (typeof TIMELINES)[number];
export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
// 32 symbols, eight independent random selections: 40 bits of room-code entropy.
export const CODE_PATTERN = /^[A-HJ-NP-Z2-9]{8}$/;
export const TOKEN_PATTERN = /^[a-f0-9]{64}$/;
export const ROOM_TTL_MS = 24 * 60 * 60 * 1000;
export const RECONNECT_GRACE_MS = 120_000;
export const HEARTBEAT_INTERVAL_MS = 15_000;
export const HEARTBEAT_TIMEOUT_MS = 45_000;
export const AUTH_TIMEOUT_MS = 10_000;
// Exact wire strings let the hibernation runtime answer without invoking the room.
export const HEARTBEAT_REQUEST = JSON.stringify({ type: 'ping' });
export const HEARTBEAT_RESPONSE = JSON.stringify({ type: 'pong' });

export interface Player {
  id: string;
  name: string;
  timeline: Timeline;
  connected: boolean;
}
export interface Signal {
  count: number;
  lastPlayer: string | null;
  lastTimeline: Timeline | null;
}
export interface RoomSnapshot {
  code: string;
  revision: number;
  expiresAt: number;
  players: Player[];
  signal: Signal;
  game?: GameView;
}
export interface Session {
  code: string;
  token: string;
  playerId: string;
  name: string;
}
export type ClientMessage =
  | { type: 'auth'; token: string }
  | { type: 'ping' }
  | { type: 'signal'; sequence: number }
  | { type: 'leave' }
  | { type: 'action'; sequence: number; runId: string; action: GameAction };
export type ServerMessage =
  | { type: 'state'; room: RoomSnapshot; acknowledgedSequence: number }
  | { type: 'pong' }
  | { type: 'error'; message: string; fatal?: boolean };

export function generateCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (byte) => CODE_ALPHABET[byte % 32]).join('');
}
export function generateToken(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
}
export function normalizeName(value: unknown): string {
  if (typeof value !== 'string') throw new Error('Enter a player name.');
  const name = value.trim().replace(/\s+/g, ' ');
  if (name.length < 1 || name.length > 24 || /[\u0000-\u001f\u007f]/.test(name)) {
    throw new Error('Use a name between 1 and 24 characters.');
  }
  return name;
}
