// Server-only content. The browser imports game-types, never this module.
import type { Axis, Bridge, Direction, Feed, SymbolName } from './game-types';
export interface Puzzle {
  routing: Record<SymbolName, Feed>;
  coil: SymbolName;
  intact: Bridge;
  removable: number[];
  passages: number[];
  detectors: number[];
  shutter: number;
  lens: Direction;
  projection: SymbolName[];
  first: SymbolName;
  moves: Axis[];
  key: Record<SymbolName, string>;
}
export const PUZZLES: Puzzle[] = [
  {
    routing: { SUN: 'A', WAVE: 'C', LEAF: 'D', STAR: 'B' },
    coil: 'WAVE',
    intact: 'UPPER',
    removable: [0, 2, 5, 7],
    passages: [1, 2, 5, 8],
    detectors: [0, 4, 5, 8],
    shutter: 5,
    lens: 'WINDOW',
    projection: ['SUN', 'WAVE', 'LEAF', 'STAR'],
    first: 'SUN',
    moves: ['COLUMN', 'ROW', 'COLUMN'],
    key: { SUN: '4', WAVE: '2', LEAF: '7', STAR: '9' },
  },
  {
    routing: { SUN: 'C', WAVE: 'D', LEAF: 'A', STAR: 'B' },
    coil: 'STAR',
    intact: 'LOWER',
    removable: [1, 3, 6, 8],
    passages: [0, 3, 6, 7],
    detectors: [1, 2, 6, 7],
    shutter: 6,
    lens: 'DOOR',
    projection: ['WAVE', 'STAR', 'SUN', 'LEAF'],
    first: 'STAR',
    moves: ['ROW', 'COLUMN', 'ROW'],
    key: { SUN: '8', WAVE: '5', LEAF: '3', STAR: '1' },
  },
  {
    routing: { SUN: 'B', WAVE: 'A', LEAF: 'D', STAR: 'C' },
    coil: 'LEAF',
    intact: 'UPPER',
    removable: [1, 2, 4, 6],
    passages: [0, 1, 2, 8],
    detectors: [1, 3, 6, 8],
    shutter: 1,
    lens: 'WINDOW',
    projection: ['LEAF', 'SUN', 'STAR', 'WAVE'],
    first: 'STAR',
    moves: ['COLUMN', 'ROW', 'COLUMN'],
    key: { SUN: '6', WAVE: '4', LEAF: '2', STAR: '8' },
  },
];
export function solution(p: Puzzle): string {
  let at = p.projection.indexOf(p.first);
  const path = [at];
  for (const axis of p.moves) {
    at ^= axis === 'COLUMN' ? 2 : 1;
    path.push(at);
  }
  return path.map((index) => p.key[p.projection[index]]).join('');
}
