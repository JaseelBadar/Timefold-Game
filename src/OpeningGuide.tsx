import { Chronograph } from './Chronograph';
import { useEffect, useRef, useState } from 'react';
import { RoomScene } from './RoomScene';
import { SceneMotionControl } from './SceneDepth';

const SEEN_KEY = 'timefold.opening.v1';
const chapters = [
  {
    year: 1986,
    label: 'The premise',
    title: 'You can hear them.',
    emphasis: 'The room is empty.',
    text: 'Rain at the window. Nine brass covers on the wall. A lamp that should be dead. Your friends describe the same room, but theirs has aged decades. Touch something. Ask what changed.',
    note: 'A cooperative escape for 2–3 people. Each person needs their own phone or laptop.',
    caption: '1986 / the first disturbance',
  },
  {
    year: 2026,
    label: 'How to play',
    title: 'You found a switch.',
    emphasis: 'They found the consequence.',
    text: 'Your wiring is intact. Their diagram is legible. In the last year, only one coil survived. Say what you see. Let the others disagree. The right answer has to survive all three rooms.',
    note: 'Three players: one in each year. Two players: 1986 and 2066, with the missing year’s clues carried between you.',
    caption: '2026 / evidence of a repair you have not made yet',
  },
  {
    year: 2066,
    label: 'Stay connected',
    title: 'A voice in the static.',
    emphasis: 'Keep it close.',
    text: 'The years have taken the paint, the wiring, almost everything. They have left you a way to speak. Stay on your call, talk across the table, or use Relay. A detail you dismiss may be the one they need.',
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
          setShowing(true);
        }}
      >
        How to play
      </button>
      <dialog
        ref={dialog}
        id="opening-guide"
        className="opening-guide"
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
            </div>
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
            <SceneMotionControl />
          </section>
        </div>
      </dialog>
    </>
  );
}
