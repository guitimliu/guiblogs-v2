"use client";

import { useEffect, useRef } from "react";

const STAY_MS = 400;

/**
 * A silent looping clip that costs nothing until the reader gets near it:
 * no bytes are fetched while it is off screen (preload="none", no autoplay),
 * it starts when it scrolls into view and pauses when it leaves. Until then,
 * and without JavaScript, the poster shows.
 */
export function LazyVideo({
  src,
  poster,
  className,
}: {
  src: string;
  poster?: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (entry.isIntersecting) {
          // Only once it has stayed: a slide that merely passes through
          // (the works strip sweeping in) shouldn't start a download.
          timer = window.setTimeout(() => video.play().catch(() => {}), STAY_MS);
        } else {
          video.pause();
        }
      },
      // Start fetching a little before it is on screen.
      { rootMargin: "200px" },
    );
    observer.observe(video);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      className={className}
    />
  );
}
