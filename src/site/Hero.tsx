import Link from 'next/link';
import type { TemplateMeta } from '@/lib/invite/types';
import { copy } from './copy';
import { LoopVideo } from './LoopVideo';
import { CARD, cardCover, cardLoop, demoPath, templatePath } from './media';
import { TryNamesForm } from './TryNames';
import { InstagramButton } from './ui';

/** Emerald stage: the promise, the way to order, and one design's opening playing in a phone. */
export function Hero({ featured }: { featured: TemplateMeta }) {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden bg-emerald-deep text-ivory">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(70%_60%_at_20%_30%,rgba(201,169,110,0.16),transparent_70%),radial-gradient(60%_50%_at_90%_100%,rgba(11,61,46,0.9),transparent)]" />
      <div aria-hidden="true" className="site-girih absolute inset-0 opacity-[0.05]" />
      <div className="relative mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-14 px-5 pb-20 pt-28 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-20 lg:px-8 lg:pb-28 lg:pt-36">
        <div className="text-center lg:text-start">
          <ul className="flex flex-wrap justify-center gap-2 lg:justify-start" aria-label="الدعوة">
            {copy.hero.eyebrow.map((e) => (
              <li key={e} className="rounded-full border border-gold/30 px-3 py-1 text-xs text-gold/90">
                {e}
              </li>
            ))}
          </ul>
          <h1 id="hero-title" className="mt-6 font-display text-[clamp(3rem,9vw,5.6rem)] leading-display text-ivory">
            {copy.hero.title}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-loose text-ivory/75 lg:mx-0">{copy.hero.lead}</p>
          <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              href="/templates"
              className="inline-flex items-center justify-center rounded-full bg-gold px-7 py-3 font-medium text-emerald-deep shadow-[0_10px_30px_-10px_rgba(201,169,110,0.8)] transition hover:bg-[#d6b97f]"
            >
              {copy.hero.browse}
            </Link>
            <InstagramButton variant="outline" />
          </div>
          <div className="mx-auto mt-12 max-w-xl rounded-3xl border border-ivory/10 bg-white/[0.03] p-5 text-start lg:mx-0">
            <p className="font-display text-2xl leading-display text-gold">{copy.tryNames.title}</p>
            <p className="mt-1 text-sm text-ivory/60">{copy.tryNames.lead}</p>
            <TryNamesForm templateId={featured.id} tone="dark" className="mt-4" />
          </div>
        </div>

        <figure className="mx-auto w-full max-w-[22rem]">
          <div className="relative rounded-[2.8rem] border border-gold/25 bg-black/40 p-2.5 shadow-[0_50px_100px_-40px_rgba(0,0,0,0.8)]">
            <LoopVideo
              src={cardLoop(featured.id)}
              cover={cardCover(featured.id)}
              width={CARD.width}
              height={CARD.height}
              priority
              alt={featured.nameAr}
              className="aspect-[9/16] w-full rounded-[2.3rem]"
            />
          </div>
          <figcaption className="mt-5 text-center">
            <span className="block text-xs text-gold/80">{copy.hero.featured}</span>
            <span className="mt-1 block font-display text-3xl leading-display">{featured.nameAr}</span>
            <span className="mt-4 flex justify-center gap-2">
              <Link href={templatePath(featured.id)} className="rounded-full border border-ivory/20 px-4 py-2 text-sm text-ivory/85 transition hover:border-gold hover:text-gold">
                {copy.hero.watch}
              </Link>
              <Link href={demoPath(featured.id)} className="rounded-full border border-ivory/20 px-4 py-2 text-sm text-ivory/85 transition hover:border-gold hover:text-gold">
                {copy.hero.open}
              </Link>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
