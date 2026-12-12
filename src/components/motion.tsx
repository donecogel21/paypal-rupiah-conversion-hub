import { useEffect, type ReactNode } from 'react';
import { BadgeDollarSign, Landmark, Pause, Play, ShoppingBag, Sparkles, Zap } from 'lucide-react';
import paypalLogo from '@/assets/paypal-logo.asset.json';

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
          <img src={paypalLogo.url} alt="" width={259} height={259} fetchPriority="high" />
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
