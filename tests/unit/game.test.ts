import { describe, it, expect } from 'vitest';
import { createRoom, joinRoom, pruneMembers } from '../../shared/room';
import { newGame, applyGameAction, gameView, reconcileGame } from '../../shared/game';
import { PUZZLES, solution } from '../../shared/puzzles';
import type { GameAction } from '../../shared/game-types';
import type { Timeline } from '../../shared/protocol';

function setup(count = 3, config = 0, timed = true) {
  const room = createRoom('ABCDEFGH', 1000);
  room.game = newGame(config, timed);
  const players = Array.from({ length: count }, (_, i) =>
    joinRoom(room, `Player ${i}`, `hash-${i}`, 1000),
  );
  const online = new Set(players.map((p) => p.id));
  let now = 2000;
  function send(index: number, action: GameAction, runId = room.game!.runId) {
    reconcileGame(room, online, now);
    applyGameAction(
      room,
      players[index],
      players[index].lastSequence + 1,
      runId,
      action,
      online,
      now,
    );
  }
  function byYear(year: Timeline, action: GameAction) {
    send(
      players.findIndex((p) => p.timeline === year),
      action,
    );
  }
  players.forEach((_, i) => send(i, { kind: 'ready', value: true }));
  send(0, { kind: 'start' });
  return {
    room,
    players,
    online,
    send,
    byYear,
    now: (n: number) => {
      now = n;
      reconcileGame(room, online, now);
    },
  };
}
function complete(s: ReturnType<typeof setup>) {
  const p = PUZZLES[s.room.game!.config],
    middle = s.players.length === 2 ? 2066 : 2026;
  s.byYear(1986, { kind: 'feed', value: p.routing[p.coil] });
  s.byYear(middle, { kind: 'bridge', value: p.intact });
  s.byYear(1986, { kind: 'shutter', value: p.shutter });
  s.byYear(middle, { kind: 'lens', value: p.lens });
  s.byYear(2066, { kind: 'code', value: solution(p) });
  s.players.forEach((_, i) => s.send(i, { kind: 'exit', value: true }));
}
describe('authored puzzle invariants', () => {
  it.each(PUZZLES.map((p, i) => ({ p, i, code: ['4792', '1583', '8264'][i] })))(
    'configuration $i has one solution, every map contributes',
    ({ p, code }) => {
      const maps = [p.removable, p.passages, p.detectors];
      expect(maps[0].filter((x) => maps.every((m) => m.includes(x)))).toEqual([p.shutter]);
      for (let a = 0; a < 3; a++)
        for (let b = a + 1; b < 3; b++)
          expect(maps[a].filter((x) => maps[b].includes(x))).toHaveLength(2);
      expect(new Set(Object.values(p.routing)).size).toBe(4);
      expect(solution(p)).toBe(code);
    },
  );
  for (const count of [2, 3])
    for (const config of [0, 1, 2])
      it(`${count} players complete configuration ${config} and replay without stale control`, () => {
        const s = setup(count, config);
        const old = s.room.game!.runId;
        complete(s);
        expect(s.room.game!.stage).toBe('won');
        s.players.forEach((_, i) => s.send(i, { kind: 'restart' }));
        expect(s.room.game!.stage).toBe('lobby');
        expect(s.room.game!.config).toBe((config + 1) % 3);
        expect(s.room.game!.ready).toEqual([]);
        expect(() => s.send(0, { kind: 'ready', value: true }, old)).toThrow('earlier run');
      });
});
it('wrong era, malformed action, premature action and non-removable shutter cannot mutate the puzzle', () => {
  const s = setup();
  expect(() => s.send(2, { kind: 'feed', value: 'C' })).toThrow('1986');
  expect(() => s.send(2, { kind: 'code', value: '4792' })).toThrow('not available');
  expect(s.room.game!.feed).toBeNull();
  expect(() => s.send(0, { kind: 'feed', value: 'BAD' } as unknown as GameAction)).toThrow(
    'Unknown feed',
  );
  s.send(0, { kind: 'feed', value: 'C' });
  s.send(1, { kind: 'bridge', value: 'UPPER' });
  expect(() => s.send(0, { kind: 'shutter', value: 4 })).toThrow('fixed');
  expect(s.room.game!.shutter).toBeNull();
});
it('role projections contain only permitted clues and never include the solution or server config', () => {
  const s = setup();
  const views = s.players.map((p) => gameView(s.room, p, s.online, 2000));
  expect(views[0].clues).toEqual({});
  expect(views[1].clues.routing).toBeDefined();
  expect(views[1].clues.coil).toBeUndefined();
  expect(views[2].clues.coil).toBe('WAVE');
  expect(views[2].clues.routing).toBeUndefined();
  for (const v of views) {
    expect(JSON.stringify(v)).not.toContain('4792');
    expect(v).not.toHaveProperty('config');
  }
  s.send(0, { kind: 'feed', value: 'C' });
  s.send(1, { kind: 'bridge', value: 'UPPER' });
  s.send(0, { kind: 'shutter', value: 5 });
  s.send(1, { kind: 'lens', value: 'WINDOW' });
  const past = gameView(s.room, s.players[0], s.online, 2000),
    present = gameView(s.room, s.players[1], s.online, 2000),
    future = gameView(s.room, s.players[2], s.online, 2000);
  expect(past.clues.first).toBe('SUN');
  expect(past.clues.projection).toBeUndefined();
  expect(present.clues.moves).toEqual(['COLUMN', 'ROW', 'COLUMN']);
  expect(present.clues.key).toBeUndefined();
  expect(future.clues.projection).toHaveLength(4);
  expect(future.clues.key).toBeUndefined();
});
it('duplicates do not repeat relay text, invalid actions do not consume the next sequence', () => {
  const s = setup();
  s.send(0, { kind: 'chat', text: 'hello' });
  const p = s.players[0];
  applyGameAction(
    s.room,
    p,
    p.lastSequence,
    s.room.game!.runId,
    { kind: 'chat', text: 'different' },
    s.online,
    2000,
  );
  expect(s.room.game!.relay).toHaveLength(1);
  const seq = p.lastSequence;
  expect(() => s.send(0, { kind: 'chat', text: 'x'.repeat(241) })).toThrow('240');
  expect(p.lastSequence).toBe(seq);
  s.send(0, { kind: 'chat', text: '<script>hello</script>' });
  expect(s.room.game!.relay[1].text).toContain('<script>');
});
it('deadline is authoritative at its exact boundary, continuation preserves configuration and progress', () => {
  const s = setup();
  s.send(0, { kind: 'feed', value: 'C' });
  s.now(482000);
  expect(s.room.game!.expired).toBe(true);
  expect(() => s.send(1, { kind: 'bridge', value: 'UPPER' })).toThrow('paused');
  s.send(1, { kind: 'continue' });
  expect(s.room.game!.feed).toBe('C');
  expect(s.room.game!.config).toBe(0);
  expect(s.room.game!.extraTime).toBe(true);
  complete(s);
  expect(s.room.game!.stage).toBe('won');
});
it('a win before the boundary remains a win afterwards', () => {
  const s = setup();
  s.now(481999);
  complete(s);
  s.now(900000);
  expect(s.room.game!.stage).toBe('won');
  expect(s.room.game!.expired).toBe(false);
  expect(s.room.game!.elapsedMs).toBe(479999);
});
it('disconnect pauses, retains active seats beyond lobby grace, and requires an explicit resume', () => {
  const s = setup(2);
  s.now(7000);
  s.online.delete(s.players[1].id);
  s.now(8000);
  expect(s.room.game!.paused).toBe(true);
  const remaining = s.room.game!.remainingMs;
  s.now(190000);
  expect(s.room.game!.remainingMs).toBe(remaining);
  pruneMembers(s.room, s.online, 190000);
  expect(s.room.members).toHaveLength(2);
  s.online.add(s.players[1].id);
  s.now(191000);
  expect(s.room.game!.paused).toBe(true);
  s.send(0, { kind: 'resume' });
  expect(s.room.game!.paused).toBe(false);
  complete(s);
  expect(s.room.game!.stage).toBe('won');
});
it('paused final readiness clears only a disconnected player and prevents a solo exit', () => {
  const s = setup(2);
  s.byYear(1986, { kind: 'feed', value: 'C' });
  s.byYear(2066, { kind: 'bridge', value: 'UPPER' });
  s.byYear(1986, { kind: 'shutter', value: 5 });
  s.byYear(2066, { kind: 'lens', value: 'WINDOW' });
  s.byYear(2066, { kind: 'code', value: '4792' });
  s.send(0, { kind: 'exit', value: true });
  s.online.delete(s.players[0].id);
  s.now(3000);
  expect(s.room.game!.exitReady).toEqual([]);
  expect(() => s.send(1, { kind: 'exit', value: true })).toThrow('paused');
});
it('late joins are refused, existing sessions can return, restart requires a unanimous vote', () => {
  const s = setup(2);
  expect(() => joinRoom(s.room, 'Late', 'latehash', 3000)).toThrow('already started');
  expect(joinRoom(s.room, 'same', s.players[0].tokenHash, 3000)).toBe(s.players[0]);
  s.send(0, { kind: 'restart' });
  expect(s.room.game!.stage).toBe('power');
  s.send(1, { kind: 'restart' });
  expect(s.room.game!.stage).toBe('lobby');
});
it('storage roundtrip retains clocks, private clues, controls, and duplicate suppression', () => {
  const s = setup(2);
  s.send(0, { kind: 'feed', value: 'C' });
  const restored = JSON.parse(JSON.stringify(s.room));
  reconcileGame(restored, s.online, 7000);
  expect(restored.game.remainingMs).toBe(475000);
  const member = restored.members[0];
  applyGameAction(
    restored,
    member,
    member.lastSequence,
    restored.game.runId,
    { kind: 'feed', value: 'A' },
    s.online,
    7000,
  );
  expect(restored.game.feed).toBe('C');
  expect(gameView(restored, restored.members[1], s.online, 7000).clues.coil).toBe('WAVE');
});

for (const count of [2, 3])
  it(count + ' player receipts and ending credit come only from accepted actions', () => {
    const s = setup(count),
      g = s.room.game!,
      future = s.players.at(-1)!,
      middle = 1;
    expect(g.effect).toBeNull();
    expect(() => s.send(count - 1, { kind: 'feed', value: 'A' })).toThrow('1986');
    expect(g.effect).toBeNull();
    expect(g.contributions).toEqual({});
    s.send(0, { kind: 'feed', value: 'A' });
    expect(g.effect?.text).toContain('still needs');
    expect(g.contributions).toEqual({});
    complete(s);
    const v = gameView(s.room, future, s.online, 2000);
    expect(v.sequenceResult?.matched).toBe(true);
    expect(v.effect?.text).toContain('every year');
    expect(v.contributions.find((c) => c.playerId === s.players[0].id)?.actions).toEqual([
      'feed',
      'shutter',
    ]);
    expect(v.contributions.find((c) => c.playerId === s.players[middle].id)?.actions).toEqual(
      count === 2 ? ['bridge', 'lens', 'code'] : ['bridge', 'lens'],
    );
    const receipt = g.effect;
    s.send(0, { kind: 'chat', text: 'We made it.' });
    expect(g.effect).toEqual(receipt);
    const restored = JSON.parse(JSON.stringify(s.room));
    expect(gameView(restored, future, s.online, 2000).contributions).toEqual(v.contributions);
    s.players.forEach((_, i) => s.send(i, { kind: 'restart' }));
    expect(s.room.game!.contributions).toEqual({});
    expect(s.room.game!.effect).toBeNull();
  });
it('wrong code produces an authoritative private receipt without credit or storing input', () => {
  const s = setup(3);
  s.send(0, { kind: 'feed', value: 'C' });
  s.send(1, { kind: 'bridge', value: 'UPPER' });
  s.send(0, { kind: 'shutter', value: 5 });
  s.send(1, { kind: 'lens', value: 'WINDOW' });
  const effect = s.room.game!.effect;
  s.send(2, { kind: 'code', value: '0000' });
  const result = { sequence: s.players[2].lastSequence, matched: false };
  expect(gameView(s.room, s.players[2], s.online, 2000).sequenceResult).toEqual(result);
  expect(gameView(s.room, s.players[0], s.online, 2000).sequenceResult).toBeNull();
  expect(gameView(s.room, s.players[2], s.online, 2000).contributions).toEqual([]);
  expect(s.room.game!.contributions?.[s.players[2].id]).toBeUndefined();
  expect(s.room.game!.effect).toEqual(effect);
  expect(JSON.stringify(s.room.game)).not.toContain('"0000"');
  delete s.room.game!.effect;
  delete s.room.game!.contributions;
  delete s.room.game!.sequenceResult;
  expect(gameView(s.room, s.players[2], s.online, 2000).sequenceResult).toBeNull();
  expect(gameView(s.room, s.players[2], s.online, 2000).effect).toBeNull();
});
