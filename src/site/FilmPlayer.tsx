'use client';

import { useState } from 'react';
import { copy } from './copy';

/** A design's whole opening, large: the poster until the visitor asks to watch, then the film with controls. */
export function FilmPlayer({ src, poster, name }: { src: string; poster: string; name: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative mx-auto aspect-[9/16] w-full max-w-[24rem] overflow-hidden rounded-[2.4rem] border border-gold/25 bg-emerald-deep shadow-[0_50px_100px_-40px_rgba(7,42,32,0.7)]">
      {playing ? (
        <video src={src} poster={poster} controls autoPlay playsInline className="absolute inset-0 size-full object-cover" aria-label={`${copy.template.watch}: ${name}`} />
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster} alt={name} fetchPriority="high" decoding="async" className="absolute inset-0 size-full object-cover" />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-emerald-deep/70 via-transparent to-transparent" />
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="absolute inset-x-6 bottom-6 flex items-center justify-center gap-3 rounded-full bg-ivory/95 px-5 py-3.5 font-medium text-emerald-deep shadow-lg transition hover:bg-white"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="currentColor">
              <path d="M8 5.5v13l10.5-6.5z" />
            </svg>
            {copy.template.watch}
          </button>
        </>
      )}
    </div>
  );
}
