import { Reveal } from './Reveal';
import { openWerkstuk, opensInPlace, siteContent } from '../lib/content';
import { useLoc, useT } from '../lib/i18n';

const titel = new Map(siteContent.werkstukken.map((w) => [w.slug, w.title]));

/**
 * Oplossingen — the visitor's own sentence, what Nils puts against it, and
 * a proof tile that opens the werkstuk in place (CONTEXT.md: oplossing).
 */
export function Oplossingen() {
  const t = useT();
  const loc = useLoc();

  return (
    <section id="oplossingen" style={{ paddingTop: 'var(--sec-lg)', paddingBottom: 'var(--sec-lg)' }}>
      <div className="container grid-12 gap-y-8 items-end" style={{ paddingBottom: 'var(--sec-sm)' }}>
        <Reveal as="h2" lines={t.oplossingen.title} className="col-span-12 lg:col-span-6 t-display" />
        <Reveal as="p" className="col-span-12 lg:col-span-5 lg:col-start-8 t-h4 muted" style={{ maxWidth: 'calc(32 * var(--ch))' }}>
          {loc(siteContent.oplossingen.intro)}
        </Reveal>
      </div>

      <ol>
        {siteContent.oplossingen.items.map(({ probleem, aanpak, bewijs, systemen }) => (
          <li key={probleem.nl} className="row">
            <div className="container grid-12 gap-y-6 items-start pt-6 pb-8 lg:pt-8 lg:pb-12">
              {/* The visitor's own week, addressed to them — not a quote: there are no testimonials (product-marketing). */}
              <h3 className="col-span-12 lg:col-span-5 t-h3" style={{ maxWidth: 'calc(18 * var(--ch))', textWrap: 'balance' }}>
                {loc(probleem)}
              </h3>
              <p className="col-span-12 md:col-span-7 lg:col-span-4 t-body-md muted lg:pt-1" style={{ maxWidth: 'calc(42 * var(--ch))' }}>
                {loc(aanpak)}
              </p>
              {bewijs && (
                <a
                  href={`/work/${bewijs.slug}`}
                  onClick={(e) => {
                    if (!opensInPlace(e)) return;
                    e.preventDefault();
                    openWerkstuk(bewijs.slug);
                  }}
                  className="proof col-span-12 md:col-span-5 lg:col-span-3"
                >
                  <span className="t-mono muted block">{t.oplossingen.bewijs}</span>
                  <span className="t-h6 proof-title mt-5">{titel.get(bewijs.slug)}</span>
                  <span className="t-body-sm muted block mt-2">{loc(bewijs.feit)}</span>
                </a>
              )}
              {!bewijs && systemen && (
                <div className="proof col-span-12 md:col-span-5 lg:col-span-3">
                  <span className="t-mono muted block">{t.oplossingen.systemen}</span>
                  <ul className="t-body-sm mt-5 space-y-1">
                    {systemen.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
