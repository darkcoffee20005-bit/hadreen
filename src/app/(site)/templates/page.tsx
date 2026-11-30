import type { Metadata } from 'next';
import { Catalogue } from '@/site/Catalogue';
import { copy } from '@/site/copy';
import { Breadcrumb, SitePage } from '@/site/SitePage';

export const metadata: Metadata = {
  title: 'كل التصاميم',
  description: copy.catalogue.lead,
  alternates: { canonical: '/templates' },
};

export default function TemplatesPage() {
  return (
    <SitePage>
      <section className="bg-ivory px-5 pb-24 pt-28 lg:px-8 lg:pt-32">
        <div className="mx-auto max-w-7xl">
          <Breadcrumb items={[{ href: '/', label: copy.catalogue.home }, { label: copy.catalogue.crumb }]} />
          <h1 className="mt-6 font-display text-[clamp(2.6rem,7vw,4.4rem)] leading-display text-emerald">{copy.catalogue.title}</h1>
          <p className="mt-3 max-w-2xl text-lg leading-loose text-ink-soft">{copy.catalogue.lead}</p>
          <div className="mt-10">
            <Catalogue />
          </div>
        </div>
      </section>
    </SitePage>
  );
}
