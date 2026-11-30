import Link from 'next/link';
import { localizeDigits } from '@/lib/date/numerals';
import { MOODS, type TemplateMeta } from '@/lib/invite/types';
import { copy } from './copy';
import { TemplateCard } from './TemplateCard';
import { SectionTitle } from './ui';

/** The mood chips: each opens the catalogue filtered to it. Only moods some design has. */
export function MoodNav({ templates }: { templates: readonly TemplateMeta[] }) {
  const moods = MOODS.filter((m) => templates.some((t) => t.moods.includes(m)));
  return (
    <nav aria-label={copy.catalogue.moodsLabel} className="border-b border-line bg-paper">
      <ul className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-5 py-4 [scrollbar-width:none] lg:justify-center lg:px-8">
        {moods.map((m) => (
          <li key={m} className="shrink-0">
            <Link href={`/templates?mood=${m}`} className="block rounded-full border border-line px-4 py-2 text-sm text-ink transition hover:border-gold hover:text-gold-ink">
              {copy.moods[m]}
            </Link>
          </li>
        ))}
        <li className="shrink-0">
          <Link href="/templates" className="block rounded-full bg-emerald px-4 py-2 text-sm text-ivory transition hover:bg-emerald-deep">
            {copy.featured.all(localizeDigits(String(templates.length), 'ar'))}
          </Link>
        </li>
      </ul>
    </nav>
  );
}

/** Every public design as a tall card: a swipeable row on phones, a grid from tablets up. */
export function Featured({ templates }: { templates: readonly TemplateMeta[] }) {
  return (
    <section id="designs" aria-labelledby="designs-title" className="bg-ivory py-24">
      <div className="px-5">
        <SectionTitle id="designs-title" title={copy.featured.title} lead={copy.featured.lead} />
      </div>
      <ul className="mx-auto mt-14 flex max-w-7xl snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:grid sm:snap-none sm:grid-cols-2 sm:overflow-visible md:grid-cols-3 lg:grid-cols-4 lg:gap-7 lg:px-8">
        {templates.map((t, i) => (
          <li key={t.id} data-reveal className="w-[72vw] max-w-[20rem] shrink-0 snap-center sm:w-auto sm:max-w-none">
            <TemplateCard template={t} priority={i < 2} />
          </li>
        ))}
      </ul>
      <p className="mt-12 text-center">
        <Link href="/templates" className="inline-flex rounded-full border border-emerald/30 px-6 py-3 text-emerald transition hover:border-gold hover:text-gold-ink">
          {copy.featured.all(localizeDigits(String(templates.length), 'ar'))}
        </Link>
      </p>
    </section>
  );
}
