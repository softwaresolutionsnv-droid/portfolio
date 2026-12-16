import { useLang, useT } from '../lib/i18n';

/**
 * NL/EN — two pressed-state buttons whose names start with what they show
 * (2.5.3), so "klik EN" works by voice. The knob between them is a pointer
 * convenience only; keyboard and screen readers use the two buttons.
 */
export function LangSwitch() {
  const { lang, setLang } = useLang();
  const t = useT();
  const option = (l: 'nl' | 'en', name: string) => (
    <button
      type="button"
      onClick={() => setLang(l)}
      aria-pressed={lang === l}
      aria-label={name}
      lang={l}
      className="py-1 px-1.5"
      style={{ opacity: lang === l ? 1 : 0.72 }}
    >
      {l.toUpperCase()}
    </button>
  );
  return (
    <span role="group" aria-label={t.nav.lang} className="t-mono inline-flex items-center gap-0.5 -mx-1.5">
      {option('nl', t.nav.langNl)}
      <span
        aria-hidden="true"
        onClick={() => setLang(lang === 'nl' ? 'en' : 'nl')}
        style={{
          position: 'relative',
          width: 22,
          height: 10,
          borderRadius: 5,
          background: 'var(--ink-20)',
          display: 'inline-block',
          cursor: 'pointer',
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: 2,
            left: lang === 'nl' ? 2 : 14,
            width: 6,
            height: 6,
            borderRadius: 3,
            background: 'var(--ink)',
            transition: 'left 300ms var(--ease-out)',
          }}
        />
      </span>
      {option('en', t.nav.langEn)}
    </span>
  );
}
