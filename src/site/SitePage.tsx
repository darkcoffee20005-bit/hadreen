import { FinalCta, SiteFooter } from './Footer';
import { Reveal } from './Reveal';
import { SiteHeader } from './SiteHeader';

/** The marketing site's frame: header, the page, the closing call to action and the footer. */
export function SitePage({ children, overlayHeader = false, finalCta = true }: { children: React.ReactNode; overlayHeader?: boolean; finalCta?: boolean }) {
  return (
    <div className="font-site">
      <Reveal />
      <SiteHeader overlay={overlayHeader} />
      <main>{children}</main>
      {finalCta && <FinalCta />}
      <SiteFooter />
    </div>
  );
}

/** الرئيسية ‹ … : the trail at the top of inner pages. */
export function Breadcrumb({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="مسار الصفحة" className="text-sm text-ink-soft">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">‹</span>}
            {item.href ? (
              <a href={item.href} className="transition hover:text-gold-ink">
                {item.label}
              </a>
            ) : (
              <span aria-current="page" className="text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
