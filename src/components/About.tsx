import { Reveal } from './Reveal';
import { siteContent } from '../lib/content';
import { availabilityCopy } from '../lib/availability';
import { useLang, useLoc, useT } from '../lib/i18n';

/** About — who you get: the story left, the facts in a raised panel right. */
export function About() {
  const t = useT();
  const loc = useLoc();
  const { lang } = useLang();
  const status = availabilityCopy(siteContent.availability, lang);
  const details = [
    ...siteContent.about.details.map((d) => ({ label: loc(d.label), value: loc(d.value) })),
    { label: t.about.statusLabel, value: status.about },
  ];

  return (
    <section id="about" style={{ paddingTop: 'var(--sec-lg)', paddingBottom: 'var(--sec-lg)' }}>
      <div className="container">
        <h2 className="sr-only">{t.nav.about}</h2>
      </div>
      <div className="container grid-12 gap-y-12 items-end">
        <div className="col-span-12 lg:col-span-6">
          <Reveal as="p" className="t-h3" style={{ maxWidth: 'calc(26 * var(--ch))', textWrap: 'balance' }}>
            {loc(siteContent.about.intro)}
          </Reveal>
          <Reveal as="p" className="t-body-md muted mt-8" delay={0.15} style={{ maxWidth: 'calc(52 * var(--ch))' }}>
            {loc(siteContent.about.body)}
          </Reveal>
          <a href={siteContent.contact.socials[0].href} target="_blank" rel="noopener noreferrer" className="btn mt-10">
            {t.about.linkedin}
          </a>
        </div>
        <dl className="surface col-span-12 lg:col-span-5 lg:col-start-8 px-6 py-2 sm:px-8 sm:py-4">
          {details.map((d, i) => (
            <div key={d.label} className="grid grid-cols-[8rem_1fr] gap-4 py-4" style={{ borderTop: i === 0 ? 'none' : '1px solid var(--hair)' }}>
              <dt className="t-mono muted pt-0.5">{d.label}</dt>
              <dd className="t-body">{d.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
