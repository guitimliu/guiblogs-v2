"use client";

import { useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * Replaces the mouse pointer with a round black label ("Drag", "View",
 * "About") while it is over the children — a hint of what a drag or a click
 * does here. Mouse only: touch and pen keep their native behaviour, and
 * clicks pass straight through. For a few things that deserve the hint, not
 * page-wide: it covers what is under it and takes the place of the
 * browser's own cursors.
 */
export function CursorLabel({ children, label }: { children: ReactNode; label: string }) {
  const dot = useRef<HTMLDivElement>(null);
  // false on the server and during hydration, true in the browser: the
  // portal below needs document.body.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  // The label is portalled to <body>: a position:fixed element inside an
  // ancestor that is mid-animation (transform/translate) would be positioned
  // against that ancestor instead of the viewport.

  const set = (state: "off" | "on" | "down") => {
    if (dot.current) dot.current.dataset.state = state;
  };
  // Something inside can name its own label with data-cursor-label (a slide
  // that opens a site says "View" inside a strip that says "Drag"). While
  // the button is held the area's own label shows: that is what is happening.
  const write = (target: EventTarget | null, held: boolean) => {
    const text = dot.current?.firstElementChild;
    if (!text) return;
    const own = held
      ? null
      : (target as Element | null)?.closest?.("[data-cursor-label]")?.getAttribute("data-cursor-label");
    const next = own || label;
    if (text.textContent !== next) text.textContent = next;
  };
  const move = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse" || !dot.current) return;
    dot.current.style.translate = `${event.clientX}px ${event.clientY}px`;
    write(event.target, dot.current.dataset.state === "down");
    if (dot.current.dataset.state === "off") set("on");
  };
  const press = (event: React.PointerEvent, held: boolean) => {
    if (event.pointerType !== "mouse") return;
    set(held ? "down" : "on");
    write(event.target, held);
  };

  return (
    <div
      className="cursor-label-area"
      onPointerMove={move}
      onPointerLeave={() => set("off")}
      onPointerDown={(event) => press(event, true)}
      onPointerUp={(event) => press(event, false)}
    >
      {children}
      {mounted &&
        createPortal(
          <div ref={dot} aria-hidden className="cursor-label" data-state="off">
            <span>{label}</span>
          </div>,
          document.body,
        )}
    </div>
  );
}
