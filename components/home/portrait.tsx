"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CursorLabel } from "@/components/ui/cursor-label";
import { Icon } from "@/components/ui/icon";

// Mariah Carey — All I Want for Christmas Is You, on the artist's own
// channel, which allows embedding. Played by YouTube's player, in view: the
// music is never copied to this site.
const VIDEO_ID = "aAkMkVFwAoo";

// The boot script in app/layout.tsx marks <html data-music-box> from
// 1 December to 3 January (Taiwan time). The page is static, so the date can
// only be read in the browser; the HTML itself always has the About link.
const inSeason = () => document.documentElement.dataset.musicBox !== undefined;

// How long the lid and the card take (globals.css). The player starts once
// the card is up, so that it plays in full view and never behind the lid.
const UNWRAP_MS = 1250;
// The way out: from the open card (it sinks back, the lid returns, all
// fades) and from the wrapped gift (it only fades).
const CLOSE_MS = { open: 700, gift: 250 };

// Snowflakes: place, size, speed and start are spread by index rather than
// at random, so that the server and the browser draw the same ones.
const SNOW = Array.from({ length: 28 }, (_, i) => {
  const spread = (n: number) => ((i * n) % 97) / 97;
  return {
    left: `${(spread(37) * 100).toFixed(1)}%`,
    "--snow-size": `${(4 + spread(53) * 7).toFixed(1)}px`,
    "--snow-drift": `${(-40 + spread(71) * 80).toFixed(0)}px`,
    animationDuration: `${(7 + spread(29) * 8).toFixed(1)}s`,
    animationDelay: `${(-spread(61) * 14).toFixed(1)}s`,
  } as React.CSSProperties;
});

const LIGHTS = Array.from({ length: 12 }, (_, i) => i);

const PORTRAIT_SHAPE = "rounded-[40%_60%_56%_44%/46%_50%_50%_54%]";

/**
 * The portrait on the home page. All year it is a link to the About page.
 * Over Christmas it is a button instead: a click brings up a wrapped gift
 * with a line saying that it plays music, and opening the gift starts the
 * song. Nothing makes a sound before the visitor has been told.
 */
export function Portrait({ src, name }: { src: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const timer = useRef<number>(undefined);
  // closed → gift (the wrapped box and its note) → open (lid off, card up)
  // → closing (the same in reverse) → closed
  const [stage, setStage] = useState<"closed" | "gift" | "open" | "closing">(
    "closed",
  );
  // Which of the two a closing box is leaving: they go out differently.
  const [from, setFrom] = useState<"gift" | "open">("gift");
  // The player is only in the page once the card is up: nothing from YouTube
  // loads before that, and closing the box takes it away, which stops the music.
  const [playing, setPlaying] = useState(false);
  const season = useSyncExternalStore(
    () => () => {},
    inSeason,
    () => false,
  );

  const show = () => {
    setStage("gift");
    dialog.current?.showModal();
  };
  const unwrap = () => {
    setStage("open");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(
      () => setPlaying(true),
      still ? 0 : UNWRAP_MS,
    );
  };
  // Every way of closing (button, Escape, a click beside it) comes through
  // here. The music stops at once; the dialog goes when the animation is over.
  const leave = () => {
    if (stage !== "gift" && stage !== "open") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.current?.close();
      return;
    }
    window.clearTimeout(timer.current);
    setPlaying(false);
    setFrom(stage);
    setStage("closing");
    timer.current = window.setTimeout(
      () => dialog.current?.close(),
      CLOSE_MS[stage],
    );
  };
  const reset = () => {
    window.clearTimeout(timer.current);
    setStage("closed");
    setPlaying(false);
  };

  // The gift is no longer a button once it is open: focus moves to the card.
  useEffect(() => {
    if (stage === "open") close.current?.focus();
  }, [stage]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <>
      <CursorLabel label={season ? "Music" : "About"}>
        {/* The picture stays the same element in both seasons (the page
            curtain follows it); what is clicked lies over it. */}
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={`${name} 的照片`}
            width={416}
            height={448}
            data-curtain-follow
            // No ghost image following the mouse when it is pressed and moved.
            draggable={false}
            className={`h-[282px] w-[263px] object-cover lg:h-[448px] lg:w-[416px] ${PORTRAIT_SHAPE}`}
          />
          {season ? (
            // A button, not a link: nothing here leads to About for now.
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label="開啟聖誕禮物（內有音樂）"
              onClick={show}
              className={`absolute inset-0 cursor-pointer ${PORTRAIT_SHAPE}`}
            />
          ) : (
            <Link
              href="/about/"
              aria-label={`關於${name}`}
              draggable={false}
              className={`absolute inset-0 ${PORTRAIT_SHAPE}`}
            />
          )}
          {/* Says "music here" before the click, for touch screens that have
              no pointer label. Shown by html[data-music-box] (globals.css). */}
          <span aria-hidden className="music-box-badge">
            <Icon name="music-note" className="size-5" />
          </span>
        </div>
      </CursorLabel>

      {/* Only in season: the rest of the year the page has no trace of it,
          for search engines and screen readers alike. */}
      {season && (
        <dialog
          ref={dialog}
          aria-labelledby="music-box-title"
          className="music-box"
          data-state={stage}
          data-from={from}
          onClose={reset}
          // Escape: leave by the animation rather than at once.
          onCancel={(event) => {
            event.preventDefault();
            leave();
          }}
          // Anywhere but the card, the gift and its note closes it.
          onClick={(event) => {
            if (
              !(event.target as Element).closest(
                ".music-box-card, .music-box-gift, .music-box-note",
              )
            )
              leave();
          }}
        >
          {/* Snow falls behind the card, never in front of the player. */}
          {stage !== "closed" && (
            <div aria-hidden className="music-box-snow">
              {SNOW.map((style, index) => (
                <span key={index} style={style} />
              ))}
            </div>
          )}
          <div className="music-box-stage">
            <div className="music-box-card">
              {/* A string of lights along the top, in the colours of the site. */}
              <div aria-hidden className="music-box-lights">
                {LIGHTS.map((index) => (
                  <span key={index} />
                ))}
              </div>
              <div className="flex flex-col gap-5 px-5 pt-3 lg:gap-6 lg:px-8 lg:pt-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 id="music-box-title" className="text-h5 lg:text-h4">
                    Merry Christmas
                  </h2>
                  <button
                    ref={close}
                    type="button"
                    aria-label="關閉"
                    onClick={leave}
                    className="-m-2 grid size-10 cursor-pointer place-items-center rounded-full transition-colors hover:bg-ink-10"
                  >
                    <Icon name="close" />
                  </button>
                </div>
                {/* YouTube asks for a player of at least 200 by 200px, with
                    nothing drawn over it. */}
                <div className="aspect-video min-h-[200px] overflow-hidden rounded-field bg-ink">
                  {playing && (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0&playsinline=1`}
                      title="Mariah Carey - All I Want for Christmas Is You"
                      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                      referrerPolicy="strict-origin-when-cross-origin"
                      className="size-full border-0"
                    />
                  )}
                </div>
              </div>
            </div>
            {/* The gift the card comes out of, drawn in CSS: the lid lifts
                off, then the card rises (globals.css). */}
            <button
              type="button"
              className="music-box-gift"
              aria-label="打開禮物（會播放聖誕音樂）"
              disabled={stage !== "gift"}
              onClick={unwrap}
            >
              <span className="music-box-lid" />
              <span className="music-box-body" />
            </button>
            <p className="music-box-note">
              <Icon name="music-note" className="size-5" />
              打開禮物，會播放聖誕音樂
            </p>
          </div>
        </dialog>
      )}
    </>
  );
}
