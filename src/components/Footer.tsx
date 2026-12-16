import { useEffect, useRef, type MouseEvent } from 'react';
import { kennismakingLink, siteContent } from '../lib/content';
import { useT } from '../lib/i18n';
import { focusSection, scrollToId, setMotionPaused, useMotionPaused } from '../lib/motion';
import { startWordmark } from '../lib/wordmark';

const NAME = 'nils vogelaar';

/**
 * The page's contentinfo — outside <main>, so it is a landmark. The way around
 * the site and the ways to reach Nils, then the name once more as points of
 * light (lib/wordmark.ts): decorative, the brand line above it says the same.
 */
export function Footer() {
  const t = useT();
  const { email, socials } = siteContent.contact;
  const linkedin = socials.find((s) => s.label === 'LinkedIn') ?? socials[0];
  const mark = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const paused = useMotionPaused();

  useEffect(() => {
    if (!mark.current || !canvas.current) return;
    return startWordmark(mark.current, canvas.current, NAME);
  }, []);

  // Same as the top bar: the section takes focus, so the next Tab continues from where the visitor landed.
  const go = (e: MouseEvent, id: string) => {
    e.preventDefault();
    focusSection(id);
    setTimeout(() => scrollToId(id), 30);
  };
  const sections: [string, string][] = [
    ['oplossingen', t.nav.oplossingen],
    ['work', t.nav.work],
    ['werkwijze', t.nav.werkwijze],
    ['about', t.nav.about],
  ];

  return (
    <footer className="ft">
      <div className="container ft-top">
        <div className="ft-brand">
          <p className="ft-name">
            <span className="hz-brand-mark" aria-hidden="true" />
            {NAME}
          </p>
          <p className="t-body-lg ft-tagline">{t.footer.tagline}</p>
        </div>
        <div className="ft-cols">
          <nav aria-label={t.footer.site}>
            <h2 className="ft-head">{t.footer.site}</h2>
            <ul>
              {sections.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} onClick={(e) => go(e, id)}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="ft-head">{t.nav.contact}</h2>
            <ul>
              <li>
                <a {...kennismakingLink(t.nav.subjectCall)}>{t.contact.book}</a>
              </li>
              <li>
                <a href={`mailto:${email}`}>{email}</a>
              </li>
              <li>
                <a href={linkedin.href} target="_blank" rel="noopener noreferrer">
                  {t.contact.linkedin}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="container">
        <div ref={mark} className="ft-mark" aria-hidden="true">
          <canvas ref={canvas} />
        </div>
      </div>

      <div className="container ft-legal t-mono muted">
        <span>
          © {new Date().getFullYear()} {t.contact.copyright}
        </span>
        <span>{t.contact.setIn}</span>
        {/* The sky and the wordmark keep moving down here, so the switch from the hero is in reach too (WCAG 2.2.2). */}
        <button type="button" className="hz-motion" aria-pressed={paused} onClick={() => setMotionPaused(!paused)}>
          {paused ? t.hero.speel : t.hero.pauze}
        </button>
      </div>
    </footer>
  );
}
