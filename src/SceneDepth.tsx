import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

const DepthContext = createContext({ enabled: true, toggle: () => {} });

export function SceneDepthProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem('timefold.stillScene') !== 'true';
    } catch {
      return true;
    }
  });
  useEffect(() => {
    document.documentElement.dataset.sceneMotion = enabled ? 'on' : 'off';
    try {
      localStorage.setItem('timefold.stillScene', String(!enabled));
    } catch {
      /* A local comfort preference must never block play. */
    }
  }, [enabled]);
  return (
    <DepthContext value={{ enabled, toggle: () => setEnabled((v) => !v) }}>{children}</DepthContext>
  );
}

export function useSceneMotionEnabled() {
  return useContext(DepthContext).enabled;
}

export function SceneMotionControl() {
  const { enabled, toggle } = useContext(DepthContext);
  return (
    <label className="scene-motion-control">
      <input type="checkbox" checked={!enabled} onChange={toggle} />
      <span className="scene-motion-title">Still scene</span>
      <span className="scene-motion-hint">Reduced motion also follows your device.</span>
    </label>
  );
}

// Only pointer input schedules work. No idle animation loop, React frame updates,
// device sensors, layout reads per frame, or additional scene image downloads.
export function useSceneDepth() {
  const element = useRef<HTMLDivElement>(null);
  const { enabled } = useContext(DepthContext);
  useEffect(() => {
    const stage = element.current;
    if (!stage) return;
    const media = matchMedia(
      '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)',
    );
    let frame = 0;
    let bounds: DOMRect | null = null;
    let x = 0,
      y = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      bounds = null;
      stage.style.removeProperty('--scene-x');
      stage.style.removeProperty('--scene-y');
    };
    const enter = () => {
      if (enabled && media.matches) bounds = stage.getBoundingClientRect();
    };
    const move = (event: PointerEvent) => {
      if (!enabled || !media.matches || event.pointerType !== 'mouse' || document.hidden) return;
      if (!bounds) enter();
      if (!bounds) return;
      x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width) * 2 - 1));
      y = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height) * 2 - 1));
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          stage.style.setProperty('--scene-x', `${(x * 6).toFixed(2)}px`);
          stage.style.setProperty('--scene-y', `${(y * 4).toFixed(2)}px`);
        });
    };
    stage.addEventListener('pointerenter', enter);
    stage.addEventListener('pointermove', move, { passive: true });
    stage.addEventListener('pointerleave', reset);
    media.addEventListener('change', reset);
    window.addEventListener('resize', reset);
    document.addEventListener('visibilitychange', reset);
    return () => {
      reset();
      stage.removeEventListener('pointerenter', enter);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerleave', reset);
      media.removeEventListener('change', reset);
      window.removeEventListener('resize', reset);
      document.removeEventListener('visibilitychange', reset);
    };
  }, [enabled]);
  return element;
}
