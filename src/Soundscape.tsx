import { createPortal } from 'react-dom';
import { SceneMotionControl } from './SceneDepth';
import { useEffect, useRef, useState } from 'react';
import { SoundEngine, type Cue } from './sound-engine';
function preference(key: string, fallback: number) {
  try {
    const raw = localStorage.getItem(key);
    const n = raw === null ? fallback : Number(raw);
    return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : fallback;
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
  navigationKey,
}: {
  cue: Cue;
  era: number;
  suspended: boolean;
  effect?: number;
  relay?: number;
  error?: string;
  navigationKey: string;
}) {
  const [engine] = useState(() => new SoundEngine());
  const controlsRef = useRef<HTMLDetailsElement>(null);
  const scrollOrigin = useRef(new Map<EventTarget, { x: number; y: number }>());
  const [portal, setPortal] = useState<HTMLElement | null>(null),
    [introEra, setIntroEra] = useState<number | null>(null);
  const [on, setOn] = useState(() => preference('timefold.sound.v2', 1) === 1);
  const [started, setStarted] = useState(false),
    [status, setStatus] = useState('');
  const [music, setMusic] = useState(() => preference('timefold.music.v2', 0.5)),
    [sfx, setSfx] = useState(() => preference('timefold.sfx.v2', 0.5));
  era = introEra ?? era;
  const live = useRef({ cue, era, suspended, on });
  live.current = { cue, era, suspended, on };
  const fail = () => {
    setStatus('Audio could not start. Use Enable sound to retry.');
    setStarted(false);
  };
  const activate = (automatic = false) => {
    if (!live.current.on || live.current.suspended || document.hidden) return;
    void engine
      .unlock()
      .then(() => {
        if (!live.current.on || live.current.suspended || document.hidden) return;
        setStarted(true);
        setStatus('');
        return engine.scene(live.current.cue, live.current.era);
      })
      .catch(() => {
        // A policy-blocked automatic attempt is normal; a gesture remains the fallback.
        if (!automatic) fail();
      });
  };
  useEffect(() => {
    if (controlsRef.current) controlsRef.current.open = false;
  }, [navigationKey, era, portal]);
  useEffect(() => {
    const dismiss = (event: Event) => {
      const controls = controlsRef.current;
      if (!controls?.open) return;
      if (event.target instanceof Node && controls.contains(event.target)) return;
      if (event.type === 'scroll') {
        const target = event.target;
        const origin = target && scrollOrigin.current.get(target);
        const x = target instanceof Element ? target.scrollLeft : window.scrollX;
        const y = target instanceof Element ? target.scrollTop : window.scrollY;
        // Ignore queued, zero-distance scroll/anchor notifications when opening.
        if (!origin || Math.abs(x - origin.x) + Math.abs(y - origin.y) < 8) return;
      }
      controls.open = false;
    };
    document.addEventListener('scroll', dismiss, true);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('timefold-view', dismiss);
    return () => {
      document.removeEventListener('scroll', dismiss, true);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('timefold-view', dismiss);
    };
  }, []);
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
  useEffect(() => {
    engine.volumes(music, sfx);
    try {
      localStorage.setItem('timefold.music.v2', String(music));
      localStorage.setItem('timefold.sfx.v2', String(sfx));
      localStorage.setItem('timefold.sound.v2', on ? '1' : '0');
    } catch {
      /* Optional local settings. */
    }
  }, [engine, music, sfx, on]);
  useEffect(() => {
    if (!on || suspended || document.hidden) {
      engine.enabled = on;
      void engine.suspend().catch(() => {});
    } else if (engine.context) activate();
  }, [engine, on, suspended, cue, era]);
  useEffect(() => {
    const visibility = () => {
      document.documentElement.dataset.sceneHidden = String(document.hidden);
      if (document.hidden || live.current.suspended || !live.current.on)
        void engine.suspend().catch(() => {});
      else if (engine.context) activate();
    };
    const gesture = () => {
      if (engine.context?.state !== 'running') activate();
    };
    let lastHover: Element | null = null;
    const target = (event: Event) =>
      (event.target as Element)?.closest?.('button,a,summary,input,select');
    const valid = (el: Element | null) =>
      el && !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true';
    const play = (name: string, el: Element) => {
      let hash = 0;
      for (const c of (el.getAttribute('aria-label') ?? el.textContent ?? '').trim())
        hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
      void engine.effect(name, 0.94 + (hash % 13) / 100);
    };
    const click = (event: MouseEvent) => {
      const el = target(event);
      if (!valid(el)) return;
      const kind =
        el!.getAttribute('data-sound') ||
        (el!.closest('.sound-controls')
          ? 'settings'
          : el!.closest('.mode-tabs,.opening-years')
            ? 'tab'
            : el!.closest('.feed-choices')
              ? 'feed'
              : el!.closest('.wall-grid')
                ? 'cover'
                : el!.closest('.relay-dialog,.relay-trigger')
                  ? 'relay'
                  : el!.tagName === 'SUMMARY'
                    ? 'reveal'
                    : el!.tagName === 'INPUT'
                      ? 'select'
                      : /UPPER|LOWER|bridge/i.test(el!.textContent ?? '')
                        ? 'bridge'
                        : /WINDOW|CEILING|FLOOR|lens/i.test(el!.textContent ?? '')
                          ? 'lens'
                          : el!.classList.contains('primary')
                            ? 'confirm'
                            : 'click');
      play(kind, el!);
    };
    const hover = (event: Event) => {
      const el = target(event);
      if (!valid(el) || el === lastHover) return;
      lastHover = el;
      play('hover', el!);
    };
    const change = (event: Event) => {
      const el = target(event);
      if (valid(el)) play('select', el!);
    };
    document.addEventListener('pointerdown', gesture, true);
    document.addEventListener('keydown', gesture, true);
    document.addEventListener('click', click);
    document.addEventListener('pointerover', hover);
    document.addEventListener('focusin', hover);
    document.addEventListener('change', change);
    document.addEventListener('visibilitychange', visibility);
    // Try once after the page loads. Never retry in a loop or fetch muted audio.
    const loaded = () => activate(true);
    if (document.readyState === 'complete') loaded();
    else window.addEventListener('load', loaded, { once: true });
    visibility();
    return () => {
      document.removeEventListener('pointerdown', gesture, true);
      document.removeEventListener('keydown', gesture, true);
      document.removeEventListener('click', click);
      document.removeEventListener('pointerover', hover);
      document.removeEventListener('focusin', hover);
      document.removeEventListener('change', change);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('load', loaded);
      void engine.suspend().catch(() => {});
    };
  }, [engine]);
  const previous = useRef({ cue, era, effect, relay, error, suspended });
  useEffect(() => {
    const old = previous.current;
    previous.current = { cue, era, effect, relay, error, suspended };
    if (suspended) return;
    const name =
      cue === 'won' && old.cue !== cue
        ? 'door-open'
        : error && error !== old.error
          ? 'error'
          : old.suspended
            ? 'reconnect'
            : old.cue !== cue || old.era !== era
              ? 'transition'
              : effect && effect !== old.effect
                ? 'fold'
                : relay && relay !== old.relay
                  ? 'relay'
                  : null;
    if (name) void engine.effect(name);
  }, [cue, era, effect, relay, error, suspended, engine]);
  const controls = (
    <details className="sound-controls" ref={controlsRef}>
      <summary
        onClick={() => {
          // Capture before native activation; toggle events can be queued after a scroll.
          scrollOrigin.current.set(document, { x: scrollX, y: scrollY });
          for (const element of document.querySelectorAll(
            'main, footer, #opening-guide, .opening-copy, .opening-chapter',
          ))
            scrollOrigin.current.set(element, { x: element.scrollLeft, y: element.scrollTop });
        }}
      >
        <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
          <path
            d="M9 2h6l1 4 4 1 2 5-3 3 1 4-5 3-3-3-4 1-4-4 2-4-3-3 3-5 3 1Z"
            fill="none"
            stroke="currentColor"
          />
          <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" />
        </svg>{' '}
        Settings
      </summary>
      <div className="sound-panel">
        <span className="eyebrow">FIELD EQUIPMENT / PERSONAL SETTINGS</span>
        <h2>Tune your world.</h2>
        <button
          className="primary"
          type="button"
          aria-pressed={on}
          onClick={() => {
            const next = !on;
            live.current.on = next;
            setOn(next);
            engine.enabled = next;
            if (next) activate();
            else void engine.suspend().catch(() => {});
          }}
        >
          {on ? 'Mute sound' : 'Enable sound'}
        </button>
        {on && !started && (
          <p className="sound-entry">
            Sound is on. If your browser holds playback, click or press a key to open the channel.
          </p>
        )}
        <label>
          Music <output>{Math.round(music * 100)}%</output>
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
          Effects <output>{Math.round(sfx * 100)}%</output>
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
        <SceneMotionControl />
        <small>
          Every clue remains visible with sound off. Your device’s reduced-motion preference is
          respected.
        </small>
        <details className="music-credits">
          <summary>Score & credits</summary>
          <p>
            “The Descent”, “Lost Frontier” and “Heart of Nowhere” by{' '}
            <a href="https://incompetech.com/" target="_blank" rel="noreferrer">
              Kevin MacLeod
            </a>
            .{' '}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
              CC BY 4.0
            </a>
            . Edited excerpts, loop crossfades and level adjustments for TIMEFOLD.
          </p>
        </details>
        {status && (
          <p role="status">
            {status}
            <button className="primary" onClick={() => activate()}>
              Enable sound
            </button>
          </p>
        )}
      </div>
    </details>
  );
  return portal ? createPortal(controls, portal) : controls;
}
