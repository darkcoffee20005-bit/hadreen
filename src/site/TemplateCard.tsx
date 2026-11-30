import Link from 'next/link';
import type { TemplateMeta } from '@/lib/invite/types';
import { copy } from './copy';
import { LoopVideo } from './LoopVideo';
import { CARD, cardCover, cardLoop, templatePath } from './media';
import { TryNamesButton } from './TryNames';

/** A tall 9:16 design card: cover with a live loop, what every invitation carries, name and actions. */
export function TemplateCard({ template, priority = false }: { template: TemplateMeta; priority?: boolean }) {
  return (
    <article className="group relative flex flex-col" data-template-card={template.id}>
      <Link
        href={templatePath(template.id)}
        aria-label={`${template.nameAr}: ${copy.catalogue.details}`}
        className="relative block overflow-hidden rounded-[1.75rem] bg-emerald-deep shadow-[0_30px_60px_-30px_rgba(7,42,32,0.55)] ring-1 ring-black/5 transition duration-500 group-hover:-translate-y-1 group-hover:shadow-[0_40px_70px_-30px_rgba(7,42,32,0.7)]"
      >
        <LoopVideo
          src={cardLoop(template.id)}
          cover={cardCover(template.id)}
          width={CARD.width}
          height={CARD.height}
          priority={priority}
          className="aspect-[9/16] w-full"
        />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-emerald-deep/90 via-emerald-deep/35 to-transparent" />
        <span aria-hidden="true" className="absolute inset-x-3 bottom-4 truncate text-center text-[0.68rem] tracking-wide text-ivory/80">
          {copy.cardFeatures.join(' · ')}
        </span>
      </Link>
      <div className="mt-4 flex flex-col gap-2 px-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-2xl leading-display text-ink">{template.nameAr}</h3>
          <p className="mt-0.5 text-xs text-ink-soft">{template.moods.map((m) => copy.moods[m]).join(' · ')}</p>
        </div>
        <TryNamesButton
          templateId={template.id}
          name={template.nameAr}
          className="self-start rounded-full border border-gold/60 px-3.5 py-1.5 text-xs font-medium text-gold-ink transition hover:bg-gold hover:text-emerald-deep sm:shrink-0"
        />
      </div>
    </article>
  );
}
