import { useLayoutEffect, useRef } from 'react';
import { Reveal } from './Reveal';
import { kennismakingLink, siteContent } from '../lib/content';
import { availabilityCopy } from '../lib/availability';
import { useLang, useLoc, useT } from '../lib/i18n';
import { gsap, reducedMotion } from '../lib/motion';

/**
 * Contact — the close answers the hero: the layout is centred again, the
 * question goes to the visitor, and the warm line comes back under it.
 */
export function Contact() {
  const t = useT();
  const loc = useLoc();
  const { lang } = useLang();
  const { email, socials, pitch } = siteContent.contact;
  const linkedin = socials.find((s) => s.label === 'LinkedIn') ?? socials[0];
  const line = useRef<HTMLDivElement>(null);

  // The line draws out from its centre once, like the horizon does on load. It sits at the very end of the page,
  // so it starts the moment it enters: a start higher in the viewport can stay out of reach on a tall screen.
  useLayoutEffect(() => {
    const el = line.current;
    if (!el || reducedMotion()) return;
    const tween = gsap.fromTo(
      el,
      { scaleX: 0 },
      { scaleX: 1, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top bottom', once: true } }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <section id="contact" className="hz-close">
      <div className="container hz-close-body">
        <Reveal as="h2" lines={t.contact.title} className="t-display" />
        <Reveal as="p" className="hz-lede" delay={0.15}>
          {loc(pitch)}
        </Reveal>
        <div className="hz-actions">
          <a {...kennismakingLink(t.nav.subjectCall)} className="btn btn--solid">
            {t.contact.book}
          </a>
          <a href={`mailto:${email}`} className="hz-link">
            {t.contact.mail}
          </a>
          <a href={linkedin.href} target="_blank" rel="noopener noreferrer" className="hz-link">
            {t.contact.linkedin}
          </a>
        </div>
        <p className="hz-avail">
          <span className="hz-avail-dot" aria-hidden="true" />
          {availabilityCopy(siteContent.availability, lang).contact}
        </p>
      </div>
      <div ref={line} className="hz-close-line" aria-hidden="true" />
    </section>
  );
}

/** The page's contentinfo — outside <main>, so it is a landmark. */
export function Colophon() {
  const t = useT();
  const { email } = siteContent.contact;
  return (
    <footer
      className="container flex flex-wrap justify-between gap-x-8 gap-y-2 t-mono muted pt-6"
      style={{ paddingBottom: 'var(--sec-sm)' }}
    >
      <span>
        © {new Date().getFullYear()} {t.contact.copyright}
      </span>
      <a href={`mailto:${email}`}>{email}</a>
      <span>{t.contact.setIn}</span>
    </footer>
  );
}
