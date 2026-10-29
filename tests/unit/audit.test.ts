import { describe, expect, it } from 'vitest';
import { applyGameAction, newGame } from '../../shared/game';
import { createRoom, joinRoom } from '../../shared/room';

describe('audit: changing party composition', () => {
  for (const absent of [0, 1, 2]) {
    for (const recovery of ['rotate', 'restart'] as const) {
      it(`${recovery} retains distinct years after seat ${absent} leaves`, () => {
        const room = createRoom('ABCDEFGH', 1000);
        room.game = newGame();
        const original = [0, 1, 2].map((i) => joinRoom(room, `Player ${i}`, `hash-${i}`, 1000));
        const survivors = original.filter((_, i) => i !== absent);
        const connected = new Set(survivors.map((m) => m.id));
        if (recovery === 'rotate') room.members = survivors;
        else {
          room.game.stage = 'power';
          room.game.party = original.map((m) => m.id);
          room.game.paused = true;
        }
        const send = (member: (typeof original)[number], kind: 'rotate' | 'restart') =>
          applyGameAction(
            room,
            member,
            member.lastSequence + 1,
            room.game!.runId,
            { kind },
            connected,
            100_000,
          );
        if (recovery === 'rotate') send(survivors[0], recovery);
        else survivors.forEach((m) => send(m, recovery));
        expect(room.members.map((m) => m.timeline).sort()).toEqual([1986, 2066]);
        joinRoom(room, 'New player', 'new-hash', 100_000);
        expect(room.members.map((m) => m.timeline).sort()).toEqual([1986, 2026, 2066]);
      });
    }
  }
});
