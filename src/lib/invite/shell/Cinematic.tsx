'use client';

import { useEffect, useRef, useState } from 'react';
import { publishProbe } from '../capture';
import { FILM_STALL_MS, webmOf } from '../film';
import { inviteStore, useInvite } from '../machine';
import type { TemplateMeta } from '../types';

type Film = NonNullable<TemplateMeta['cinematic']>;

/**
 * The 'video' path: the template's pre-rendered opening film behind the gate overlay.
 *   gate     → the poster (its first frame), server-rendered so it paints at once; the film
 *              starts buffering as soon as the path is decided.
 *   opening  → the film plays (muted; the shell's music carries the sound) and hands off on `ended`.
 *   content  → the film's last frame stays as the page's backdrop with a slow Ken Burns drift.
 * A failed or stalled film falls back to the 2D opening. Under reduced motion the tap goes straight
 * to the content over the still last frame.
 */
export function CinematicStage({ film, reducedMotion }: { film: Film; reducedMotion: boolean }) {
  const phase = useInvite((s) => s.phase);
  const path = useInvite((s) => s.path);
  const capture = useInvite((s) => s.capture);
  const video = useRef<HTMLVideoElement>(null);
  const [rolling, setRolling] = useState(false);
  const active = path === 'video';
  const after = phase === 'handoff' || phase === 'content';

  // Opening: play (or, in capture mode, hold the middle frame), watch for stalls, hand off on end.
  useEffect(() => {
    if (!active || phase !== 'opening') return;
    // Reduced motion: no film is mounted; the tap goes straight to the content over the last frame.
    if (reducedMotion) {
      inviteStore.getState().finishOpening();
      return;
    }
    const el = video.current;
    if (!el) return;
    if (capture === 'mid') {
      const hold = () => {
        el.currentTime = (film.durationMs / 1000) * 0.55;
        el.addEventListener('seeked', () => {
          setRolling(true);
          publishProbe({ ready: true });
        }, { once: true });
      };
      if (el.readyState >= 1) hold();
      else el.addEventListener('loadedmetadata', hold, { once: true });
      return;
    }
    let stall: ReturnType<typeof setTimeout> | undefined;
    const fail = () => {
      clearTimeout(stall);
      if (inviteStore.getState().phase === 'opening') inviteStore.getState().fallBackTo2d('video-failed');
    };
    const arm = () => {
      clearTimeout(stall);
      stall = setTimeout(fail, FILM_STALL_MS);
    };
    const onPlaying = () => {
      clearTimeout(stall);
      setRolling(true);
    };
    const onEnded = () => {
      clearTimeout(stall);
      inviteStore.getState().finishOpening();
    };
    el.addEventListener('playing', onPlaying);
    el.addEventListener('waiting', arm);
    el.addEventListener('ended', onEnded);
    el.addEventListener('error', fail);
    arm();
    el.currentTime = 0;
    el.play().catch(fail);
    return () => {
      clearTimeout(stall);
      el.removeEventListener('playing', onPlaying);
      el.removeEventListener('waiting', arm);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('error', fail);
    };
  }, [active, phase, capture, reducedMotion, film.durationMs]);

  // Skipped or handed off: stop the film where it is.
  useEffect(() => {
    if (after) video.current?.pause();
  }, [after]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 h-svh w-full overflow-hidden bg-[color:var(--c-band)]">
      {/* The last frame: the content's backdrop (and the reduced-motion view). */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={film.end}
        alt=""
        decoding="async"
        className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${after ? 'cinematic-drift opacity-100' : 'opacity-0'}`}
      />
      {active && !reducedMotion && (
        <video
          ref={video}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          poster={film.poster}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${rolling && !after ? 'opacity-100' : 'opacity-0'}`}
        >
          <source src={film.video} type="video/mp4" />
          <source src={webmOf(film.video)} type="video/webm" />
        </video>
      )}
      {/* The first frame, server-rendered: what the guest sees until the film rolls. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={film.poster}
        alt=""
        fetchPriority="high"
        decoding="async"
        className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${rolling || after ? 'opacity-0' : 'opacity-100'}`}
      />
      {!after && <div className="absolute inset-0 bg-[radial-gradient(120%_85%_at_50%_50%,transparent_55%,rgb(0_0_0/0.28)_100%)]" />}
      {/* Behind the content: a soft wash of the page colour so the hero text reads over the scene. */}
      {after && <div className="absolute inset-x-0 top-0 h-[60%] bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--c-bg)_58%,transparent),transparent)]" />}
    </div>
  );
}
