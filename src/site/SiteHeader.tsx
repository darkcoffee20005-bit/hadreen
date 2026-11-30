'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { copy } from './copy';
import { InstagramButton } from './ui';

/** Over the emerald hero it starts transparent (`overlay`); elsewhere, and once scrolled, solid. */
export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const solid = !overlay || scrolled || open;
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-500 ${
        solid ? 'bg-emerald-deep/95 shadow-[0_1px_0_rgba(201,169,110,0.18)] backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 lg:px-8">
        <Link href="/" className="font-display text-3xl leading-none text-gold">
          {copy.brand}
        </Link>
        <nav aria-label="الأقسام" className="hidden md:block">
          <ul className="flex gap-8 text-sm text-ivory/80">
            {copy.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition hover:text-gold">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <InstagramButton label={copy.orderShort} variant="outline" className="!px-4 !py-2 text-sm" />
          <button
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label="القائمة"
            onClick={() => setOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-full border border-ivory/20 text-ivory md:hidden"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="site-menu" aria-label="الأقسام" className="border-t border-gold/15 px-5 pb-5 md:hidden">
          <ul className="flex flex-col text-ivory/90">
            {copy.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => setOpen(false)} className="block py-3 text-lg">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
