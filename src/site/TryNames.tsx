'use client';

import { useId, useRef, useState } from 'react';
import { copy } from './copy';
import { demoPath } from './media';

/** «جرّبوا بأسمائكم»: opens the design's demo invitation with these names, for that view only. */
export function TryNamesForm({ templateId, tone = 'light', className = '' }: { templateId: string; tone?: 'light' | 'dark'; className?: string }) {
  const id = useId();
  const [groom, setGroom] = useState('');
  const [bride, setBride] = useState('');
  const field =
    tone === 'dark'
      ? 'border-ivory/25 bg-white/5 text-ivory placeholder:text-ivory/45 focus:border-gold'
      : 'border-line bg-paper text-ink placeholder:text-ink-soft/50 focus:border-gold';
  return (
    <form
      className={`grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        const q = new URLSearchParams({ groom: groom.trim(), bride: bride.trim() });
        window.location.href = `${demoPath(templateId)}?${q}`;
      }}
    >
      <label htmlFor={`${id}-groom`} className="sr-only">
        {copy.tryNames.groom}
      </label>
      <input
        id={`${id}-groom`}
        required
        maxLength={24}
        autoComplete="off"
        placeholder={copy.tryNames.groom}
        value={groom}
        onChange={(e) => setGroom(e.target.value)}
        className={`rounded-full border px-5 py-3 outline-none transition ${field}`}
      />
      <label htmlFor={`${id}-bride`} className="sr-only">
        {copy.tryNames.bride}
      </label>
      <input
        id={`${id}-bride`}
        required
        maxLength={24}
        autoComplete="off"
        placeholder={copy.tryNames.bride}
        value={bride}
        onChange={(e) => setBride(e.target.value)}
        className={`rounded-full border px-5 py-3 outline-none transition ${field}`}
      />
      <button type="submit" className="rounded-full bg-gold px-6 py-3 font-medium text-emerald-deep transition hover:bg-[#d6b97f] sm:col-span-2">
        {copy.tryNames.submit}
      </button>
    </form>
  );
}

/** The card button: a small dialog with the names form. */
export function TryNamesButton({ templateId, name, className = '' }: { templateId: string; name: string; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className={className}>
        {copy.tryNames.button}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-[min(92vw,28rem)] rounded-3xl border border-gold/30 bg-emerald-deep p-0 text-ivory backdrop:bg-black/60 backdrop:backdrop-blur-sm"
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      >
        <div className="p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id={titleId} className="font-display text-3xl leading-display text-gold">
                {copy.tryNames.title}
              </h2>
              <p className="mt-1 text-sm text-ivory/70">{name}</p>
            </div>
            <button
              type="button"
              aria-label={copy.tryNames.close}
              onClick={() => dialog.current?.close()}
              className="grid size-9 shrink-0 place-items-center rounded-full border border-ivory/20 text-ivory/80 transition hover:border-gold hover:text-gold"
            >
              ×
            </button>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-ivory/75">{copy.tryNames.lead}</p>
          <TryNamesForm templateId={templateId} tone="dark" className="mt-5" />
        </div>
      </dialog>
    </>
  );
}
