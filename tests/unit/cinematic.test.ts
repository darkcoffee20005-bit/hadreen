import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { previewName, previewNames } from '@/lib/demo';
import { playsFilm } from '@/lib/invite/capability';
import { webmOf } from '@/lib/invite/film';
import { MOODS } from '@/lib/invite/types';
import { copy } from '@/site/copy';
import { PUBLIC_TEMPLATES, TEMPLATES } from '@/templates';

describe('cinematic path', () => {
  const base = { cinematic: true, force2d: false, tierOverride: null, capture: null };

  it('plays the film for templates that have one', () => {
    expect(playsFilm(base)).toBe(true);
    expect(playsFilm({ ...base, cinematic: false })).toBe(false);
  });

  it('keeps the live scene reachable for QA and the recorder, and 2D forceable', () => {
    expect(playsFilm({ ...base, tierOverride: 'high' })).toBe(false);
    expect(playsFilm({ ...base, capture: 'video' })).toBe(false);
    expect(playsFilm({ ...base, capture: 'gate' })).toBe(true);
    expect(playsFilm({ ...base, force2d: true })).toBe(false);
  });

  it('offers a WebM next to every MP4', () => {
    expect(webmOf('/cinematic/x/opening.mp4')).toBe('/cinematic/x/opening.webm');
  });

  it("every film's files are in public/", () => {
    for (const t of TEMPLATES) {
      if (!t.cinematic) continue;
      for (const path of [t.cinematic.video, webmOf(t.cinematic.video), t.cinematic.poster, t.cinematic.end]) {
        expect(existsSync(join(process.cwd(), 'public', path)), path).toBe(true);
      }
      expect(t.cinematic.durationMs).toBeGreaterThan(3000);
    }
  });
});

describe('«جرّبوا بأسمائكم» names', () => {
  it('keeps letters and spaces, trims and caps the length', () => {
    expect(previewName('  يوسف  ')).toBe('يوسف');
    expect(previewName('عبد الله')).toBe('عبد الله');
    expect(previewName('مريم<script>alert(1)</script>')).toBe('مريمscriptalertscript');
    expect(previewName('ا'.repeat(40))).toHaveLength(24);
  });

  it('rejects empty, missing or letterless names', () => {
    expect(previewName('')).toBeNull();
    expect(previewName('12345')).toBeNull();
    expect(previewName(['a', 'b'])).toBeNull();
    expect(previewNames('يوسف', undefined)).toBeNull();
  });

  it('builds the monogram from the first letters', () => {
    expect(previewNames('يوسف', 'مريم')).toEqual({ groomName: 'يوسف', brideName: 'مريم', monogram: 'ي & م' });
  });
});

describe('catalogue moods', () => {
  it('every template has one or two moods, each with a label', () => {
    for (const t of TEMPLATES) {
      expect(t.moods.length).toBeGreaterThan(0);
      expect(t.moods.length).toBeLessThanOrEqual(2);
      for (const m of t.moods) expect(MOODS).toContain(m);
    }
    for (const m of MOODS) expect(copy.moods[m]).toBeTruthy();
  });

  it('every public design has its card media', () => {
    for (const t of PUBLIC_TEMPLATES) {
      expect(existsSync(join(process.cwd(), 'public', 'cards', `${t.id}.webp`)), t.id).toBe(true);
      expect(existsSync(join(process.cwd(), 'public', 'cards', `${t.id}.mp4`)), t.id).toBe(true);
    }
  });
});
