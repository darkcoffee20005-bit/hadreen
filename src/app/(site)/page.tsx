import type { Metadata } from 'next';
import { PUBLIC_TEMPLATES } from '@/templates';
import { copy } from '@/site/copy';
import { Faq } from '@/site/Faq';
import { Featured, MoodNav } from '@/site/Featured';
import { Hero } from '@/site/Hero';
import { Included } from '@/site/Included';
import { Price } from '@/site/Price';
import { SitePage } from '@/site/SitePage';

export const metadata: Metadata = {
  title: { absolute: 'حاضرين | دعوات زفاف رقمية بافتتاحية سينمائية' },
  description: copy.hero.lead,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'ar_IQ', title: 'حاضرين | دعوات زفاف رقمية', description: copy.hero.lead },
};

export default function HomePage() {
  // The hero plays a design with a cinematic opening when there is one.
  const featured = PUBLIC_TEMPLATES.find((t) => t.cinematic) ?? PUBLIC_TEMPLATES[0]!;
  return (
    <SitePage overlayHeader>
      <Hero featured={featured} />
      <MoodNav templates={PUBLIC_TEMPLATES} />
      <Featured templates={PUBLIC_TEMPLATES} />
      <Included />
      <Price />
      <Faq />
    </SitePage>
  );
}
