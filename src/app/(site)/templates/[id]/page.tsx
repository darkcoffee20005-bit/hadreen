import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { siteUrl } from '@/lib/env';
import type { TemplateMeta } from '@/lib/invite/types';
import { PUBLIC_TEMPLATES } from '@/templates';
import { copy } from '@/site/copy';
import { FilmPlayer } from '@/site/FilmPlayer';
import { demoPath, openingFilm, templatePath } from '@/site/media';
import { Breadcrumb, SitePage } from '@/site/SitePage';
import { TemplateCard } from '@/site/TemplateCard';
import { TryNamesForm } from '@/site/TryNames';
import { InstagramButton } from '@/site/ui';

type Props = { params: Promise<{ id: string }> };

const find = (id: string): TemplateMeta | undefined => PUBLIC_TEMPLATES.find((t) => t.id === id);

export function generateStaticParams() {
  return PUBLIC_TEMPLATES.map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = find((await params).id);
  if (!t) return {};
  return {
    title: `تصميم ${t.nameAr}`,
    description: t.taglineAr,
    alternates: { canonical: templatePath(t.id) },
    openGraph: { title: `${t.nameAr} | حاضرين`, description: t.taglineAr, images: [{ url: `/cards/${t.id}.webp`, width: 480, height: 854 }] },
  };
}

export default async function TemplatePage({ params }: Props) {
  const t = find((await params).id);
  if (!t) notFound();
  const film = openingFilm(t);
  const demoUrl = `${siteUrl()}${demoPath(t.id)}`;
  const qr = await QRCode.toString(demoUrl, { type: 'svg', margin: 0, color: { dark: '#072a20', light: '#00000000' } });
  const others = PUBLIC_TEMPLATES.filter((o) => o.id !== t.id).slice(0, 4);

  return (
    <SitePage>
      <section className="bg-ivory px-5 pb-20 pt-28 lg:px-8 lg:pt-32">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Breadcrumb items={[{ href: '/', label: copy.catalogue.home }, { href: '/templates', label: copy.catalogue.crumb }, { label: t.nameAr }]} />
            <Link href="/templates" className="text-sm text-gold-ink underline-offset-4 hover:underline">
              {copy.template.back}
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-[minmax(0,1fr)] items-start gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
            <FilmPlayer src={film.src} poster={film.poster} name={t.nameAr} />

            <div>
              <h1 className="font-display text-[clamp(2.8rem,7vw,4.6rem)] leading-display text-emerald">{t.nameAr}</h1>
              <p className="mt-3 max-w-xl text-lg leading-loose text-ink-soft">{t.taglineAr}</p>

              <dl className="mt-8 space-y-4 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <dt className="w-16 shrink-0 text-ink-soft">{copy.template.suits}</dt>
                  {copy.occasions.map((o) => (
                    <dd key={o} className="rounded-full border border-line bg-paper px-3 py-1 text-ink">
                      {o}
                    </dd>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <dt className="w-16 shrink-0 text-ink-soft">{copy.template.mood}</dt>
                  {t.moods.map((m) => (
                    <dd key={m}>
                      <Link href={`/templates?mood=${m}`} className="block rounded-full border border-gold/50 px-3 py-1 text-gold-ink transition hover:bg-gold/10">
                        {copy.moods[m]}
                      </Link>
                    </dd>
                  ))}
                </div>
              </dl>

              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <InstagramButton label={copy.template.choose} variant="emerald" />
                <Link href={demoPath(t.id)} className="inline-flex items-center justify-center rounded-full border border-emerald/30 px-6 py-3 text-emerald transition hover:border-gold hover:text-gold-ink">
                  {copy.template.demo}
                </Link>
              </div>
              <p className="mt-3 text-sm text-ink-soft">{copy.template.chooseNote}</p>

              <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-[minmax(0,1fr)_auto]">
                <div className="rounded-3xl border border-line bg-paper p-6">
                  <h2 className="font-display text-2xl leading-display text-emerald">{copy.tryNames.title}</h2>
                  <p className="mt-1 text-sm text-ink-soft">{copy.tryNames.lead}</p>
                  <TryNamesForm templateId={t.id} className="mt-4" />
                </div>
                <div className="flex flex-row items-center gap-4 rounded-3xl border border-line bg-paper p-6 md:w-52 md:flex-col md:text-center">
                  <span className="block size-28 shrink-0" aria-hidden="true" dangerouslySetInnerHTML={{ __html: qr }} />
                  <div>
                    <h2 className="font-medium text-ink">{copy.template.phone}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-ink-soft">{copy.template.phoneLead}</p>
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <h2 className="text-sm text-ink-soft">{copy.template.includes}</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {copy.included.items.map((item) => (
                    <li key={item.title} className="rounded-full bg-emerald-soft px-3 py-1 text-sm text-emerald">
                      {item.title}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="more-title" className="border-t border-line bg-paper px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 id="more-title" className="font-display text-4xl leading-display text-emerald">
            {copy.template.more}
          </h2>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-7">
            {others.map((o) => (
              <li key={o.id} data-reveal>
                <TemplateCard template={o} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </SitePage>
  );
}
