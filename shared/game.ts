import type { Member, RoomData } from './room';
import { RoomError } from './room';
import type { Timeline } from './protocol';
import {
  cellName,
  type GameAction,
  type GameView,
  type PuzzleStage,
  type Stage,
  type Contribution,
} from './game-types';
import { PUZZLES, solution } from './puzzles';

export interface GameData {
  runId: string;
  config: number;
  stage: Stage;
  party: string[];
  ready: string[];
  exitReady: string[];
  votes: string[];
  timed: boolean;
  paused: boolean;
  expired: boolean;
  extraTime: boolean;
  remainingMs: number;
  elapsedMs: number;
  anchor: number | null;
  feed: GameView['feed'];
  bridge: GameView['bridge'];
  shutter: number | null;
  lens: GameView['lens'];
  event: string;
  relay: GameView['relay'];
  nextMessage: number;
  hints: Record<PuzzleStage, number>;
  effect?: GameView['effect'];
  sequenceResult?: GameView['sequenceResult'];
  contributions?: Record<string, Contribution[]>;
}
export function newGame(config = 0, timed = true): GameData {
  return {
    runId: crypto.randomUUID(),
    config,
    stage: 'lobby',
    party: [],
    ready: [],
    exitReady: [],
    votes: [],
    timed,
    paused: false,
    expired: false,
    extraTime: false,
    remainingMs: 480_000,
    elapsedMs: 0,
    anchor: null,
    feed: null,
    bridge: null,
    shutter: null,
    lens: null,
    event: 'Someone is waiting in another year.',
    relay: [],
    nextMessage: 1,
    hints: { power: 0, wall: 0, door: 0 },
    effect: null,
    sequenceResult: null,
    contributions: {},
  };
}
export function ensureGame(room: RoomData): GameData {
  return (room.game ??= newGame());
}
const active = (g: GameData) => g.stage !== 'lobby' && g.stage !== 'won';
const allHere = (g: GameData, connected: ReadonlySet<string>) =>
  g.party.every((id) => connected.has(id));
export function reconcileGame(
  room: RoomData,
  connected: ReadonlySet<string>,
  now: number,
): boolean {
  const g = ensureGame(room);
  let changed = false;
  if (active(g) && g.anchor !== null) {
    const delta = Math.max(0, now - g.anchor);
    const elapsed = g.timed ? Math.min(delta, g.remainingMs) : delta;
    g.elapsedMs += elapsed;
    if (g.timed) g.remainingMs = Math.max(0, g.remainingMs - delta);
    g.anchor = now;
    if (g.timed && g.remainingMs === 0) {
      g.expired = true;
      g.anchor = null;
      g.event = 'The window closed. Your progress is safe.';
      changed = true;
    }
  }
  if (active(g) && !allHere(g, connected)) {
    if (!g.paused) {
      g.paused = true;
      g.anchor = null;
      g.event = 'A year went quiet. Time is paused until everyone returns.';
      changed = true;
    }
    const ready = g.exitReady.filter((id) => connected.has(id));
    if (ready.length !== g.exitReady.length) {
      g.exitReady = ready;
      changed = true;
    }
  }
  if (changed) room.revision++;
  return changed;
}
function need(condition: unknown, message: string): asserts condition {
  if (!condition) throw new RoomError(message);
}
function toggle(ids: string[], id: string, value: boolean) {
  return value ? [...ids.filter((x) => x !== id), id] : ids.filter((x) => x !== id);
}
function isAction(value: unknown): value is GameAction {
  return !!value && typeof value === 'object' && 'kind' in value && typeof value.kind === 'string';
}
export function applyGameAction(
  room: RoomData,
  member: Member,
  sequence: unknown,
  runId: unknown,
  action: unknown,
  connected: ReadonlySet<string>,
  now: number,
): void {
  need(Number.isSafeInteger(sequence) && (sequence as number) > 0, 'Invalid action sequence.');
  if ((sequence as number) <= member.lastSequence) return;
  need(sequence === member.lastSequence + 1, 'Action out of order. Reconnect and try again.');
  const g = ensureGame(room);
  need(runId === g.runId, 'This action belongs to an earlier run. Try again.');
  need(isAction(action), 'Invalid game action.');
  need(room.members.includes(member) && connected.has(member.id), 'Reconnect before acting.');
  const host = room.members.find((m) => connected.has(m.id));
  const p = PUZZLES[g.config];
  const middle: Timeline = g.party.length === 2 ? 2066 : 2026;
  const phase = (stage: Stage, year?: Timeline) => {
    need(g.stage === stage, 'This station is not available now.');
    need(
      !g.paused && !g.expired && allHere(g, connected),
      'The room is paused. Continue when everyone is connected.',
    );
    if (year) need(member.timeline === year, `Only ${year} can use this control.`);
  };
  switch (action.kind) {
    case 'chat': {
      need(
        typeof action.text === 'string' &&
          action.text.trim().length > 0 &&
          action.text.length <= 240 &&
          !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(action.text),
        'Use 1 to 240 characters.',
      );
      g.relay.push({
        id: g.nextMessage++,
        name: member.name,
        year: member.timeline,
        text: action.text.trim(),
      });
      g.relay = g.relay.slice(-50);
      break;
    }
    case 'ready':
      need(
        g.stage === 'lobby' && typeof action.value === 'boolean',
        'Readiness is only available in the lobby.',
      );
      g.ready = toggle(g.ready, member.id, action.value);
      break;
    case 'timed':
      need(
        g.stage === 'lobby' && host?.id === member.id && typeof action.value === 'boolean',
        'The lobby host chooses the timer.',
      );
      g.timed = action.value;
      g.ready = [];
      break;
    case 'rotate': {
      need(g.stage === 'lobby', 'Change years in the lobby.');
      const years: Timeline[] = room.members.length === 2 ? [1986, 2066] : [1986, 2026, 2066];
      room.members.forEach((m) => {
        m.timeline =
          room.members.length === 2
            ? m.timeline === 1986
              ? 2066
              : 1986
            : years[(years.indexOf(m.timeline) + 1) % years.length];
      });
      g.ready = [];
      break;
    }
    case 'start': {
      need(g.stage === 'lobby' && host?.id === member.id, 'The lobby host starts the experiment.');
      need(
        room.members.length >= 2 &&
          room.members.every((m) => connected.has(m.id) && g.ready.includes(m.id)),
        'Everyone must be connected and ready.',
      );
      if (room.members.length === 2) {
        if (
          !room.members.some((m) => m.timeline === 1986) ||
          !room.members.some((m) => m.timeline === 2066)
        ) {
          const ordered = [...room.members].sort((a, b) => a.timeline - b.timeline);
          ordered[0].timeline = 1986;
          ordered[1].timeline = 2066;
        }
      }
      g.party = room.members.map((m) => m.id);
      g.stage = 'power';
      g.anchor = now;
      g.event = 'Restore the light. Describe your clue to the other years.';
      break;
    }
    case 'feed':
      phase('power', 1986);
      need(['A', 'B', 'C', 'D'].includes(action.value), 'Unknown feed.');
      g.feed = action.value;
      g.event = '1986 changed the feed. A current travels forward.';
      break;
    case 'bridge':
      phase('power', middle);
      need(['UPPER', 'LOWER'].includes(action.value), 'Unknown bridge.');
      g.bridge = action.value;
      g.event = `${middle} moved the bridge. Check whether light reaches the receiver.`;
      break;
    case 'shutter':
      phase('wall', 1986);
      need(
        Number.isInteger(action.value) && p.removable.includes(action.value),
        'That cover is fixed. Choose a removable cover.',
      );
      g.shutter = action.value;
      g.lens = null;
      g.event =
        g.shutter === p.shutter
          ? 'An opening reaches the lens. 1986 can read the back of the cover.'
          : 'No complete light path. Compare all three maps.';
      break;
    case 'lens':
      phase('wall', middle);
      need(g.shutter === p.shutter, 'Find a clear aperture first.');
      need(['WINDOW', 'DOOR'].includes(action.value), 'Unknown lens direction.');
      g.lens = action.value;
      g.event = 'The lens catches the light, but misses the projection wall.';
      break;
    case 'code':
      phase('door', 2066);
      need(
        typeof action.value === 'string' && /^[0-9]{4}$/.test(action.value),
        'Enter exactly four digits.',
      );
      g.sequenceResult = { sequence: sequence as number, matched: action.value === solution(p) };
      if (action.value === solution(p)) {
        g.stage = 'exit';
        g.event = 'The lock releases across the fold. Everyone, stand at the door.';
      } else
        g.event =
          'The sequence did not match. Check the first symbol, the movements, then the original key.';
      break;
    case 'exit':
      phase('exit');
      need(typeof action.value === 'boolean', 'Invalid readiness.');
      g.exitReady = toggle(g.exitReady, member.id, action.value);
      if (g.party.every((id) => g.exitReady.includes(id))) {
        g.stage = 'won';
        g.anchor = null;
        g.event = 'You found each other.';
      }
      break;
    case 'pause':
      need(active(g) && !g.expired, 'No active timer to pause.');
      g.paused = true;
      g.anchor = null;
      g.event = `${member.name} paused the room. Your progress is safe.`;
      break;
    case 'resume':
      need(
        active(g) && g.paused && !g.expired && allHere(g, connected),
        'Wait until everyone reconnects.',
      );
      g.paused = false;
      g.anchor = now;
      g.event = 'Everyone is here. Continue where you left off.';
      break;
    case 'continue':
      need(g.expired && allHere(g, connected), 'Everyone must reconnect before continuing.');
      g.expired = false;
      g.timed = false;
      g.extraTime = true;
      g.paused = false;
      g.exitReady = [];
      g.anchor = now;
      g.event = 'Take the time you need. Find the way out together.';
      break;
    case 'hint': {
      need(['power', 'wall', 'door'].includes(action.stage), 'Unknown hint.');
      const order: Stage[] = ['lobby', 'power', 'wall', 'door', 'exit', 'won'];
      need(
        order.indexOf(g.stage) >= order.indexOf(action.stage),
        'This clue has not been discovered yet.',
      );
      g.hints[action.stage] = Math.min(3, g.hints[action.stage] + 1);
      break;
    }
    case 'restart': {
      need(g.stage !== 'lobby', 'You are already in the lobby.');
      need(
        g.stage === 'won' ||
          room.members.every((m) => connected.has(m.id) || now - m.lastSeen >= 90_000),
        'Wait 90 seconds for the missing player before returning to the lobby.',
      );
      g.votes = toggle(g.votes, member.id, !g.votes.includes(member.id));
      const voters = room.members.filter((m) => connected.has(m.id));
      if (voters.every((m) => g.votes.includes(m.id))) {
        room.members = voters;
        const years: Timeline[] = room.members.length === 2 ? [1986, 2066] : [1986, 2026, 2066];
        if (room.members.length === 1) room.members[0].timeline = 1986;
        else
          room.members.forEach((m) => {
            m.timeline = years[(years.indexOf(m.timeline) + 1) % years.length];
          });
        room.game = newGame((g.config + 1) % PUZZLES.length, g.timed || g.extraTime);
      }
      break;
    }
    default:
      throw new RoomError('Unknown game action.');
  }
  if (g.stage === 'power' && g.feed === p.routing[p.coil] && g.bridge === p.intact) {
    g.stage = 'wall';
    g.event = 'A light reaches eighty years ahead. Find a path through the wall.';
  }
  if (g.stage === 'wall' && g.shutter === p.shutter && g.lens === p.lens) {
    g.stage = 'door';
    g.event = 'The wall opens into light. Four symbols appear in 2066.';
  }
  // A compact receipt of a real accepted puzzle action, persisted with the room.
  // Chat, hints and presence updates must not overwrite the last physical change.
  if (['feed', 'bridge', 'shutter', 'lens', 'code'].includes(action.kind)) {
    const text =
      action.kind === 'feed'
        ? g.stage === 'wall'
          ? 'The feed completes the circuit. The lamp in 2066 is lit.'
          : `Feed ${g.feed} is connected. The future circuit still needs a matching bridge.`
        : action.kind === 'bridge'
          ? g.stage === 'wall'
            ? 'The bridge completes the circuit. The lamp in 2066 is lit.'
            : `The ${g.bridge?.toLowerCase()} bridge is set. The circuit does not yet reach the future lamp.`
          : action.kind === 'shutter'
            ? g.shutter === p.shutter
              ? 'The cover opens a light path to the future lens. Its inscription is now readable in 1986.'
              : 'A cover opened in 1986, but the light path is still blocked in later years.'
            : action.kind === 'lens'
              ? g.stage === 'door'
                ? 'The lens sends four symbols onto the wall in 2066.'
                : 'The lens moved, but the beam misses the projection wall in 2066.'
              : g.sequenceResult?.matched
                ? 'The sequence releases the doors in every year.'
                : null;
    if (text)
      g.effect = {
        id: room.revision + 1,
        playerId: member.id,
        name: member.name,
        year: member.timeline,
        text,
      };
    const credit = (id: string | undefined, kind: Contribution) => {
      if (!id) return;
      const actions = ((g.contributions ??= {})[id] ??= []);
      if (!actions.includes(kind)) actions.push(kind);
    };
    if (g.stage === 'wall' && (action.kind === 'feed' || action.kind === 'bridge')) {
      credit(room.members.find((m) => m.timeline === 1986)?.id, 'feed');
      credit(room.members.find((m) => m.timeline === middle)?.id, 'bridge');
    }
    if (action.kind === 'shutter' && g.shutter === p.shutter) credit(member.id, 'shutter');
    if (action.kind === 'lens' && g.stage === 'door') credit(member.id, 'lens');
    if (action.kind === 'code' && g.stage === 'exit') credit(member.id, 'code');
  }
  member.lastSequence = sequence as number;
  room.revision++;
}
export function gameView(
  room: RoomData,
  member: Member,
  connected: ReadonlySet<string>,
  now: number,
): GameView {
  const g = ensureGame(room),
    p = PUZZLES[g.config];
  const c: GameView['clues'] = {};
  const two = g.party.length === 2;
  const wall = ['wall', 'door', 'exit', 'won'].includes(g.stage);
  const door = ['door', 'exit', 'won'].includes(g.stage);
  if (g.stage !== 'lobby') {
    if (member.timeline === 2026 || (two && member.timeline === 1986)) {
      c.routing = p.routing;
      if (wall) c.passages = p.passages;
    }
    if (member.timeline === 2066) {
      c.coil = p.coil;
      c.intact = p.intact;
      if (wall) c.detectors = p.detectors;
      if (door) c.projection = p.projection;
    }
    if (member.timeline === 1986) {
      if (wall) c.removable = p.removable;
      if (wall && g.shutter === p.shutter) c.inscription = p.lens;
      if (door) {
        c.first = p.first;
        c.key = p.key;
      }
    }
    if (door && (member.timeline === 2026 || (two && member.timeline === 2066))) c.moves = p.moves;
  }
  const stage = (['power', 'wall', 'door'].includes(g.stage) ? g.stage : 'door') as PuzzleStage;
  const level = g.stage === 'lobby' ? 0 : g.hints[stage];
  const hints: Record<PuzzleStage, string[]> = {
    power: [
      '2066 can see which coil and conduit survived.',
      'Use the routing chart to translate the coil into a feed. Set the bridge to the intact conduit.',
      `Connect feed ${p.routing[p.coil]}. Set the bridge to ${p.intact}.`,
    ],
    wall: [
      'The cover must be removable, clear behind it, and backed by a working detector.',
      'Compare all three maps. Each pair leaves two possibilities. Then ask 1986 for the inscription.',
      `Open ${cellName(p.shutter).toLowerCase()}. Aim the lens toward the ${p.lens}.`,
    ],
    door: [
      '1986 knows the first symbol. The lens frame tells you how to move.',
      'Read the starting pane and each pane you reach. Translate the four symbols with the original key.',
      `Enter ${solution(p)} in 2066.`,
    ],
  };
  return {
    runId: g.runId,
    stage: g.stage,
    hostId: room.members.find((m) => connected.has(m.id))?.id ?? null,
    ready: g.ready,
    exitReady: g.exitReady,
    votes: g.votes,
    timed: g.timed,
    paused: g.paused,
    expired: g.expired,
    extraTime: g.extraTime,
    remainingMs: g.remainingMs,
    elapsedMs: g.elapsedMs,
    serverNow: now,
    running: active(g) && g.anchor !== null,
    feed: g.feed,
    bridge: member.timeline === 1986 ? null : g.bridge,
    shutter: g.shutter,
    lens: member.timeline === 1986 ? null : g.lens,
    aperture: g.shutter === p.shutter,
    event: g.event,
    effect: g.effect ?? null,
    sequenceResult: member.timeline === 2066 ? (g.sequenceResult ?? null) : null,
    contributions:
      g.stage === 'won'
        ? Object.entries(g.contributions ?? {}).map(([playerId, actions]) => ({
            playerId,
            actions,
          }))
        : [],
    relay: g.relay,
    hintLevel: level,
    hint: level ? hints[stage][level - 1] : null,
    clues: c,
  };
}
