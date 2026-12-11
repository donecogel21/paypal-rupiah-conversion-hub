import { useEffect, type ReactNode } from 'react';
import { BadgeDollarSign, Sparkles, Zap } from 'lucide-react';

/** Adds `is-visible` to every `.reveal` element when it scrolls into view. Skipped for reduced motion. */
export function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    document.documentElement.classList.add('reveal-ready');
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    }, { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/** A strip of text that scrolls sideways; pauses on hover and stops for reduced motion. */
export function Ticker({ items, label }: { items: string[]; label: string }) {
  const icons = [Zap, BadgeDollarSign, Sparkles];
  return (
    <div className="cv-ticker" aria-label={label}>
      <div className="cv-ticker-track">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1 ? true : undefined}>
            {items.map((t, i) => { const Icon = icons[i % 3] ?? Zap; return <li key={t}><Icon size={14} />{t}</li>; })}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function FloatingCoins({ children }: { children?: ReactNode }) {
  return (
    <div className="cv-coins" aria-hidden="true">
      {['$', 'Rp', '$', 'Rp', '$', 'Rp'].map((c, i) => <span key={i} style={{ ['--i' as string]: i }}>{c}</span>)}
      {children}
    </div>
  );
}
