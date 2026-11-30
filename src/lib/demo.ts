import { zonedParts, zonedToUtc } from '@/lib/date/tz';

const DAY = 86_400_000;

/**
 * Demo weddings always look upcoming: the next Thursday at 20:00 Baghdad time that is at least
 * 45 days away, with RSVP closing a week before. Recomputed on every render.
 */
export function demoSchedule(now: Date): { date: Date; deadline: Date } {
  const p = zonedParts(new Date(now.getTime() + 45 * DAY));
  let day = new Date(Date.UTC(p.year, p.month - 1, p.day));
  while (day.getUTCDay() !== 4) day = new Date(day.getTime() + DAY);
  const date = zonedToUtc({
    year: day.getUTCFullYear(),
    month: day.getUTCMonth() + 1,
    day: day.getUTCDate(),
    hour: 20,
    minute: 0,
  });
  return { date, deadline: new Date(date.getTime() - 7 * DAY) };
}

const PREVIEW_NAME_MAX = 24;

/**
 * «جرّبوا بأسمائكم»: a visitor's names shown on a demo invitation for that one view only (they come
 * from the URL and are never saved). Letters, spaces and a few joiners; anything else is dropped.
 * Returns null when a name is missing or empty after cleaning.
 */
export function previewName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const clean = raw
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\s'\-ـ]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, PREVIEW_NAME_MAX)
    .trim();
  return /\p{L}/u.test(clean) ? clean : null;
}

export function previewNames(groom: unknown, bride: unknown): { groomName: string; brideName: string; monogram: string } | null {
  const g = previewName(groom);
  const b = previewName(bride);
  if (!g || !b) return null;
  return { groomName: g, brideName: b, monogram: `${[...g][0]} & ${[...b][0]}` };
}
