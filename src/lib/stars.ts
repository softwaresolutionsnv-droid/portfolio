/**
 * Stars — the night sky behind every section. One fixed 2D canvas of sparse,
 * faint points that twinkle slowly and slide a little against the scroll, so
 * the page reads as one night from the hero's horizon down to the footer.
 * The canvas sits under the page: anything with its own ground covers it.
 * Under the shared pause (WCAG 2.2.2) the sky is drawn once and holds still.
 */
import { motionPaused, onMotionPaused, reducedMotion } from './motion';

const FIELDS = 6; // x, y, size, alpha, depth, twinkle phase
const FRAME_MS = 66; // a slow twinkle needs no more than 15 frames a second

/** Seeded, so a resize keeps the sky it had instead of rolling a new one. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function startStars(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const color = getComputedStyle(canvas).color;
  const still = reducedMotion();
  let w = 0;
  let h = 0;
  let stars = new Float32Array(0);
  let dirty = true;
  let lastDraw = 0;
  let lastY = -1;

  function build() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rnd = mulberry32(20261216);
    const n = Math.round((w * h) / 4200);
    stars = new Float32Array(n * FIELDS);
    for (let i = 0; i < stars.length; i += FIELDS) {
      const far = rnd();
      stars[i] = rnd();
      stars[i + 1] = rnd();
      stars[i + 2] = 0.7 + far * 0.9;
      stars[i + 3] = 0.08 + 0.5 * Math.pow(rnd(), 3); // most are barely there, a few carry
      stars[i + 4] = still ? 0 : 0.02 + far * 0.08; // nearer stars slide further
      stars[i + 5] = rnd() * Math.PI * 2;
    }
    dirty = true;
  }

  function draw(now: number, paused: boolean) {
    const y = window.scrollY;
    const t = now / 1000;
    ctx!.clearRect(0, 0, w, h);
    ctx!.fillStyle = color;
    for (let i = 0; i < stars.length; i += FIELDS) {
      const s = stars[i + 2];
      const py = (((stars[i + 1] * h - y * stars[i + 4]) % h) + h) % h;
      const phase = stars[i + 5];
      ctx!.globalAlpha = stars[i + 3] * (paused ? 1 : 0.55 + 0.45 * Math.sin(t * (0.4 + phase * 0.25) + phase * 9));
      ctx!.fillRect(stars[i] * w, py, s, s);
    }
    ctx!.globalAlpha = 1;
  }

  let raf = 0;
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const paused = motionPaused();
    const moved = window.scrollY !== lastY;
    if (!dirty && !moved && (paused || now - lastDraw < FRAME_MS)) return;
    draw(now, paused);
    dirty = false;
    lastDraw = now;
    lastY = window.scrollY;
  }

  let rebuild = 0;
  const onResize = () => {
    clearTimeout(rebuild);
    rebuild = window.setTimeout(() => {
      if (canvas.clientWidth !== w || canvas.clientHeight !== h) build();
    }, 150);
  };
  const offPause = onMotionPaused(() => {
    dirty = true;
  });
  window.addEventListener('resize', onResize);
  build();
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(rebuild);
    offPause();
    window.removeEventListener('resize', onResize);
  };
}
