/**
 * Records a template's live 3D opening as its cinematic film (TemplateMeta.cinematic): 1080×1920,
 * frame by frame on the engine's video capture clock at the high tier, reading the WebGL canvas
 * itself (no DOM text, no compositor glitches). Writes public/cinematic/<id>/opening.mp4 (H.264,
 * faststart), opening.webm (VP9), poster.webp (first frame) and end.webp (last frame).
 *
 * A film made elsewhere (an AI-generated opening, say) replaces these files at the same paths.
 *
 *   pnpm tsx scripts/record-cinematic.ts <template…>   # against PREVIEWS_BASE_URL (default http://localhost:3100)
 */
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { TEMPLATE_IDS } from '../src/lib/invite/types';

const base = process.env.PREVIEWS_BASE_URL ?? 'http://localhost:3100';
const FPS = 24;
const GATE_HOLD = 0.6; // seconds of the closed envelope before the opening
const END_HOLD = 1.2; // seconds held on the final frame
const GL_ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

type Probe = { ready?: boolean; introDuration?: number; open?: () => void; frame?: (intro: number | null, clock: number) => void };

async function record(id: string, browser: Awaited<ReturnType<typeof chromium.launch>>) {
  const out = join(process.cwd(), 'public', 'cinematic', id);
  await mkdir(out, { recursive: true });
  // 540×960 CSS pixels at DPR 2: the high tier renders the canvas at 1080×1920.
  const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto(`${base}/i/demo-${id}?tier=high&capture=video`, { waitUntil: 'load' });
  await page.waitForFunction(() => (window as unknown as { __hadreen?: Probe }).__hadreen?.ready === true, null, { timeout: 300_000 });
  await page.waitForTimeout(800);
  const duration = await page.evaluate(() => (window as unknown as { __hadreen: Probe }).__hadreen.introDuration ?? 0);
  if (!duration) throw new Error(`${id}: no opening registered (is the 3D path running?)`);

  const dir = await mkdtemp(join(tmpdir(), `film-${id}-`));
  const total = Math.ceil((GATE_HOLD + duration + END_HOLD) * FPS);
  let opened = false;
  for (let k = 0; k < total; k++) {
    const t = k / FPS;
    const intro = t < GATE_HOLD ? null : Math.min(duration, t - GATE_HOLD);
    if (intro !== null && !opened) {
      await page.evaluate(() => (window as unknown as { __hadreen: Probe }).__hadreen.open?.());
      opened = true;
    }
    // Render the frame and read it back in the same task (the drawing buffer is preserved in capture mode).
    const data = await page.evaluate(
      ([i, c]) => {
        (window as unknown as { __hadreen: Probe }).__hadreen.frame?.(i, c);
        return document.querySelector('canvas')!.toDataURL('image/png');
      },
      [intro, t] as const,
    );
    await writeFile(join(dir, `f${String(k).padStart(4, '0')}.png`), Buffer.from(data.split(',')[1]!, 'base64'));
    if (k % 24 === 0) console.log(`${id}: frame ${k}/${total}`);
  }
  await page.close();

  const input = join(dir, 'f%04d.png');
  const ff = (args: string[]) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
  const fit = 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920';
  ff(['-framerate', String(FPS), '-i', input, '-vf', fit, '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(out, 'opening.mp4')]);
  ff(['-framerate', String(FPS), '-i', input, '-vf', fit, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '34', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', join(out, 'opening.webm')]);
  const still = (frame: number, name: string) =>
    ff(['-i', join(dir, `f${String(frame).padStart(4, '0')}.png`), '-vf', fit, '-c:v', 'libwebp', '-quality', '82', join(out, name)]);
  still(0, 'poster.webp');
  still(total - 1, 'end.webp');
  await rm(dir, { recursive: true, force: true });
  console.log(`${id}: done — ${total} frames, ${Math.round((total / FPS) * 1000)} ms (set cinematic.durationMs in meta.ts)`);
}

async function main() {
  const wanted = process.argv.slice(2);
  const ids = TEMPLATE_IDS.filter((id) => wanted.includes(id));
  if (!ids.length) throw new Error('Name the templates to record, e.g. sacred-garden');
  const browser = await chromium.launch({ args: GL_ARGS });
  for (const id of ids) await record(id, browser);
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
