import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { SoundEngine, type Cue } from './sound-engine';
function preference(key: string, fallback: number) {
  try {
    const raw = localStorage.getItem(key);
    const value = raw === null ? fallback : Number(raw);
    return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback;
  } catch {
    return fallback;
  }
}
export function Soundscape({
  cue,
  era,
  suspended,
  effect,
  relay,
  error,
}: {
  cue: Cue;
  era: number;
  suspended: boolean;
  effect?: number;
  relay?: number;
  error?: string;
}) {
  const [engine] = useState(() => new SoundEngine());
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const [introEra, setIntroEra] = useState<number | null>(null);
  era = introEra ?? era;
  const [on, setOn] = useState(false);
  const [status, setStatus] = useState('');
  const [music, setMusic] = useState(() => preference('timefold.music', 0.3));
  const [sfx, setSfx] = useState(() => preference('timefold.sfx', 0.55));
  useEffect(() => {
    const guide = document.getElementById('opening-guide');
    if (!guide) return;
    const sync = () => {
      const open = guide.hasAttribute('open');
      setPortal(open ? document.getElementById('opening-sound') : null);
      setIntroEra(open ? Number(guide.dataset.soundEra) : null);
    };
    const observer = new MutationObserver(sync);
    observer.observe(guide, { attributes: true, attributeFilter: ['open', 'data-sound-era'] });
    sync();
    return () => observer.disconnect();
  }, []);
  const state = useRef({ cue, era, suspended });
  state.current = { cue, era, suspended };
  const fail = () => {
    setStatus('Sound unavailable. You can keep playing or retry.');
    setOn(false);
    engine.enabled = false;
    void engine.suspend().catch(() => {});
  };
  useEffect(() => {
    engine.volumes(music, sfx);
    try {
      localStorage.setItem('timefold.music', String(music));
      localStorage.setItem('timefold.sfx', String(sfx));
    } catch {
      /* Optional preferences. */
    }
  }, [engine, music, sfx]);
  useEffect(() => {
    if (!on || suspended || document.hidden) {
      void engine.suspend().catch(() => {});
      return;
    }
    void engine
      .unlock()
      .then(() => engine.scene(cue, era))
      .catch(fail);
  }, [engine, on, suspended, cue, era]);
  useEffect(() => {
    const visibility = () => {
      document.documentElement.dataset.sceneHidden = document.hidden ? 'true' : 'false';
      if (document.hidden || state.current.suspended || !engine.enabled)
        void engine.suspend().catch(() => {});
      else
        void engine
          .unlock()
          .then(() => engine.scene(state.current.cue, state.current.era))
          .catch(fail);
    };
    const click = (event: MouseEvent) => {
      const target = (event.target as HTMLElement).closest('button,a,summary');
      if (
        !target ||
        target.closest('.sound-controls') ||
        target.getAttribute('aria-disabled') === 'true' ||
        target.hasAttribute('disabled')
      )
        return;
      const label = target.textContent ?? '';
      void engine.effect(
        /Relay|Send/.test(label)
          ? 'relay'
          : /lens|aim/i.test(label)
            ? 'lens'
            : /feed|bridge|cover|latch/i.test(label)
              ? 'mechanism'
              : 'click',
      );
    };
    visibility();
    document.addEventListener('visibilitychange', visibility);
    document.addEventListener('click', click);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      document.removeEventListener('click', click);
      void engine.suspend().catch(() => {});
    };
  }, [engine]);
  const previous = useRef({ effect, relay, error, cue, suspended });
  useEffect(() => {
    const old = previous.current;
    previous.current = { effect, relay, error, cue, suspended };
    if (suspended) return;
    const sound =
      cue === 'won' && old.cue !== cue
        ? 'door-open'
        : error && error !== old.error
          ? 'error'
          : old.suspended
            ? 'reconnect'
            : effect && old.effect !== effect
              ? 'fold'
              : relay && old.relay !== relay
                ? 'relay'
                : null;
    if (sound) void engine.effect(sound);
  }, [engine, effect, relay, error, cue, suspended]);
  const controls = (
    <details className="sound-controls">
      <summary>Sound {on ? 'on' : 'off'}</summary>
      <div className="sound-panel">
        <p>One light, across the years.</p>
        <button
          type="button"
          aria-pressed={on}
          onClick={() => {
            if (on) {
              engine.enabled = false;
              setOn(false);
              void engine.suspend().catch(() => {});
            } else {
              setStatus('');
              void engine
                .unlock()
                .then(() => {
                  setOn(true);
                })
                .catch(fail);
            }
          }}
        >
          {on ? 'Mute sound' : 'Sound on'}
        </button>
        <label>
          Music{' '}
          <input
            aria-label="Music volume"
            type="range"
            min="0"
            max="1"
            step=".01"
            value={music}
            onChange={(e) => setMusic(Number(e.target.value))}
          />
        </label>
        <label>
          Effects{' '}
          <input
            aria-label="Effects volume"
            type="range"
            min="0"
            max="1"
            step=".01"
            value={sfx}
            onChange={(e) => setSfx(Number(e.target.value))}
          />
        </label>
        <small>
          Optional. Every clue is visible. Sound rests while this tab is hidden or the room is
          disconnected.
        </small>
        {status && <p role="status">{status}</p>}
      </div>
    </details>
  );
  return portal ? createPortal(controls, portal) : controls;
}
