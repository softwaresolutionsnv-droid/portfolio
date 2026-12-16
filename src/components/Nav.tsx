import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { LangSwitch } from './LangSwitch';
import { kennismakingLink, siteContent } from '../lib/content';
import { useT } from '../lib/i18n';
import { focusSection, scrollToId } from '../lib/motion';

/**
 * Top bar: wordmark, section links, language, one call to action. Clear over
 * the hero, it takes the page ground once the hero's scroll track has passed.
 * Below 760px the links and the call to action fold into a menu that drops
 * from the bar; the language switch stays in the bar so it is always in reach.
 */
export function Nav() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const burger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const hero = document.getElementById('hero');
      setSolid(!hero || window.scrollY > hero.offsetHeight - window.innerHeight - 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Esc / click-outside close. Esc from inside the menu hands focus back to the toggle,
  // since the menu goes inert under it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (bar.current?.contains(document.activeElement)) burger.current?.focus();
      setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  /* In-page links: the section takes focus, so the next Tab continues from
     where the visitor landed instead of from the (now inert) menu. */
  const go = (e: MouseEvent, id: string) => {
    e.preventDefault();
    setOpen(false);
    focusSection(id);
    setTimeout(() => scrollToId(id), 30);
  };

  const email = siteContent.contact.email;
  const items: [string, string][] = [
    ['oplossingen', t.nav.oplossingen],
    ['work', t.nav.work],
    ['werkwijze', t.nav.werkwijze],
    ['about', t.nav.about],
  ];
  const link = ([id, label]: [string, string]) => (
    <a key={id} href={`#${id}`} onClick={(e) => go(e, id)}>
      {label}
    </a>
  );

  return (
    <header ref={bar} className={`hz-nav${solid || open ? ' is-solid' : ''}${open ? ' is-open' : ''}`}>
      <div className="hz-nav-bar">
        <a href="#hero" onClick={(e) => go(e, 'hero')} className="hz-brand" aria-label={`Nils Vogelaar, ${t.nav.home}`}>
          <span className="hz-brand-mark" aria-hidden="true" />
          nils vogelaar
        </a>
        <nav className="hz-nav-links" aria-label={t.nav.menu}>
          {items.map(link)}
        </nav>
        <div className="hz-nav-end">
          <LangSwitch />
          <a {...kennismakingLink(t.nav.subjectCall)} className="hz-nav-cta">
            {t.nav.planCall}
          </a>
          <button
            ref={burger}
            type="button"
            className="hz-burger"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? t.nav.close : t.nav.menu}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
      </div>

      <div id="site-menu" className="hz-menu" inert={!open}>
        <div className="hz-menu-body">
          <nav aria-label={t.nav.menu}>{[...items, ['contact', t.nav.contact] as [string, string]].map(link)}</nav>
          <div className="hz-menu-foot">
            <a {...kennismakingLink(t.nav.subjectCall)} className="btn btn--solid">
              {t.nav.planCall}
            </a>
            <a href={`mailto:${email}`} className="hz-menu-mail">
              {email}
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
