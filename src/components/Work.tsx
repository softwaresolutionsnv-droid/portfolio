import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { CaseStudy, type CaseStudyWerkstuk } from './CaseStudy';
import { Reveal } from './Reveal';
import { webpSrcSet } from '../lib/responsiveImage';
import { opensInPlace, siteContent, type Werkstuk } from '../lib/content';
import { useLoc, useT } from '../lib/i18n';
import { getLenis, reducedMotion } from '../lib/motion';

const werkstukken: CaseStudyWerkstuk[] = siteContent.werkstukken.map((w, i) => ({ ...w, id: i + 1 }));

/* ------------------------------------------------------------------
   Case-page deep links — /work/:slug without a router. The overlay
   state is mirrored into history so werkstukken are shareable URLs.
   ------------------------------------------------------------------ */
const slugToId = new Map(werkstukken.map((w) => [w.slug, w.id]));
const idToSlug = new Map(werkstukken.map((w) => [w.id, w.slug]));

function parseWorkPath(pathname: string): string | null {
  const m = pathname.match(/^\/work\/([a-z0-9-]+)\/?$/i);
  return m ? m[1].toLowerCase() : null;
}
function initialCaseStudyId(): number | null {
  if (typeof window === 'undefined') return null;
  const slug = parseWorkPath(window.location.pathname);
  return slug ? (slugToId.get(slug) ?? null) : null;
}

/** `names`: the value is a list of product names, which never break mid-word. */
export function SpecTile({ label, value, wide = false, big = false, names = false }: { label: string; value: string; wide?: boolean; big?: boolean; names?: boolean }) {
  return (
    <div
      className="tile tile--spec h-full flex flex-col justify-between p-4"
      style={{ aspectRatio: big ? '16 / 9' : wide ? '16 / 10' : '4 / 3' /* 4:3 holds one scope-fact in three lines */ }}
    >
      <span className="t-mono muted">{label}</span>
      <span className={big ? 't-h6' : 'tile-value'} style={big ? { maxWidth: 'calc(22 * var(--ch))' } : names ? { hyphens: 'manual' } : undefined}>
        {value}
      </span>
    </div>
  );
}

/**
 * The plate of a werkstuk: its merkplaat (ADR-0009) or, where there is no capture
 * to show, its scope-facts. Decorative: the text beside or under it names the werkstuk.
 */
function Plate({ w }: { w: Werkstuk }) {
  const loc = useLoc();
  const beeld = w.merkplaat?.beeld || w.image;
  if (beeld) {
    return (
      <div className="tile wk-plate">
        <picture>
          <source type="image/webp" srcSet={webpSrcSet(beeld)} sizes="(min-width: 1024px) 62vw, 92vw" />
          <img src={beeld} alt="" loading="lazy" decoding="async" draggable={false} />
        </picture>
      </div>
    );
  }
  return (
    <div className="tile wk-plate wk-plate--facts">
      {w.highlights.slice(0, 4).map((h) => (
        <div key={h.label.nl} className="wk-fact">
          <span className="t-mono muted">{loc(h.label)}</span>
          <span className="wk-fact-value">{loc(h.value)}</span>
        </div>
      ))}
    </div>
  );
}

/** Client, lede and the three chips of a werkstuk — under its plate on a phone, in the panel on desktop. */
function Facts({ w }: { w: Werkstuk }) {
  const t = useT();
  const loc = useLoc();
  return (
    <>
      <p className="t-body-md muted">{loc(w.lede)}</p>
      <p className="t-mono muted">{w.client && w.client !== w.title ? `${w.client}, ${w.year}` : w.year}</p>
      <p className="flex flex-wrap gap-1.5">
        <span className="chip chip--groep">{t.groep[w.groep]}</span>
        <span className="chip">{t.herkomst[w.herkomst]}</span>
        <span className={`chip ${w.status === 'live' ? 'chip--live' : ''}`}>{t.status[w.status]}</span>
      </p>
    </>
  );
}

/* ------------------------------------------------------------------ */

export function Work() {
  const t = useT();
  const loc = useLoc();
  const reduced = reducedMotion();
  const [morphingId, setMorphingId] = useState<number | null>(initialCaseStudyId);
  const [openId, setOpenId] = useState<number | null>(initialCaseStudyId);

  useEffect(() => {
    const l = getLenis();
    if (openId != null) l?.stop();
    else l?.start();
  }, [openId]);

  const transition = useCallback(
    (cb: () => void) => {
      const supports = typeof document !== 'undefined' && 'startViewTransition' in document;
      if (!supports || reduced) return cb();
      (document as Document & { startViewTransition: (cb: () => void) => { finished: Promise<void> } })
        .startViewTransition(() => flushSync(cb))
        .finished.catch(() => {});
    },
    [reduced]
  );

  const openCaseStudy = useCallback(
    (id: number, push = true) => {
      if (push) {
        const slug = idToSlug.get(id);
        if (slug && window.location.pathname !== `/work/${slug}`) window.history.pushState({ cs: slug }, '', `/work/${slug}`);
      }
      flushSync(() => setMorphingId(id));
      transition(() => setOpenId(id));
    },
    [transition]
  );

  const closeCaseStudy = useCallback(
    (push: unknown = true) => {
      if (push && window.location.pathname !== '/') window.history.pushState({}, '', '/');
      transition(() => setOpenId(null));
      setMorphingId(null);
    },
    [transition]
  );

  const swap = useCallback(
    (id: number) => {
      const slug = idToSlug.get(id);
      if (slug) window.history.replaceState({ cs: slug }, '', `/work/${slug}`);
      transition(() => {
        setMorphingId(id);
        setOpenId(id);
      });
    },
    [transition]
  );

  useEffect(() => {
    const slug = parseWorkPath(window.location.pathname);
    if (slug && !slugToId.has(slug)) window.history.replaceState({}, '', '/');
  }, []);

  useEffect(() => {
    const onPop = () => {
      const slug = parseWorkPath(window.location.pathname);
      const id = slug ? slugToId.get(slug) : undefined;
      if (id != null) openCaseStudy(id, false);
      else closeCaseStudy(false);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [openCaseStudy, closeCaseStudy]);

  useEffect(() => {
    if (openId == null) {
      document.title = t.baseTitle;
      return;
    }
    const w = werkstukken.find((x) => x.id === openId);
    if (w) document.title = `${w.title} · Nils Vogelaar`;
  }, [openId, t.baseTitle]);

  void morphingId;

  // The plate that crosses the middle of the viewport is the one the panel describes.
  const [active, setActive] = useState(0);
  const stack = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const items = Array.from(stack.current?.children ?? []);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(items.indexOf(e.target));
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="work" className="relative" style={{ paddingTop: 'var(--sec-lg)' }}>
      <div className="container grid-12 gap-y-6" style={{ paddingBottom: 'var(--sec-sm)' }}>
        <Reveal as="h2" className="col-span-12 lg:col-span-9 t-display" style={{ maxWidth: 'calc(20 * var(--ch))', textWrap: 'balance' }}>
          {loc(siteContent.work.intro)}
        </Reveal>
      </div>

      <div className="container wk">
        {/* Desktop only, and a second rendering of what each item already says, so it stays out of the accessibility tree. */}
        <div className="wk-panel" aria-hidden="true">
          <div>
            <p className="t-h3">{t.nav.work}</p>
            <p className="wk-names t-h3 muted">
              {werkstukken.map((w, i) => (
                <span key={w.id} className="wk-name" data-pos={i === active ? 'on' : i < active ? 'before' : 'after'}>
                  {w.title}
                </span>
              ))}
            </p>
          </div>
          <div className="wk-details">
            {werkstukken.map((w, i) => (
              <div key={w.id} className="wk-detail" data-on={i === active ? '' : undefined}>
                <Facts w={w} />
                <button type="button" tabIndex={-1} className="hz-link" onClick={() => openCaseStudy(w.id)}>
                  {t.work.view}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="wk-stack" ref={stack}>
          {werkstukken.map((w, i) => (
            <article key={w.id} className="wk-item" data-on={i === active ? '' : undefined}>
              {/* A real link to the shareable /work/:slug page; a plain click opens it in place. */}
              <a
                href={`/work/${w.slug}`}
                aria-label={`${t.work.openAria} ${w.title}`}
                onClick={(e) => {
                  if (!opensInPlace(e)) return;
                  e.preventDefault();
                  openCaseStudy(w.id);
                }}
              >
                <Plate w={w} />
              </a>
              <div className="wk-text lg:sr-only">
                <h3 className="t-h4">{w.title}</h3>
                <Facts w={w} />
              </div>
            </article>
          ))}
        </div>
      </div>

      {openId !== null &&
        (() => {
          const w = werkstukken.find((x) => x.id === openId);
          if (!w) return null;
          const idx = werkstukken.findIndex((x) => x.id === openId);
          const prev = werkstukken[(idx - 1 + werkstukken.length) % werkstukken.length];
          const next = werkstukken[(idx + 1) % werkstukken.length];
          return (
            <CaseStudy
              werkstuk={w}
              index={idx}
              total={werkstukken.length}
              nextTitle={next.title}
              onClose={closeCaseStudy}
              onPrev={() => swap(prev.id)}
              onNext={() => swap(next.id)}
            />
          );
        })()}
    </section>
  );
}
