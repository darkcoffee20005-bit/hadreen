'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * A cover image with a muted loop over it that loads and plays only while on screen. Under
 * reduced motion or Save-Data it stays a still image. The cover is a plain <img> with its size
 * set, so nothing shifts while the video arrives.
 */
export function LoopVideo({
  src,
  cover,
  width,
  height,
  alt = '',
  priority = false,
  className = '',
}: {
  src: string;
  cover: string;
  width: number;
  height: number;
  alt?: string;
  priority?: boolean;
  className?: string;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [wanted, setWanted] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || nav.connection?.saveData) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) setWanted(true);
        const v = video.current;
        if (!v) return;
        if (entry.isIntersecting) void v.play().catch(() => undefined);
        else v.pause();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [wanted]);

  return (
    <span ref={box} className={`relative block overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={cover}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
      {wanted && (
        <video
          ref={video}
          src={src}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          aria-hidden="true"
          onPlaying={() => setPlaying(true)}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${playing ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </span>
  );
}
