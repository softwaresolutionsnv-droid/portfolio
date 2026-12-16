import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { gsap, reducedMotion } from '../lib/motion';

/**
 * Reveal — a headline or lede settles into focus when it enters the
 * viewport: out of a short blur, up 14px, the same move as the hero's
 * load sequence. Lines of a headline follow each other. Used for
 * headlines and ledes only, never for UI copy.
 */
type RevealProps = {
  as?: keyof HTMLElementTagNameMap;
  children?: string;
  lines?: string[];
  className?: string;
  style?: CSSProperties;
  delay?: number;
  id?: string;
};

export function Reveal({ as = 'p', children, lines, className, style, delay = 0, id }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  // Layout effect: the text is hidden before the first paint, so it never flashes visible → hidden → visible.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const parts = lines ? Array.from(el.children) : [el];
    // fromTo with explicit end values: StrictMode runs this twice, and a bare from() would read the hidden state as its target.
    const tween = gsap.fromTo(
      parts,
      { opacity: 0, y: 14, filter: 'blur(8px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.95,
        ease: 'power3.out',
        stagger: 0.09,
        delay,
        clearProps: 'filter,transform',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [children, lines, delay]);

  const Tag = as as 'div'; // ponytail: narrowed for TS; the real tag is `as`
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={className} style={style} id={id}>
      {lines
        ? lines.map((line, i) => (
            <span key={i} style={{ display: 'block' }}>
              {line}
            </span>
          ))
        : children}
    </Tag>
  );
}
