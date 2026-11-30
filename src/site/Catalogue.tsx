'use client';

import { useEffect, useMemo, useState } from 'react';
import { localizeDigits } from '@/lib/date/numerals';
import { MOODS, type Mood } from '@/lib/invite/types';
import { PUBLIC_TEMPLATES } from '@/templates';
import { copy } from './copy';
import { TemplateCard } from './TemplateCard';

type Sort = 'suggested' | 'name';

const ar = (n: number) => localizeDigits(String(n), 'ar');

/** Searchable, filterable grid of every public design. ?mood= preselects a mood. */
export function Catalogue() {
  const [query, setQuery] = useState('');
  const [mood, setMood] = useState<Mood | 'all'>('all');
  const [sort, setSort] = useState<Sort>('suggested');

  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get('mood');
    if (m && (MOODS as readonly string[]).includes(m)) setMood(m as Mood);
  }, []);

  const moods = useMemo(() => MOODS.filter((m) => PUBLIC_TEMPLATES.some((t) => t.moods.includes(m))), []);
  const shown = useMemo(() => {
    const q = query.trim();
    const list = PUBLIC_TEMPLATES.filter(
      (t) =>
        (mood === 'all' || t.moods.includes(mood)) &&
        (!q || t.nameAr.includes(q) || t.taglineAr.includes(q) || t.nameEn.toLowerCase().includes(q.toLowerCase())),
    );
    return sort === 'name' ? [...list].sort((a, b) => a.nameAr.localeCompare(b.nameAr, 'ar')) : list;
  }, [query, mood, sort]);

  const pick = (m: Mood | 'all') => {
    setMood(m);
    const url = new URL(window.location.href);
    if (m === 'all') url.searchParams.delete('mood');
    else url.searchParams.set('mood', m);
    window.history.replaceState(null, '', url);
  };
  const filtered = query !== '' || mood !== 'all' || sort !== 'suggested';

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block w-full lg:max-w-sm">
          <span className="sr-only">{copy.catalogue.search}</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-ink-soft" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4 4" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.catalogue.search}
            className="w-full rounded-full border border-line bg-paper py-3 pe-5 ps-11 text-ink outline-none transition placeholder:text-ink-soft/60 focus:border-gold"
          />
        </label>
        <div className="flex items-center gap-3 text-sm">
          <label htmlFor="catalogue-sort" className="text-ink-soft">
            {copy.catalogue.sort}
          </label>
          <select
            id="catalogue-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="rounded-full border border-line bg-paper px-4 py-2 text-ink outline-none focus:border-gold"
          >
            <option value="suggested">{copy.catalogue.sortSuggested}</option>
            <option value="name">{copy.catalogue.sortName}</option>
          </select>
          {filtered && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSort('suggested');
                pick('all');
              }}
              className="text-gold-ink underline-offset-4 hover:underline"
            >
              {copy.catalogue.reset}
            </button>
          )}
        </div>
      </div>

      <div role="group" aria-label={copy.catalogue.moodsLabel} className="mt-6 flex flex-wrap gap-2">
        {(['all', ...moods] as const).map((m) => {
          const n = m === 'all' ? PUBLIC_TEMPLATES.length : PUBLIC_TEMPLATES.filter((t) => t.moods.includes(m)).length;
          return (
            <button
              key={m}
              type="button"
              aria-pressed={mood === m}
              onClick={() => pick(m)}
              className={`rounded-full border px-4 py-2 text-sm transition ${
                mood === m ? 'border-emerald bg-emerald text-ivory' : 'border-line bg-paper text-ink hover:border-gold'
              }`}
            >
              {m === 'all' ? copy.catalogue.all : copy.moods[m]} <span className="opacity-60">{ar(n)}</span>
            </button>
          );
        })}
      </div>

      <p className="mt-6 text-sm text-ink-soft" aria-live="polite">
        {copy.catalogue.count(ar(shown.length), ar(PUBLIC_TEMPLATES.length))}
      </p>

      {shown.length ? (
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
          {shown.map((t, i) => (
            <li key={t.id}>
              <TemplateCard template={t} priority={i < 4} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-16 text-center text-ink-soft">{copy.catalogue.empty}</p>
      )}
    </div>
  );
}
