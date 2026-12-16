import { useLang, useT } from '../lib/i18n';

/**
 * NL / EN — two pressed-state buttons whose names start with what they show
 * (2.5.3), so "klik EN" works by voice. The current language is full ink, the
 * other one is dimmed; the stroke between them is decoration.
 */
export function LangSwitch() {
  const { lang, setLang } = useLang();
  const t = useT();
  const option = (l: 'nl' | 'en', name: string) => (
    <button type="button" onClick={() => setLang(l)} aria-pressed={lang === l} aria-label={name} lang={l}>
      {l.toUpperCase()}
    </button>
  );
  return (
    <span role="group" aria-label={t.nav.lang} className="hz-lang t-mono">
      {option('nl', t.nav.langNl)}
      <span aria-hidden="true">/</span>
      {option('en', t.nav.langEn)}
    </span>
  );
}
