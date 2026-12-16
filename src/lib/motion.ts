/**
 * Motion layer — Lenis smooth scroll + GSAP ScrollTrigger, one singleton.
 * The hero runs its own loop (lib/horizon.ts); text below it settles in
 * through `Reveal`.
 */
import { useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* One pause switch for every loop on the page (WCAG 2.2.2): the hero, the sky and the
   footer wordmark all read it, and both pause controls set it. */
let paused = reducedMotion();
const pauseListeners = new Set<() => void>();

export const motionPaused = () => paused;

export function setMotionPaused(next: boolean) {
  if (next === paused) return;
  paused = next;
  pauseListeners.forEach((fn) => fn());
}

export function onMotionPaused(fn: () => void) {
  pauseListeners.add(fn);
  return () => {
    pauseListeners.delete(fn);
  };
}

export const useMotionPaused = () => useSyncExternalStore(onMotionPaused, motionPaused);

let lenis: Lenis | null = null;

export function getLenis() {
  return lenis;
}

/** Start smooth scroll once; StrictMode double-invokes effects, so guard. */
export function startLenis() {
  if (lenis || reducedMotion()) return () => {};
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 });
  else el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
}

/** Move keyboard focus to a section without jumping the page (Lenis owns the scroll). */
export function focusSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}
