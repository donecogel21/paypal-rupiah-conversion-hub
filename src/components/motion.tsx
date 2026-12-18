import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BadgeDollarSign, Landmark, Pause, Play, ShoppingBag, Sparkles, Zap } from 'lucide-react';

/** Decorative service illustration, not the site's own brand or a payment control. */
export function PayPalMotion({ paused, onToggle, english }: { paused: boolean; onToggle: () => void; english: boolean }) {
  const label = english ? (paused ? 'Resume animation' : 'Pause animation') : (paused ? 'Lanjutkan animasi' : 'Jeda animasi');
  return (
    <div className="tp-paypal-scene">
      <div className="tp-paypal-art" aria-hidden="true" data-testid="paypal-animation">
        <span className="tp-paypal-orbit tp-paypal-orbit-outer" />
        <span className="tp-paypal-orbit tp-paypal-orbit-inner" />
        <span className="tp-paypal-trail tp-paypal-trail-left" />
        <span className="tp-paypal-trail tp-paypal-trail-right" />
        <span className="tp-paypal-currency tp-paypal-rupiah">Rp</span>
        <span className="tp-paypal-currency tp-paypal-dollar">$</span>
        <span className="tp-paypal-logo">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width={68} height={68} fill="none" aria-hidden="true">
            <rect x="7" y="7" width="50" height="50" rx="15" fill="#0A4DA2" stroke="#38BDF8" strokeWidth="2" />
            <path d="M19 16 H45 M40.5 12.5 L45 16 L40.5 19.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="32" cy="32" r="9.5" fill="#1668C4" stroke="#FFFFFF" strokeWidth="2" />
            <text x="32" y="36.3" textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, -apple-system, sans-serif" fontSize="12.5" fontWeight="800">$</text>
            <path d="M45 48 H19 M23.5 44.5 L19 48 L23.5 51.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="tp-paypal-spark tp-paypal-spark-one" />
        <span className="tp-paypal-spark tp-paypal-spark-two" />
        <span className="tp-paypal-mini tp-paypal-mini-bank"><Landmark size={17} /><span>Bank & e-wallet</span></span>
        <span className="tp-paypal-mini tp-paypal-mini-shop"><ShoppingBag size={17} /><span>{english ? 'Online shopping' : 'Belanja online'}</span></span>
      </div>
      <div className="tp-paypal-caption">
        <span>PayPal <span aria-hidden="true">·</span> USD & Rupiah</span>
        <button type="button" className="tp-motion-toggle" aria-label={label} aria-pressed={paused} onClick={onToggle}>
          {paused ? <Play size={12} /> : <Pause size={12} />}{label}
        </button>
      </div>
    </div>
  );
}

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

/** Counts smoothly to a new number. Decorative: pair it with the final value for screen readers. */
export function useCountUp(target: number, duration = 450) {
  const [value, setValue] = useState(target);
  const shown = useRef(target);
  useEffect(() => {
    const from = shown.current;
    if (from === target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shown.current = target;
      setValue(target);
      return;
    }
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      shown.current = from + (target - from) * (1 - (1 - t) ** 3);
      setValue(shown.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}
