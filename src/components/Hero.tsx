import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { availabilityCopy } from '../lib/availability';
import { kennismakingLink, opensInPlace, siteContent } from '../lib/content';
import { startHorizon, type Horizon } from '../lib/horizon';
import { useLang, useLoc, useT } from '../lib/i18n';
import { focusSection, scrollToId, setMotionPaused, useMotionPaused } from '../lib/motion';

/** Stagger slot of the load sequence (see `.hz-hero [data-in]`). */
const slot = (i: number) => ({ '--i': i }) as CSSProperties;

/** Amsterdam wall clock for the corner readout; it holds still while motion is paused. */
function Clock({ paused }: { paused: boolean }) {
  const [now, setNow] = useState('--:--:--');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('nl-NL', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZone: 'Europe/Amsterdam',
    });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    if (paused) return;
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [paused]);
  return <>{now}</>;
}

/**
 * Hero — a horizon. One warm line at three-quarter height with cool threads
 * running to the viewer under it (lib/horizon.ts). On load the line draws
 * out, opens, and the copy settles. The second headline line swaps its word
 * through particles. The section is a tall scroll track around a sticky
 * viewport: scrolling lifts the line out of frame and blurs the copy away
 * before the next section arrives. One control pauses every loop (WCAG 2.2.2).
 */
export function Hero() {
  const t = useT();
  const loc = useLoc();
  const { lang } = useLang();
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const swap = useRef<HTMLSpanElement>(null);
  const engine = useRef<Horizon | null>(null);
  const paused = useMotionPaused();

  const lead = loc(siteContent.hero.headline);
  const words = loc(siteContent.hero.woorden);
  const sentence = `${lead} ${new Intl.ListFormat(lang, { type: 'conjunction' }).format(words)}.`;
  const status = availabilityCopy(siteContent.availability, lang);

  useLayoutEffect(() => {
    if (!track.current || !stage.current || !canvas.current || !content.current || !swap.current) return;
    const horizon = startHorizon({
      track: track.current,
      stage: stage.current,
      canvas: canvas.current,
      content: content.current,
      swap: swap.current,
    });
    engine.current = horizon;
    return () => {
      horizon.destroy();
      engine.current = null;
    };
  }, []);

  // The engine owns the swapping word; a language switch hands it the new list.
  useLayoutEffect(() => {
    engine.current?.setWords(words);
  }, [words]);

  useEffect(() => {
    engine.current?.setPaused(paused);
  }, [paused]);

  const toWork = (e: MouseEvent) => {
    if (!opensInPlace(e)) return;
    e.preventDefault();
    focusSection('work');
    scrollToId('work');
  };

  return (
    <section ref={track} id="hero" className="hz-hero" aria-label={t.hero.eyebrow}>
      <div ref={stage} className="hz-stage">
        <canvas ref={canvas} className="hz-canvas" aria-hidden="true" />

        {/* Corner readouts: decorative, the same facts are in the nav, About and Contact. */}
        <div className="hz-hud hz-hud-tl" aria-hidden="true">
          {t.hero.eyebrow}
          <br />
          {t.hero.role}
        </div>
        <div className="hz-hud hz-hud-tr" aria-hidden="true">
          {t.hero.city}
          <br />
          <Clock paused={paused} />
        </div>
        <div className="hz-hud hz-hud-bl" aria-hidden="true">
          {t.hero.horizon}
          <br />
          {t.hero.ooghoogte}
        </div>

        <div ref={content} className="hz-content">
          <h1 className="hz-title">
            <span className="sr-only">{sentence}</span>
            <span className="hz-line" aria-hidden="true" data-in style={slot(0)}>
              {lead}
            </span>
            <span className="hz-line" aria-hidden="true" data-in style={slot(1)}>
              <span ref={swap} className="hz-swap">
                <span className="hz-swap-text" />
                <canvas className="hz-swap-canvas" />
              </span>
            </span>
          </h1>
          <p className="hz-lede" data-in style={slot(3)}>
            {loc(siteContent.hero.practice)}
          </p>
          <div className="hz-actions" data-in style={slot(4)}>
            <a {...kennismakingLink(t.nav.subjectCall)} className="btn btn--solid">
              {t.nav.planCall}
            </a>
            <a href="#work" onClick={toWork} className="hz-link">
              {t.hero.bekijkWerk}
            </a>
          </div>
          <p className="hz-avail" data-in style={slot(5)}>
            <span className="hz-avail-dot" aria-hidden="true" />
            {status.contact}
          </p>
        </div>

        <button type="button" className="hz-motion" aria-pressed={paused} onClick={() => setMotionPaused(!paused)}>
          {paused ? t.hero.speel : t.hero.pauze}
        </button>
      </div>
    </section>
  );
}
