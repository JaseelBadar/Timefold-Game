import { ReadingControls } from './ReadingControls';
import { Chronograph } from './Chronograph';
import { useEffect, useRef, useState } from 'react';
import { RoomScene } from './RoomScene';
import { FoldCircuit, GameIcon } from './GameMarks';

const SEEN_KEY = 'timefold.opening.v1';
const chapters = [
  {
    year: 1986,
    label: 'The premise',
    title: 'You can hear them.',
    emphasis: 'The room is empty.',
    text: 'The rain has been falling longer than it should. Behind the brass covers, something is waiting for power. Then a familiar voice breaks through: your friend is standing in this very room, forty years away. Another voice answers from further still. The experiment has separated your lives, but it has left one dangerous connection intact—what you change here will become their history.',
    note: 'A cooperative escape for 2–3 people. Each person needs their own phone or laptop.',
    caption: '1986 / the first disturbance',
  },
  {
    year: 2026,
    label: 'How to play',
    title: 'You found a switch.',
    emphasis: 'They found the consequence.',
    text: 'A broken circuit in one year becomes a clue in another. A wall that seems sealed to you may already carry the answer for someone else. Inspect your room, describe the evidence, and test your theories together. Repair the power, find a path through the wall, and read what the light reveals. Every breakthrough belongs to the whole crew—even when only one of you can reach the switch.',
    note: 'Three players: one in each year. Two players: 1986 and 2066, with the missing year’s clues carried between you.',
    caption: '2026 / evidence of a repair you have not made yet',
  },
  {
    year: 2066,
    label: 'Stay connected',
    title: 'A voice in the static.',
    emphasis: 'Keep it close.',
    text: 'By 2066, the room has lost almost everything except the consequences of your choices. Keep the voices close: stay on a call, gather around a table, or send discoveries through Relay. Read the details aloud. Ask someone to look again. When the final lock answers, every surviving year must be ready to leave. Nobody gets abandoned on the other side of time.',
    note: 'Choose untimed play in the lobby, or pause together during play. Hints are optional. Find your way out together.',
    caption: '2066 / the last person in the room',
  },
] as const;

export function OpeningGuide({ canAutoOpen, active }: { canAutoOpen: boolean; active: boolean }) {
  const [showing, setShowing] = useState(() => {
    if (!canAutoOpen) return false;
    try {
      return localStorage.getItem(SEEN_KEY) !== 'true';
    } catch {
      return true;
    }
  });
  const [chapter, setChapter] = useState(0);
  const [inspect, setInspect] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<{ element: HTMLElement | null; x: number; y: number } | null>(null);
  const current = chapters[chapter];

  useEffect(() => {
    if (showing && !dialog.current?.open) {
      returnTo.current = {
        element: document.activeElement as HTMLElement | null,
        x: scrollX,
        y: scrollY,
      };
      dialog.current?.showModal();
    } else if (!showing && dialog.current?.open) dialog.current.close();
  }, [showing]);
  useEffect(() => {
    if (showing) {
      heading.current?.focus({ preventScroll: true });
      dialog.current?.scrollTo({ top: 0 });
    }
  }, [chapter, showing]);

  return (
    <>
      <button
        ref={trigger}
        className="quiet guide-trigger"
        aria-haspopup="dialog"
        aria-controls="opening-guide"
        onClick={() => {
          setChapter(0);
          setInspect(false);
          setShowing(true);
        }}
      >
        <GameIcon name="help" /> How to play
      </button>
      <dialog
        ref={dialog}
        id="opening-guide"
        className="opening-guide"
        data-inspect={inspect}
        data-sound-era={current.year}
        aria-labelledby="opening-title"
        aria-describedby="opening-description"
        onClose={() => {
          setShowing(false);
          try {
            localStorage.setItem(SEEN_KEY, 'true');
          } catch {
            // Help remains available when browser storage is unavailable.
          }
          const previous = returnTo.current;
          if (previous?.element?.isConnected && previous.element !== document.body)
            previous.element.focus({ preventScroll: true });
          else trigger.current?.focus({ preventScroll: true });
          if (previous) window.scrollTo(previous.x, previous.y);
        }}
      >
        <header className="opening-masthead">
          <div id="opening-sound" />
          <button className="quiet era-inspect-toggle" onClick={() => setInspect((v) => !v)}>
            {inspect ? 'Read briefing' : 'Inspect era'}
          </button>
          <span className="opening-wordmark">
            TIME<span>FOLD</span>
          </span>
          <div className="opening-clock">
            <Chronograph compact />
          </div>
          <span className="opening-edition">RECOVERED FIELD NOTES / READ BEFORE ENTRY</span>
          <button className="quiet" onClick={() => setShowing(false)}>
            {active ? 'Return to game' : 'Skip introduction'} <span aria-hidden="true">↗</span>
          </button>
        </header>
        <div className="opening-layout">
          <div className="opening-visual">
            <div className="opening-scene" key={current.year}>
              <RoomScene year={current.year} preview />
            </div>
            <div className="opening-era" aria-hidden="true">
              <span>OBSERVATION /</span>
              <b>{current.year}</b>
            </div>
            <p className="opening-caption">{current.caption}</p>
            <nav className="opening-years" aria-label="Introduction chapters">
              {chapters.map((c, index) => (
                <button
                  key={c.year}
                  aria-label={`Chapter ${index + 1}: ${c.label}`}
                  aria-current={chapter === index ? 'step' : undefined}
                  onClick={() => setChapter(index)}
                >
                  <span>{c.year}</span>
                  <small>{c.label}</small>
                </button>
              ))}
            </nav>
          </div>
          <section className="opening-copy">
            <div key={chapter} className="opening-chapter">
              <p className="eyebrow">
                0{chapter + 1} / {current.label}
              </p>
              <h2 ref={heading} tabIndex={-1} id="opening-title">
                {current.title} <em>{current.emphasis}</em>
              </h2>
              <p id="opening-description" className="opening-description">
                {current.text}
              </p>
              <p className="opening-note">{current.note}</p>
              <FoldCircuit chapter={chapter} />
            </div>
            <ReadingControls target=".opening-chapter" refresh={String(chapter)} />
            <div className="opening-navigation">
              {chapter > 0 && (
                <button className="quiet" onClick={() => setChapter(chapter - 1)}>
                  Back
                </button>
              )}
              <button
                className="primary"
                onClick={() => (chapter < 2 ? setChapter(chapter + 1) : setShowing(false))}
              >
                {chapter < 2 ? 'Continue' : active ? 'Return to game' : 'Find your people'}
                <span aria-hidden="true">↗</span>
              </button>
            </div>
            <p className="opening-reassurance">
              {active
                ? 'Help keeps the room running. Use Pause in the game if you need more time.'
                : 'Nothing in this room rewards haste. Compare your evidence.'}{' '}
              Replay this guide anytime from How to play.
            </p>
          </section>
        </div>
      </dialog>
    </>
  );
}
