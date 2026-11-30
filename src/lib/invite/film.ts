/** The cinematic path's helpers (see TemplateMeta.cinematic and shell/Cinematic.tsx). */

/** No first frame within this long after the tap, or a stall this long mid-film: play the 2D opening. */
export const FILM_STALL_MS = 4000;

/** Every film ships as an H.264 MP4 and a VP9 WebM of the same name. */
export function webmOf(mp4: string): string {
  return mp4.replace(/\.mp4$/, '.webm');
}
