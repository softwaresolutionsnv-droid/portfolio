import { useCallback, useEffect, useRef, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { Work } from './components/Work';
import { Oplossingen } from './components/Oplossingen';
import { Werkwijze } from './components/Werkwijze';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { LangContext, ui, type Lang } from './lib/i18n';
import { ScrollTrigger, startLenis } from './lib/motion';
import { startStars } from './lib/stars';

/** A stored language we no longer ship, or storage that throws (sandboxed, blocked), falls back to NL. */
function storedLang(): Lang {
  try {
    const l = localStorage.getItem('lang');
    return l === 'en' || l === 'nl' ? l : 'nl';
  } catch {
    return 'nl';
  }
}

export default function App() {
  // Nederlands is de default én de brontaal (ADR-0003).
  const [lang, setLangState] = useState<Lang>(storedLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('lang', lang);
    } catch {
      /* the choice holds for this visit only */
    }
  }, [lang]);

  const setLang = useCallback((l: Lang) => setLangState(l), []);

  useEffect(() => startLenis(), []);

  const sky = useRef<HTMLCanvasElement>(null);
  useEffect(() => (sky.current ? startStars(sky.current) : undefined), []);

  // Trigger positions depend on the final layout: measure again once images and fonts are in.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh);
    return () => window.removeEventListener('load', refresh);
  }, []);

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      <canvas ref={sky} className="sky" aria-hidden="true" />
      <a href="#main" className="skip-link t-mono">
        {ui[lang].skip}
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Oplossingen />
        <Work />
        <Werkwijze />
        <About />
        <Contact />
      </main>
      <Footer />
      <Analytics />
    </LangContext.Provider>
  );
}
