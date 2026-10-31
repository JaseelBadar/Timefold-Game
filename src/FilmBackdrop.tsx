import { useEffect, useRef, useState } from 'react';
import type { Timeline } from '../shared/protocol';
import { useSceneMotionEnabled } from './SceneDepth';

export type FilmScreen = 'home' | 'lobby' | 'power' | 'wall' | 'door' | 'exit' | 'won';
export function filmForScreen(screen: FilmScreen, era: Timeline) {
  return screen === 'won'
    ? 'ending'
    : screen === 'home' || screen === 'lobby'
      ? screen
      : `${screen}-${era}`;
}

/** One silent, hardware-decodable film for the visible screen. No animation render loop. */
export function FilmBackdrop({
  screen,
  era,
  entryMode,
  recovering,
  paused,
}: {
  screen: FilmScreen;
  era: Timeline;
  entryMode: 'create' | 'join';
  recovering: boolean;
  paused: boolean;
}) {
  const enabled = useSceneMotionEnabled();
  const video = useRef<HTMLVideoElement>(null);
  const [scene, setScene] = useState('');
  const [phone, setPhone] = useState(() => matchMedia('(max-width: 700px)').matches);
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [visible, setVisible] = useState(() => !document.hidden);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const entryVisible = useRef(false);
  const moving = enabled && !reduced;
  const active = useRef(false);
  const generation = useRef(0);
  active.current = moving && visible;

  useEffect(() => {
    const narrow = matchMedia('(max-width: 700px)');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const resize = () => setPhone(narrow.matches);
    const preference = () => setReduced(reducedMotion.matches);
    const visibility = () => setVisible(!document.hidden);
    narrow.addEventListener('change', resize);
    reducedMotion.addEventListener('change', preference);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      narrow.removeEventListener('change', resize);
      reducedMotion.removeEventListener('change', preference);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  useEffect(() => {
    const update = () => {
      const guide = document.getElementById('opening-guide');
      let next = filmForScreen(screen, era);
      if (screen === 'home' && entryVisible.current) next = entryMode;
      if (paused) next = 'paused';
      if (recovering) next = 'recovery';
      if (document.getElementById('relay-dialog')?.hasAttribute('open')) next = 'relay';
      if (guide?.hasAttribute('open')) next = `opening-${guide.dataset.soundEra}`;
      if (document.querySelector('.sound-controls[open]')) next = 'settings';
      setScene(next);
    };
    // Let the opening dialog establish itself before requesting the first film.
    const first = requestAnimationFrame(update);
    const observer = new MutationObserver(update);
    observer.observe(document.querySelector('.app-shell')!, {
      subtree: true,
      attributes: true,
      attributeFilter: ['open', 'data-sound-era'],
    });
    const entry = document.getElementById('entry');
    const intersection = new IntersectionObserver(
      ([item]) => {
        entryVisible.current = item.isIntersecting && item.intersectionRatio >= 0.35;
        update();
      },
      { threshold: [0, 0.35] },
    );
    if (entry && screen === 'home') intersection.observe(entry);
    return () => {
      cancelAnimationFrame(first);
      observer.disconnect();
      intersection.disconnect();
    };
  }, [screen, era, entryMode, recovering, paused]);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const attempt = ++generation.current;
    if (!moving) {
      element.pause();
      element.removeAttribute('src');
      element.load();
      setReady(false);
      return;
    }
    if (!visible || !scene) {
      element.pause();
      return;
    }
    const src = `/motion/${scene}-${phone ? 'phone' : 'desktop'}.mp4`;
    if (element.getAttribute('src') !== src) {
      setReady(false);
      setFailed(false);
      element.muted = true;
      element.src = src;
      element.load();
    }
    void element.play().catch((error: unknown) => {
      if (
        generation.current === attempt &&
        active.current &&
        !(error instanceof DOMException && error.name === 'AbortError')
      )
        setFailed(true);
    });
  }, [scene, phone, moving, visible]);

  useEffect(() => {
    const mountedVideo = video.current;
    const retry = () => {
      const element = video.current;
      if (!active.current || !element?.getAttribute('src') || !element.paused) return;
      if (element.error) element.load();
      const attempt = generation.current;
      void element
        .play()
        .then(() => {
          if (generation.current === attempt && active.current) setFailed(false);
        })
        .catch(() => {});
    };
    document.addEventListener('pointerdown', retry, { passive: true });
    document.addEventListener('keydown', retry);
    window.addEventListener('online', retry);
    return () => {
      document.removeEventListener('pointerdown', retry);
      document.removeEventListener('keydown', retry);
      window.removeEventListener('online', retry);
      ++generation.current;
      mountedVideo?.pause();
    };
  }, []);

  const filmEra =
    /(?:1986|2026|2066)$/.exec(scene)?.[0] ??
    (['join', 'lobby', 'recovery'].includes(scene)
      ? '2026'
      : ['ending', 'paused'].includes(scene)
        ? '2066'
        : '1986');
  const poster = `/proof/${filmEra === '1986' ? '1986' : `${filmEra}-lit`}.webp`;
  return (
    <div
      className="film-backdrop"
      data-film={scene || 'preparing'}
      data-ready={ready && !failed}
      data-motion={moving ? 'on' : 'off'}
      data-visible={visible}
      aria-hidden="true"
    >
      <img className="film-poster" src={poster} alt="" decoding="async" />
      <video
        ref={video}
        className="film-video"
        muted
        loop
        playsInline
        preload="none"
        tabIndex={-1}
        disablePictureInPicture
        onPlaying={() => {
          setReady(true);
          setFailed(false);
        }}
        onError={() => {
          setFailed(true);
          setReady(false);
        }}
      />
      <span className="film-fallback-shadow" />
    </div>
  );
}
