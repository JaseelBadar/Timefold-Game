import { useLayoutEffect, useState } from 'react';

/** Explicit reading turns, with native scroll/keyboard access retained for enlarged text. */
export function ReadingControls({ target, refresh }: { target: string; refresh: string }) {
  const [position, setPosition] = useState({ page: 1, total: 1 });
  useLayoutEffect(() => {
    const element = document.querySelector<HTMLElement>(target);
    if (!element) return;
    const measure = () => {
      const step = Math.max(1, element.clientHeight * 0.8);
      const end = Math.max(0, element.scrollHeight - element.clientHeight);
      const total = element.clientHeight ? Math.ceil(end / step) + 1 : 1;
      const page = end - element.scrollTop < 2 ? total : Math.floor(element.scrollTop / step) + 1;
      setPosition((old) => (old.page === page && old.total === total ? old : { page, total }));
    };
    const resize = new ResizeObserver(measure);
    const observe = () => {
      resize.disconnect();
      resize.observe(element);
      for (const child of element.children) resize.observe(child);
      measure();
    };
    const mutation = new MutationObserver(observe);
    mutation.observe(element, { childList: true, subtree: true });
    element.addEventListener('scroll', measure, { passive: true });
    observe();
    return () => {
      resize.disconnect();
      mutation.disconnect();
      element.removeEventListener('scroll', measure);
    };
  }, [target, refresh]);
  const turn = (direction: number) => {
    const element = document.querySelector<HTMLElement>(target);
    if (element)
      element.scrollBy({ top: direction * element.clientHeight * 0.8, behavior: 'instant' });
  };
  if (position.total <= 1) return null;
  return (
    <div className="viewport-pages" aria-label="Reading controls">
      <button data-sound="tab" disabled={position.page <= 1} onClick={() => turn(-1)}>
        Previous
      </button>
      <span aria-live="polite">
        {position.page} / {position.total}
      </span>
      <button data-sound="tab" disabled={position.page >= position.total} onClick={() => turn(1)}>
        Next
      </button>
    </div>
  );
}
