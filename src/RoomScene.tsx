import { memo, useEffect, useState } from 'react';
import type { GameView } from '../shared/game-types';
import type { Timeline } from '../shared/protocol';
import { useSceneDepth } from './SceneDepth';
const glyphs = { SUN: '☼', WAVE: '≋', LEAF: '♧', STAR: '✧' };
export const RoomScene = memo(function RoomScene({
  year = 1986,
  game,
  preview = false,
}: {
  year?: Timeline;
  game?: GameView;
  preview?: boolean;
}) {
  const depth = useSceneDepth();
  const [inspection, setInspection] = useState('');
  useEffect(() => {
    const element = depth.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        element.dataset.sceneVisible = String(entry.isIntersecting);
      },
      { rootMargin: '80px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [depth]);
  const lit =
    preview ||
    game?.stage === 'won' ||
    (!!game &&
      (year === 1986
        ? !!game.feed
        : year === 2026
          ? !!game.feed && !!game.bridge
          : !['lobby', 'power'].includes(game.stage)));
  const projected = !!game && ['door', 'exit', 'won'].includes(game.stage);
  const open = game?.stage === 'won';
  const dark = `/proof/${year}-dark.webp`;
  const light = `/proof/${year === 1986 ? '1986' : `${year}-lit`}.webp`;
  const selected = game?.shutter;
  return (
    <div
      ref={depth}
      className={`room-scene diorama scene-stage room-${year} ${lit ? 'is-lit' : ''} ${open ? 'is-open' : ''}`}
      data-year={year}
      data-lit={lit}
      role="group"
      aria-label={`Observation room in ${year}. ${open ? 'The door is open.' : projected ? 'A beam crosses the wall.' : lit ? 'The lamp is lit.' : 'The lamp is dark.'}`}
    >
      <div className="scene-rig">
        <div className="scene-world">
          <img
            src={preview ? light : dark}
            width="1536"
            height="1024"
            alt=""
            decoding="async"
            fetchPriority={preview ? 'auto' : 'high'}
          />
          {!preview && (
            <img
              src={light}
              width="1536"
              height="1024"
              alt=""
              decoding="async"
              className={`lit-plate ${lit ? 'visible' : ''}`}
            />
          )}
          <div className="environment" aria-hidden="true">
            <span className="window-weather" />
            <span className="window-rivulets" />
            <span className="window-reflection" />
            <span className="room-shadow" />
            <span className="lamp-breath" />
            <span className="clock-hand" />
          </div>
          {game?.effect && (
            <svg
              key={game.effect.id}
              className="current-travel"
              viewBox="0 0 1536 1024"
              aria-hidden="true"
            >
              <path d="M480 480V133Q480 120 500 120H650Q690 120 690 150V205M790 205V130Q790 112 760 112H430V430M850 535V715H1008V445" />
            </svg>
          )}
          {selected != null && (
            <div
              className="physical-aperture"
              style={{
                left: `${42 + (selected % 3) * 6.9}%`,
                top: `${20 + Math.floor(selected / 3) * 10.9}%`,
              }}
            >
              <span
                className="cover-leaf"
                style={{
                  backgroundImage: `url(${light})`,
                  backgroundPosition: `${(42 + (selected % 3) * 6.9) / 0.936}% ${(20 + Math.floor(selected / 3) * 10.9) / 0.9}%`,
                }}
              />
              <span className={game?.aperture && lit ? 'aperture-light' : ''} />
            </div>
          )}
          {projected && <div className="optical-path" aria-hidden="true" />}
          {game?.clues.projection && projected && (
            <div className="wall-projection" aria-hidden="true">
              {game.clues.projection.map((s, i) => (
                <span key={i}>{glyphs[s]}</span>
              ))}
            </div>
          )}
          {open && (
            <div className="physical-door">
              <div className="door-leaf" style={{ backgroundImage: `url(${light})` }} />
            </div>
          )}
          {!preview && (
            <span className="scene-state" aria-hidden="true">
              {year} ·{' '}
              {open
                ? 'A way out, together'
                : projected
                  ? 'The light finds a path'
                  : lit
                    ? 'Current restored'
                    : 'Awaiting current'}
            </span>
          )}
        </div>
        <div className="scene-rim" aria-hidden="true" />
      </div>
      <div className="scene-inspections" aria-label={`Inspect the ${year} apparatus`}>
        {(['feed', 'cover', 'lens'] as const).map((sound, index) => (
          <button
            key={sound}
            data-sound={sound}
            aria-label={
              ['Inspect power console', 'Inspect wall mechanism', 'Inspect optical lens'][index]
            }
            onClick={() => {
              if (!preview) document.dispatchEvent(new Event('timefold-inspect'));
              setInspection(
                (year === 1986
                  ? [
                      'Ceramic fuses and brass contacts. The first link in the circuit.',
                      'Nine hinged covers conceal the room’s optical path.',
                      'A hand-built brass lens waits for a clear path.',
                    ]
                  : year === 2026
                    ? [
                        'Modern diagnostics surround the original feed controls.',
                        'Retrofitted covers preserve the original nine positions.',
                        'A motorized optical assembly replaces the hand-adjusted mount.',
                      ]
                    : [
                        'Solid-state instruments inherit the same four feeds.',
                        'Ceramic-framed modules guard the original optical passages.',
                        'A segmented iris focuses the signal carried through eighty years.',
                      ])[index],
              );
            }}
          >
            {['Power', 'Wall', 'Lens'][index]}
          </button>
        ))}
      </div>
      {inspection && (
        <p className="inspection-caption" role="status">
          {inspection}
        </p>
      )}
    </div>
  );
});
