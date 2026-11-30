'use client';

import { useEffect } from 'react';

/**
 * Sections marked data-reveal rise into place as they come into view (CSS transitions, one
 * IntersectionObserver). Content is visible without JavaScript: the hidden starting state only
 * applies once this has run and set html.reveal. Reduced motion: nothing moves.
 */
export function Reveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
    // Whatever is already on screen shows at once; the rest waits for its turn.
    const vh = window.innerHeight;
    els.forEach((el) => {
      if (el.getBoundingClientRect().top < vh) el.classList.add('is-in');
      else io.observe(el);
    });
    root.classList.add('reveal');
    return () => io.disconnect();
  }, []);
  return null;
}
