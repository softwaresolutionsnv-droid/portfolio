/**
 * Wordmark — the name at the foot of the page, drawn as points of light on the
 * outline of its letters. The points rise into place when the footer comes
 * into view, shimmer where they sit, and step aside for the pointer. A click or
 * tap on the name sends one ring outward through the points.
 * The technique follows the footer of akai.run (chosen by the owner, 16 Dec 2026):
 * a 2D canvas that overhangs its box, with a mask that lets the letters sink away.
 * Under the shared pause (WCAG 2.2.2) the points are drawn in place and hold still.
 */
import { motionPaused, onMotionPaused } from './motion';

const PAD = 64; // overhang, so points pushed off a letter are not clipped
const FIELDS = 11; // home x, home y, x, y, vx, vy, radius, alpha, phase, speed, delay
const REACH = 120; // how far the pointer pushes
const GAP = 5; // distance between two points on the outline
const WAVE_SPEED = 900; // px per second the ring travels
const WAVE_BAND = 70; // half the ring's thickness
const WAVE_LIFE = 0.8; // seconds until the ring has spent its force
const TWO_LINES_BELOW = 640; // narrower than this the name stacks, so its letters stay large enough to read as outlines

export function startWordmark(host: HTMLElement, canvas: HTMLCanvasElement, text: string): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const cs = getComputedStyle(host);
  const color = cs.color;
  let pts = new Float32Array(0);
  let cw = 0;
  let ch = 0;
  let builtFor = 0;
  let ready = false;
  let visible = false;
  let started = false;
  let settled = false;
  let dirty = true;
  let destroyed = false;
  let t = 0;
  let last = 0;
  let mx = -9999;
  let my = -9999;
  let wx = 0;
  let wy = 0;
  let wt = -9; // when the ring started, on the clock `t`

  function build() {
    const W = host.clientWidth;
    if (!W) return;
    builtFor = W;
    const lines = W < TWO_LINES_BELOW ? text.split(' ') : [text];
    const m = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    if (!m) return;
    const setFont = (size: number) => {
      m.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
      m.letterSpacing = `${(-0.04 * size).toFixed(2)}px`;
      m.textBaseline = 'alphabetic';
    };
    // Size the name so its widest line spans the box, ink edge to ink edge.
    setFont(100);
    const ink = (s: string) => {
      const b = m.measureText(s);
      return { left: b.actualBoundingBoxLeft, width: b.actualBoundingBoxLeft + b.actualBoundingBoxRight, asc: b.actualBoundingBoxAscent, desc: b.actualBoundingBoxDescent };
    };
    const size = (100 * W) / Math.max(...lines.map((l) => ink(l).width));
    setFont(size);
    const boxes = lines.map(ink);
    const asc = Math.max(...boxes.map((b) => b.asc));
    const desc = Math.max(...boxes.map((b) => b.desc));
    const lead = size * 0.9;
    const H = Math.ceil(asc + desc + lead * (lines.length - 1));
    host.style.height = `${H}px`;

    cw = Math.ceil(W) + PAD * 2;
    ch = H + PAD * 2;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = cw * dpr;
    canvas.height = ch * dpr;
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${ch}px`;
    canvas.style.left = canvas.style.top = `${-PAD}px`;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    m.canvas.width = cw;
    m.canvas.height = ch;
    setFont(size);
    m.strokeStyle = '#fff';
    m.lineWidth = 1.4;
    m.lineJoin = 'round';
    lines.forEach((l, i) => m.strokeText(l, PAD + boxes[i].left, PAD + asc + lead * i));
    const data = m.getImageData(0, 0, cw, ch).data;
    // Walk the outline and keep a pixel only when no kept point is nearer than GAP: even beads, no clumps.
    const cols = Math.ceil(cw / GAP);
    const taken = new Map<number, number[]>();
    const out: number[] = [];
    for (let y = 0; y < ch; y++)
      for (let x = 0; x < cw; x++) {
        if (data[(y * cw + x) * 4 + 3] < 120) continue;
        const cx = Math.floor(x / GAP);
        const cy = Math.floor(y / GAP);
        let free = true;
        for (let j = cy - 1; free && j <= cy + 1; j++)
          for (let i = cx - 1; free && i <= cx + 1; i++) {
            const near = taken.get(j * cols + i);
            if (near && Math.hypot(near[0] - x, near[1] - y) < GAP) free = false;
          }
        if (!free) continue;
        taken.set(cy * cols + cx, [x, y]);
        const big = Math.random() < 0.12;
        out.push(
          x, y,
          x + (Math.random() - 0.5) * 90, y + 50 + Math.random() * 150, // starts below its place and rises
          0, 0,
          big ? 1.4 + Math.random() * 0.9 : 0.6 + Math.random() * 0.5,
          big ? 0.75 + Math.random() * 0.25 : 0.3 + Math.random() * 0.55,
          Math.random() * Math.PI * 2,
          0.5 + Math.random() * 1.6,
          ((x - PAD) / W) * 0.7 + Math.random() * 0.5, // left to right, loosely
        );
      }
    pts = new Float32Array(out);
    // A rebuild after the points have gathered (resize, language) puts them straight in place.
    if (settled) for (let i = 0; i < pts.length; i += FIELDS) { pts[i + 2] = pts[i]; pts[i + 3] = pts[i + 1]; pts[i + 10] = 0; }
    dirty = true;
  }

  function draw(paused: boolean, step: number) {
    ctx!.clearRect(0, 0, cw, ch);
    ctx!.fillStyle = color;
    let moving = false;
    const age = t - wt;
    const ring = age < WAVE_LIFE ? age * WAVE_SPEED : -1;
    for (let i = 0; i < pts.length; i += FIELDS) {
      const since = t - pts[i + 10];
      if (!paused && since < 0) { moving = true; continue; }
      let x = pts[i];
      let y = pts[i + 1];
      let a = pts[i + 7];
      if (paused) {
        // Shown in place, so play continues from here instead of replaying the rise.
        pts[i + 2] = x;
        pts[i + 3] = y;
        pts[i + 4] = pts[i + 5] = 0;
        pts[i + 10] = -1;
      } else {
        let ax = (pts[i] - pts[i + 2]) * 0.035;
        let ay = (pts[i + 1] - pts[i + 3]) * 0.035;
        const dx = pts[i + 2] - mx;
        const dy = pts[i + 3] - my;
        const d = Math.hypot(dx, dy);
        if (d < REACH && d > 0.01) {
          const f = Math.pow(1 - d / REACH, 2) * 2.6;
          ax += (dx / d) * f;
          ay += (dy / d) * f;
        }
        if (ring >= 0) {
          const rx = pts[i + 2] - wx;
          const ry = pts[i + 3] - wy;
          const rd = Math.hypot(rx, ry);
          const off = Math.abs(rd - ring);
          if (off < WAVE_BAND && rd > 0.01) {
            const f = Math.pow(1 - off / WAVE_BAND, 2) * (1 - age / WAVE_LIFE) * 3.4;
            ax += (rx / rd) * f;
            ay += (ry / rd) * f;
          }
        }
        pts[i + 4] = (pts[i + 4] + ax * step) * 0.86;
        pts[i + 5] = (pts[i + 5] + ay * step) * 0.86;
        x = pts[i + 2] += pts[i + 4] * step;
        y = pts[i + 3] += pts[i + 5] * step;
        if (Math.abs(x - pts[i]) + Math.abs(y - pts[i + 1]) > 0.5) moving = true;
        a *= (0.62 + 0.38 * Math.sin(t * pts[i + 9] + pts[i + 8])) * Math.min(1, since / 0.7);
      }
      const r = pts[i + 6];
      if (r > 1.4) {
        ctx!.globalAlpha = a * 0.1;
        ctx!.beginPath();
        ctx!.arc(x, y, r * 2.2, 0, 6.2832);
        ctx!.fill();
      }
      ctx!.globalAlpha = a;
      ctx!.beginPath();
      ctx!.arc(x, y, r, 0, 6.2832);
      ctx!.fill();
    }
    ctx!.globalAlpha = 1;
    if (started && !moving) settled = true;
  }

  let raf = 0;
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!ready || !visible) return;
    const paused = motionPaused();
    if (paused && !dirty) return;
    if (!paused) t += dt;
    started = true;
    draw(paused, dt * 60);
    if (paused) settled = true;
    dirty = false;
  }

  const onPointer = (e: PointerEvent) => {
    if (!visible) return;
    const r = canvas.getBoundingClientRect();
    mx = e.clientX - r.left;
    my = e.clientY - r.top;
  };
  const offPointer = () => {
    mx = my = -9999;
  };
  const onPress = (e: PointerEvent) => {
    if (!visible || !settled || motionPaused()) return;
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    // Only a press on the name itself, not on the overhang around it.
    if (x < PAD || y < PAD || x > cw - PAD || y > ch - PAD) return;
    wx = x;
    wy = y;
    wt = t;
  };
  let rebuild = 0;
  const ro = new ResizeObserver(() => {
    clearTimeout(rebuild);
    rebuild = window.setTimeout(() => {
      if (ready && host.clientWidth !== builtFor) build();
    }, 150);
  });
  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      last = performance.now();
      dirty = true;
    },
    { threshold: 0.2 },
  );
  const offPause = onMotionPaused(() => {
    dirty = true;
  });
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('pointerdown', onPress, { passive: true });
  window.addEventListener('pointerup', offPointer, { passive: true });
  document.documentElement.addEventListener('pointerleave', offPointer);
  ro.observe(host);
  io.observe(host);
  raf = requestAnimationFrame(frame);
  // The outline is sampled from the rendered font, so wait for it (or give up after 1.5s).
  Promise.race([document.fonts.load(`${cs.fontWeight} 100px ${cs.fontFamily}`, text), new Promise((r) => setTimeout(r, 1500))]).then(() => {
    if (destroyed) return;
    ready = true;
    build();
  });

  return () => {
    destroyed = true;
    cancelAnimationFrame(raf);
    clearTimeout(rebuild);
    ro.disconnect();
    io.disconnect();
    offPause();
    window.removeEventListener('pointermove', onPointer);
    window.removeEventListener('pointerdown', onPress);
    window.removeEventListener('pointerup', offPointer);
    document.documentElement.removeEventListener('pointerleave', offPointer);
  };
}
