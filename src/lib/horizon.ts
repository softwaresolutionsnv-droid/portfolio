/**
 * Horizon — the hero's one moving surface, as a plain imperative engine so
 * React only mounts it and hands over the pause state and the word list.
 *
 * One fullscreen WebGL2 fragment shader draws a warm line at 75% height and
 * cool threads on a perspective plane under it. On load the line draws out
 * from the vanishing point and opens; scrolling lifts it out of frame while
 * the copy blurs away. A 2D canvas over the headline dissolves one word into
 * particles and condenses the next. Everything stops with `setPaused(true)`
 * (WCAG 2.2.2) and starts paused under `prefers-reduced-motion`.
 */
import { reducedMotion } from './motion';
import { createGovernor } from './quality';

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 outColor;
uniform vec2 uRes; uniform vec2 uPtr;
uniform float uTime, uIntro, uScroll, uDot;
uniform vec3 uBg, uCool, uWarm;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float hash1(float n){ return fract(sin(n * 91.345) * 47453.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = p * 2.02 + vec2(17.1, 9.2); a *= .5; } return s; }
float b2(vec2 a){ a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); }
float b4(vec2 a){ return b2(.5 * a) * .25 + b2(a); }

void main(){
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - .5 * uRes) / uRes.y;
  float t = uTime;
  float open = smoothstep(.22, 1., uIntro);
  float sc = uScroll, se = sc * sc * (3. - 2. * sc);

  // Horizon sits at 75% of the viewport height; scrolling lifts it out of frame.
  float h = mix(-.25, .72, se);
  float x = p.x - uPtr.x * .025;
  float dy = p.y - h;
  float d = max(-dy, 1e-4);
  float below = step(dy, 0.);

  // Load: a line draws outward from the vanishing point, then opens.
  float L = max(mix(0., 2.4, smoothstep(0., .5, uIntro)), 1e-3);
  float lenMask = 1. - smoothstep(L * .5, L, abs(x));
  float taper = .10 + .90 * exp(-x * x * 3.4);

  float core = exp(-abs(dy) * mix(1100., 420., open)) * taper * lenMask;
  float up = exp(-max(dy, 0.) * mix(70., 15., open)) * .15;
  float dn = exp(-max(-dy, 0.) * mix(70., 8., open)) * .19;
  float bloom = mix(up, dn, below) * taper * lenMask * (.2 + .8 * open);
  float hot = exp(-(x * x * 5. + dy * dy * 4200.)) * .55 * lenMask * (.3 + .7 * open);

  // Threads: iso-lines of a warped depth field on a perspective plane.
  float cam = mix(.10, .42, se);
  float z = cam / d;
  float wx = x * z;
  float flow = t * .05 + se * 2.5;
  float n = fbm(vec2(wx * .6, z * .45 - flow));
  float v = z + flow * .6 + (n - .5) * mix(.3, 2.1, open) + .26 * sin(wx * 1.2 + t * .17 + z * .8);
  float f = v * 16.;
  float w = max(fwidth(f), 1e-4);
  float id = floor(f);
  float g = abs(fract(f) - .5);
  float line = 1. - smoothstep(.45 * w, 1.45 * w, g);
  float rnd = hash1(id);
  float bright = .24 + .76 * pow(rnd, 3.);
  float sp = fract(wx * .09 * (.6 + rnd) + rnd * 7. + t * (.04 + .09 * rnd));
  bright += smoothstep(0., .03, sp) * (1. - smoothstep(.03, .30, sp)) * rnd * 1.1;
  float dens = 1. - smoothstep(.35, .95, w);
  float lines = line * bright * dens + (1. - dens) * .11;
  float reveal = smoothstep(d * 2.4, d * 2.4 + .3, open * 1.05);
  float threads = lines * (.11 + 1.2 * exp(-d * mix(5., 2.2, se))) * (.4 + .6 * taper) * reveal * below * lenMask;

  // Sparse stars above the line.
  vec2 sp2 = p * 64.; vec2 gi = floor(sp2); vec2 gf = fract(sp2) - .5;
  float sr = hash(gi);
  vec2 so = (vec2(hash(gi + 3.1), hash(gi + 8.7)) - .5) * .7;
  float star = step(.982, sr) * (1. - smoothstep(.02, .11, length(gf - so)))
    * (.55 + .45 * sin(t * (.6 + 2. * sr) + sr * 50.)) * smoothstep(.02, .2, dy) * open * .5;

  float I = core * 1.3 + bloom + hot + threads;
  I *= 1. - smoothstep(.72, 1., sc);
  star *= 1. - smoothstep(.5, .9, sc);

  // Ordered dither in the mid-tones, then grain.
  float Ic = clamp(I, 0., 1.);
  float dots = step(b4(frag / uDot), Ic * 1.1);
  I = mix(I, I * (.5 + .8 * dots), .45 * (1. - smoothstep(.75, 1., Ic)));
  I += (hash(frag + fract(t * .7) * 371.) - .5) * .035;
  I = max(I, 0.);

  // Warm at the line, cool away from it.
  float warmth = exp(-abs(dy) * 13.) * taper;
  vec3 lc = mix(uCool, uWarm, smoothstep(.1, .85, warmth));
  vec3 col = uBg + lc * I * .95 + vec3(1.) * pow(I, 3.2) * .4;
  col += mix(uCool, vec3(1.), .5) * star;
  outColor = vec4(col, 1.);
}`;

const UNIFORMS = ['uRes', 'uPtr', 'uTime', 'uIntro', 'uScroll', 'uDot', 'uBg', 'uCool', 'uWarm'] as const;
type Uniforms = Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

/** Seconds per phase of the word swap: hold, crossfade to particles, scatter, condense, crossfade back. */
const DUR = { hold: 2.4, xout: 0.16, out: 0.7, in: 0.95, xin: 0.24 };
type Phase = keyof typeof DUR;

const PAD = 48; // room around the word for particles to travel
const STEP = 2; // sample every 2nd pixel of the word

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export type HorizonParts = {
  /** The tall scroll track; its height beyond one viewport is the dive. */
  track: HTMLElement;
  /** The sticky viewport inside the track. */
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  /** Copy block that blurs away on scroll. */
  content: HTMLElement;
  /** Holds `.hz-swap-text` (owned by this engine) and the particle canvas. */
  swap: HTMLElement;
};

export type Horizon = {
  setPaused(paused: boolean): void;
  setWords(words: string[]): void;
  destroy(): void;
};

export function startHorizon({ track, stage, canvas, content, swap }: HorizonParts): Horizon {
  const huds = [...stage.querySelectorAll<HTMLElement>('.hz-hud')];
  const swapText = swap.querySelector<HTMLElement>('.hz-swap-text')!;
  const wc = swap.querySelector('canvas')!;
  const wctx = wc.getContext('2d');
  const css = getComputedStyle(stage);
  const hex = (name: string): [number, number, number] => {
    const n = parseInt(css.getPropertyValue(name).trim().slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  };
  const particleColor = css.getPropertyValue('--dawn').trim();

  /* ---------- Shader ---------- */
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  let U: Uniforms | null = null;
  let dot = 2;
  if (gl) {
    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader compile failed');
      return s;
    };
    try {
      const prog = gl.createProgram();
      gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'program link failed');
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(prog, 'a');
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      const u = {} as Uniforms;
      for (const name of UNIFORMS) u[name] = gl.getUniformLocation(prog, name);
      gl.uniform3fv(u.uBg, hex('--night'));
      gl.uniform3fv(u.uCool, hex('--glacier'));
      gl.uniform3fv(u.uWarm, hex('--dawn'));
      U = u;
    } catch (err) {
      console.error('Hero shader failed:', err);
    }
  }
  // No WebGL2: the stage falls back to a plain CSS horizon line.
  stage.classList.toggle('no-gl', !U);
  canvas.hidden = !U;

  // Steps the resolution down when frames run long (lib/quality.ts).
  const governor = createGovernor();
  let scale = 1;

  function resize() {
    if (!gl || !U) return;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    // Cap the pixel count so large or dense displays stay smooth.
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / Math.max(1, w * h))) * scale;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    dot = Math.max(1, Math.round(1.5 * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  /* ---------- Word that condenses out of particles ---------- */
  let words: string[] = [];
  let geo: { cw: number; ch: number; sets: Float32Array[] } | null = null;
  let fontsReady = false;
  let wi = 0;
  let ph: Phase = 'hold';
  let phT = 0;

  function buildWords() {
    if (!wctx || !words.length) return;
    const cs = getComputedStyle(swapText);
    const size = parseFloat(cs.fontSize);
    const lh = parseFloat(cs.lineHeight) || size * 1.03;
    const font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    const m = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    if (!m) return;
    const setFont = () => {
      m.font = font;
      m.letterSpacing = cs.letterSpacing;
      m.fillStyle = '#fff';
      m.textBaseline = 'alphabetic';
    };
    setFont();
    const fm = m.measureText('Hg');
    const asc = fm.fontBoundingBoxAscent || size * 0.8;
    const desc = fm.fontBoundingBoxDescent || size * 0.2;
    const baseY = PAD + (lh - (asc + desc)) / 2 + asc;
    const shown = swapText.textContent;
    const widths = words.map((w) => {
      swapText.textContent = w;
      return swapText.offsetWidth;
    });
    swapText.textContent = shown;
    const cw = Math.ceil(Math.max(...widths)) + PAD * 2;
    const ch = Math.ceil(lh) + PAD * 2;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    wc.width = cw * dpr;
    wc.height = ch * dpr;
    wc.style.width = `${cw}px`;
    wc.style.height = `${ch}px`;
    wc.style.top = `${-PAD}px`;
    wctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    m.canvas.width = cw;
    m.canvas.height = ch;
    const sets = words.map((word, i) => {
      m.clearRect(0, 0, cw, ch);
      setFont();
      const x0 = (cw - widths[i]) / 2;
      m.fillText(word, x0, baseY);
      const data = m.getImageData(0, 0, cw, ch).data;
      const out: number[] = [];
      for (let y = 0; y < ch; y += STEP)
        for (let x = 0; x < cw; x += STEP)
          if (data[(y * cw + x) * 4 + 3] > 110) out.push(x, y, Math.random(), Math.random(), (x - x0) / widths[i]);
      return new Float32Array(out);
    });
    geo = { cw, ch, sets };
  }

  function drawPts(set: Float32Array, u: number, mode: 'in' | 'out', alpha: number) {
    if (!wctx || !geo) return;
    wctx.clearRect(0, 0, geo.cw, geo.ch);
    if (alpha <= 0) return;
    wctx.fillStyle = particleColor;
    const S = 0.55; // left-to-right stagger
    for (let i = 0; i < set.length; i += 5) {
      const x = set[i];
      const y = set[i + 1];
      const r1 = set[i + 2];
      const r2 = set[i + 3];
      const k = clamp01(u * (1 + S) - (set[i + 4] * S * 0.8 + r1 * S * 0.2));
      let px: number;
      let py: number;
      let a: number;
      if (mode === 'in') {
        const e = 1 - Math.pow(1 - k, 3);
        px = x - (1 - e) * (14 + 46 * r1);
        py = y + (1 - e) * (r2 - 0.5) * 52;
        a = e;
      } else {
        const e = k * k;
        px = x + e * (20 + 80 * r1);
        py = y + e * ((r2 - 0.5) * 64 - 8);
        a = 1 - e;
      }
      if (a < 0.02) continue;
      wctx.globalAlpha = a * alpha;
      wctx.fillRect(px, py, 1.35, 1.35);
    }
    wctx.globalAlpha = 1;
  }

  const clearWord = () => {
    if (wctx && geo) wctx.clearRect(0, 0, geo.cw, geo.ch);
  };

  function tickWord(time: number) {
    if (!geo || words.length < 2) return;
    const u = Math.min(1, (time - phT) / DUR[ph]);
    const go = (next: Phase) => {
      ph = next;
      phT = time;
    };
    if (ph === 'hold') {
      if (u >= 1) go('xout');
    } else if (ph === 'xout') {
      swapText.style.opacity = String(1 - u);
      drawPts(geo.sets[wi], 0, 'out', u);
      if (u >= 1) go('out');
    } else if (ph === 'out') {
      drawPts(geo.sets[wi], u, 'out', 1);
      if (u >= 1) {
        wi = (wi + 1) % words.length;
        swapText.textContent = words[wi];
        go('in');
      }
    } else if (ph === 'in') {
      drawPts(geo.sets[wi], u, 'in', 1);
      if (u >= 1) go('xin');
    } else {
      swapText.style.opacity = String(u);
      drawPts(geo.sets[wi], 1, 'in', 1 - u);
      if (u >= 1) {
        clearWord();
        go('hold');
      }
    }
  }

  /* ---------- Loop ---------- */
  let paused = reducedMotion();
  let visible = true;
  let dirty = true;
  let destroyed = false;
  let time = 0;
  let last = performance.now();
  let introStart: number | null = null;
  let scrollT = 0;
  let scrollS = 0;
  let lastK = -1;
  let raf = 0;
  const ptrT = [0, 0];
  const ptr = [0, 0];

  function applyScroll() {
    const k = clamp01(scrollS * 2.4);
    if (Math.abs(k - lastK) < 0.001) return;
    lastK = k;
    content.style.opacity = String(1 - k);
    if (paused || k <= 0.002) {
      content.style.filter = 'none';
      content.style.transform = 'none';
    } else {
      content.style.filter = `blur(${(k * 14).toFixed(2)}px)`;
      content.style.transform = `translate3d(0,${(-k * 48).toFixed(1)}px,0) skewX(${(-k * 9).toFixed(2)}deg) scale(${(1 + k * 0.04).toFixed(3)})`;
    }
    content.inert = k >= 1;
    for (const el of huds) el.style.opacity = String(1 - k);
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const ms = now - last;
    const dt = Math.min(0.05, ms / 1000);
    last = now;
    if (!visible) return;
    const settling = Math.abs(scrollT - scrollS) > 0.0004;
    if (paused && !dirty && !settling) return;
    if (!paused) time += dt;
    scrollS += (scrollT - scrollS) * (paused ? 1 : 0.14);
    ptr[0] += (ptrT[0] - ptr[0]) * 0.05;
    ptr[1] += (ptrT[1] - ptr[1]) * 0.05;
    applyScroll();
    if (!paused) tickWord(time);
    if (gl && U) {
      let intro = 1;
      if (!paused) intro = introStart === null ? 0 : 1 - Math.pow(1 - clamp01((now - introStart) / 2800), 3);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uPtr, ptr[0], ptr[1]);
      gl.uniform1f(U.uTime, paused && time === 0 ? 20 : time);
      gl.uniform1f(U.uIntro, intro);
      gl.uniform1f(U.uScroll, scrollS);
      gl.uniform1f(U.uDot, dot);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // Judge the frame rate only once the load sequence is over; before that the page itself is busy.
      const next = !paused && time > 3 ? governor.sample(ms) : null;
      if (next !== null) {
        scale = next;
        resize();
      }
    }
    dirty = false;
  }

  /* ---------- Wiring ---------- */
  const onScroll = () => {
    const max = Math.max(1, track.offsetHeight - window.innerHeight);
    scrollT = clamp01((window.scrollY - track.offsetTop) / max);
  };
  const onPointer = (e: PointerEvent) => {
    ptrT[0] = (e.clientX / window.innerWidth - 0.5) * 2;
    ptrT[1] = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  let rebuild = 0;
  const onResize = () => {
    resize();
    onScroll();
    dirty = true;
    clearTimeout(rebuild);
    rebuild = window.setTimeout(() => {
      if (fontsReady) buildWords();
      dirty = true;
    }, 150);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('resize', onResize);
  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    last = performance.now();
  });
  io.observe(stage);

  resize();
  onScroll();
  raf = requestAnimationFrame(frame);
  // The word is sampled from the rendered font, so wait for it (or give up after 1.5s).
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]).then(() => {
    if (destroyed) return;
    fontsReady = true;
    buildWords();
    phT = time + DUR.hold; // the first word holds until the load sequence has finished
    introStart = performance.now();
    track.classList.add('is-ready');
    dirty = true;
  });

  return {
    setPaused(p) {
      paused = p;
      dirty = true;
      lastK = -1;
      if (p) {
        clearWord();
        swapText.style.opacity = '1';
        ph = 'hold';
      } else {
        phT = time;
      }
    },
    setWords(next) {
      words = next;
      wi = 0;
      ph = 'hold';
      phT = time;
      clearWord();
      swapText.textContent = next[0] ?? '';
      swapText.style.opacity = '1';
      if (fontsReady) buildWords();
      dirty = true;
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      clearTimeout(rebuild);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', onResize);
      track.classList.remove('is-ready');
    },
  };
}
