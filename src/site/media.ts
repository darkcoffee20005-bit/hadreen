import type { TemplateMeta } from '@/lib/invite/types';

/** Catalogue media (scripts/cards.sh): a 480×854 cover and a light silent loop per design. */
export const CARD = { width: 480, height: 854 } as const;

export function cardCover(id: string): string {
  return `/cards/${id}.webp`;
}

export function cardLoop(id: string): string {
  return `/cards/${id}.mp4`;
}

/** The full opening for a design's page: its cinematic film, else its recorded preview. */
export function openingFilm(t: TemplateMeta): { src: string; poster: string } {
  if (t.cinematic) return { src: t.cinematic.video, poster: t.cinematic.poster };
  return { src: `/previews/${t.id}.mp4`, poster: `/previews/${t.id}.jpg` };
}

export function templatePath(id: string): string {
  return `/templates/${id}`;
}

export function demoPath(id: string): string {
  return `/i/demo-${id}`;
}
