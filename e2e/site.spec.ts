import { expect, test } from '@playwright/test';
import { PUBLIC_TEMPLATES } from '../src/templates';

test.describe('marketing site', () => {
  test('home: hero, designs row, price and FAQ; no live 3D', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('دعوة تليق بفرحتكم');
    await expect(page.locator('canvas')).toHaveCount(0);

    const designs = page.locator('#designs');
    await expect(designs.locator('[data-template-card]')).toHaveCount(PUBLIC_TEMPLATES.length);
    await expect(designs.getByRole('link', { name: /تصفّحوا كل التصاميم/ })).toHaveAttribute('href', '/templates');
    // Venue-exclusive designs are offered through their venue, never on the public site.
    await expect(page.locator('[data-template-card="white-house-hall"]')).toHaveCount(0);

    await expect(page.locator('#price')).toContainText('٤٩ ألف دينار');
    const faq = page.locator('#faq');
    await faq.getByText('شكد السعر؟').click();
    await expect(faq.getByText('باقة وحدة تشمل كل المميزات')).toBeVisible();
  });

  test('home: «جرّبوا بأسمائكم» opens the featured demo with the names', async ({ page }) => {
    await page.goto('/');
    const form = page.locator('#top form');
    await form.getByPlaceholder('اسم العريس').fill('يوسف');
    await form.getByPlaceholder('اسم العروس').fill('مريم');
    await form.getByRole('button', { name: 'شوفوا الدعوة بأسمائكم' }).click();
    await expect(page).toHaveURL(/\/i\/demo-sacred-garden\?groom=/);
    await expect(page.locator('.invite-gate h1')).toContainText('يوسف');
  });

  test('catalogue: moods with counts, search, ?mood= and reset', async ({ page }) => {
    await page.goto('/templates');
    const cards = page.locator('[data-template-card]');
    await expect(cards).toHaveCount(PUBLIC_TEMPLATES.length);

    const dark = PUBLIC_TEMPLATES.filter((t) => t.moods.includes('dark')).length;
    await page.getByRole('button', { name: /^داكن فخم/ }).click();
    await expect(cards).toHaveCount(dark);
    await expect(page).toHaveURL(/mood=dark/);

    await page.getByRole('button', { name: 'إعادة ضبط التصفية' }).click();
    await expect(cards).toHaveCount(PUBLIC_TEMPLATES.length);
    await page.getByPlaceholder('ابحثوا بالتصاميم').fill('حب بلا');
    await expect(cards).toHaveCount(1);
    await expect(page.locator('[data-template-card="destination-love"]')).toBeVisible();

    await page.goto('/templates?mood=garden');
    await expect(cards).toHaveCount(PUBLIC_TEMPLATES.filter((t) => t.moods.includes('garden')).length);
  });

  test('design page: film, demo, Instagram, QR; exclusive designs are 404', async ({ page }) => {
    await page.goto('/templates/sacred-garden');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('الحديقة المقدّسة');
    await expect(page.getByRole('link', { name: 'افتحوا الدعوة التجريبية' })).toHaveAttribute('href', '/i/demo-sacred-garden');
    await expect(page.getByRole('link', { name: 'اختاروا هذا التصميم' })).toHaveAttribute('href', 'https://www.instagram.com/7adre.n/');
    await expect(page.locator('svg path').first()).toBeAttached(); // the QR code
    await page.getByRole('button', { name: 'شوفوا افتتاحية التصميم' }).click();
    await expect(page.locator('video[controls]')).toBeVisible();

    const res = await page.goto('/templates/white-house-hall');
    expect(res?.status()).toBe(404);
  });

  test('orders go to Instagram only: no phone or WhatsApp anywhere', async ({ page }) => {
    for (const path of ['/', '/templates', '/templates/royal-gold']) {
      await page.goto(path);
      const html = await page.content();
      expect(html).not.toMatch(/tel:|wa\.me|whatsapp|واتساب/i);
      const hrefs = await page.locator('a[target="_blank"]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
      expect(hrefs.length).toBeGreaterThan(1);
      for (const href of hrefs) expect(href).toBe('https://www.instagram.com/7adre.n/');
    }
  });

  test('robots and sitemap', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Disallow: /admin');
    expect(robots).toContain('Disallow: /d/');
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain('/i/demo-royal-gold');
    expect(sitemap).toContain('/templates/royal-gold');
    expect(sitemap).not.toContain('white-house-hall');
    expect(sitemap).not.toContain('/d/');
  });
});
