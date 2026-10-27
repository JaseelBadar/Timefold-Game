import type { Timeline } from './protocol';

export type Stage = 'lobby' | 'power' | 'wall' | 'door' | 'exit' | 'won';
export type SymbolName = 'SUN' | 'WAVE' | 'LEAF' | 'STAR';
export type Feed = 'A' | 'B' | 'C' | 'D';
export type Bridge = 'UPPER' | 'LOWER';
export type Direction = 'WINDOW' | 'DOOR';
export type Axis = 'COLUMN' | 'ROW';
export type PuzzleStage = 'power' | 'wall' | 'door';
export type Contribution = 'feed' | 'bridge' | 'shutter' | 'lens' | 'code';
export interface TimelineEffect {
  id: number;
  playerId: string;
  name: string;
  year: Timeline;
  text: string;
}
export interface RelayMessage {
  id: number;
  name: string;
  year: Timeline;
  text: string;
}
export type GameAction =
  | { kind: 'ready'; value: boolean }
  | { kind: 'start' }
  | { kind: 'timed'; value: boolean }
  | { kind: 'rotate' }
  | { kind: 'feed'; value: Feed }
  | { kind: 'bridge'; value: Bridge }
  | { kind: 'shutter'; value: number }
  | { kind: 'lens'; value: Direction }
  | { kind: 'code'; value: string }
  | { kind: 'exit'; value: boolean }
  | { kind: 'pause' | 'resume' | 'continue' | 'restart' }
  | { kind: 'hint'; stage: PuzzleStage }
  | { kind: 'chat'; text: string };
export interface GameView {
  runId: string;
  stage: Stage;
  hostId: string | null;
  ready: string[];
  exitReady: string[];
  votes: string[];
  timed: boolean;
  paused: boolean;
  expired: boolean;
  extraTime: boolean;
  remainingMs: number;
  elapsedMs: number;
  serverNow: number;
  running: boolean;
  feed: Feed | null;
  bridge: Bridge | null;
  shutter: number | null;
  lens: Direction | null;
  aperture: boolean;
  event: string;
  effect: TimelineEffect | null;
  sequenceResult: { sequence: number; matched: boolean } | null;
  contributions: { playerId: string; actions: Contribution[] }[];
  relay: RelayMessage[];
  hintLevel: number;
  hint: string | null;
  clues: {
    routing?: Record<SymbolName, Feed>;
    coil?: SymbolName;
    intact?: Bridge;
    removable?: number[];
    passages?: number[];
    detectors?: number[];
    inscription?: Direction;
    first?: SymbolName;
    key?: Record<SymbolName, string>;
    moves?: Axis[];
    projection?: SymbolName[];
  };
}
export const cellName = (cell: number) =>
  `${['Top', 'Middle', 'Bottom'][Math.floor(cell / 3)]} row, ${['left', 'center', 'right'][cell % 3]} column`;
