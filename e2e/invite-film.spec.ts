import { expect, test } from '@playwright/test';

// The cinematic path: a pre-rendered opening film, no WebGL (sacred-garden has one).
test.setTimeout(90_000);

test('film path: poster gate, the film plays on tap and hands off to the content over its last frame', async ({ page }) => {
  await page.goto('/i/demo-sacred-garden');
  const shell = page.locator('[data-path]');
  await expect(shell).toHaveAttribute('data-path', 'video');
  await expect(shell).toHaveAttribute('data-phase', 'gate');
  // three.js is never loaded on this path.
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('img[src$="/cinematic/sacred-garden/poster.webp"]')).toBeVisible();

  await page.getByRole('button', { name: 'افتحوا الدعوة' }).click();
  await expect(shell).toHaveAttribute('data-phase', 'opening');
  await expect.poll(() => page.evaluate(() => document.querySelector('video')?.currentTime ?? 0), { timeout: 15_000 }).toBeGreaterThan(0.5);
  await expect(page.getByRole('button', { name: 'تخطّي الحركة' })).toBeVisible();

  // The film ends on its own and the content takes over, with the last frame behind it.
  await expect(shell).toHaveAttribute('data-phase', 'content', { timeout: 30_000 });
  await expect(page.locator('#invite-hero')).toBeVisible();
  await expect(page.locator('img[src$="/cinematic/sacred-garden/end.webp"]')).toHaveClass(/cinematic-drift/);
});

test('film path: skip goes straight to the content', async ({ page }) => {
  await page.goto('/i/demo-sacred-garden');
  const shell = page.locator('[data-path]');
  await expect(shell).toHaveAttribute('data-phase', 'gate');
  await page.getByRole('button', { name: 'افتحوا الدعوة' }).click();
  await page.getByRole('button', { name: 'تخطّي الحركة' }).click();
  await expect(shell).toHaveAttribute('data-phase', 'content', { timeout: 10_000 });
  await expect(page.locator('#invite-hero')).toBeVisible();
});

test('film path: a film that cannot load falls back to the 2D opening', async ({ page }) => {
  await page.route('**/cinematic/sacred-garden/opening.*', (route) => route.abort());
  await page.goto('/i/demo-sacred-garden');
  const shell = page.locator('[data-path]');
  await expect(shell).toHaveAttribute('data-phase', 'gate');
  await page.getByRole('button', { name: 'افتحوا الدعوة' }).click();
  await expect(shell).toHaveAttribute('data-path', '2d', { timeout: 10_000 });
  await expect(shell).toHaveAttribute('data-phase', 'content', { timeout: 10_000 });
  await expect(page.locator('#invite-hero')).toBeVisible();
});

test('film path: reduced motion skips the film and shows the last frame', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/i/demo-sacred-garden');
  const shell = page.locator('[data-path]');
  await expect(shell).toHaveAttribute('data-path', 'video');
  await expect(page.locator('video')).toHaveCount(0);
  await page.getByRole('button', { name: 'افتحوا الدعوة' }).click();
  await expect(shell).toHaveAttribute('data-phase', 'content', { timeout: 10_000 });
  await expect(page.locator('img[src$="/cinematic/sacred-garden/end.webp"]')).toBeVisible();
  await context.close();
});

test('«جرّبوا بأسمائكم»: a demo shows the visitor’s names for that view only', async ({ page }) => {
  await page.goto('/i/demo-sacred-garden?groom=' + encodeURIComponent('يوسف') + '&bride=' + encodeURIComponent('مريم<script>'));
  await expect(page.locator('.invite-gate h1')).toContainText('يوسف');
  await expect(page.locator('.invite-gate h1')).toContainText('مريم');
  // Only letters survive: the markup characters are dropped (and React escapes text anyway).
  await expect(page.locator('.invite-gate h1')).not.toContainText('<');
  // Nothing is saved: the plain demo keeps its own names.
  await page.goto('/i/demo-sacred-garden');
  await expect(page.locator('.invite-gate h1')).not.toContainText('يوسف');
});

test('?force2d=1 wins over the film: the 2D path', async ({ page }) => {
  await page.goto('/i/demo-sacred-garden?force2d=1');
  await expect(page.locator('[data-path]')).toHaveAttribute('data-path', '2d');
});
