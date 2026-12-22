import { useLayoutEffect, useRef } from 'react';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Slide an element in whenever value changes: from the right when it went up, from the left when it went down.
 * Everything stays tappable meanwhile. (The browser's own view transitions swallow quick taps.)
 */
export function useSlide(value, skip) {
  const ref = useRef(null), last = useRef(value);
  useLayoutEffect(() => {
    const was = last.current;
    last.current = value;
    if (was === value || calm() || skip?.current) return;
    ref.current?.animate([{ transform: `translateX(${value > was ? 28 : -28}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }, [value]);
  return ref;
}

/** Run step(0 to 1) for a while, easing out. Returns a way to stop it. */
export function ease(ms, step) {
  if (calm() || document.hidden) { step(1); return () => {}; }
  const from = performance.now();
  let frame = requestAnimationFrame(function tick(now) {
    const p = Math.min(Math.max(now - from, 0) / ms, 1);
    step(1 - (1 - p) ** 3);
    if (p < 1) frame = requestAnimationFrame(tick);
  });
  return () => cancelAnimationFrame(frame);
}

/** A tiny tap you can feel, on phones that have it. */
export const buzz = () => navigator.vibrate?.(12);

/** Swipe left for the next month, right for the one before. Leaves the screen edge and sideways lists alone. */
export function swipe(turn) {
  let from = null;
  return {
    onTouchStart(e) { const t = e.touches[0]; from = e.touches.length === 1 && t.clientX > 28 && t.clientX < innerWidth - 28 && !e.target.closest('.chips,.strip,input,select') ? t : null; },
    onTouchEnd(e) {
      if (!from) return;
      const t = e.changedTouches[0], x = t.clientX - from.clientX, y = t.clientY - from.clientY;
      from = null;
      if (Math.abs(x) > 64 && Math.abs(x) > Math.abs(y) * 2.5) turn(x < 0 ? 1 : -1);
    }
  };
}
