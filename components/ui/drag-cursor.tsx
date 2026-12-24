"use client";

import { useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * Replaces the mouse pointer with a round "Drag" label while it is over the
 * children — a hint that the strip can be dragged. Mouse only: touch and pen
 * keep their native behaviour, and clicks pass straight through.
 */
export function DragCursor({ children, label = "Drag" }: { children: ReactNode; label?: string }) {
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
  const move = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse" || !dot.current) return;
    dot.current.style.translate = `${event.clientX}px ${event.clientY}px`;
    if (dot.current.dataset.state === "off") set("on");
  };

  return (
    <div
      className="drag-cursor-area"
      onPointerMove={move}
      onPointerLeave={() => set("off")}
      onPointerDown={(event) => event.pointerType === "mouse" && set("down")}
      onPointerUp={(event) => event.pointerType === "mouse" && set("on")}
    >
      {children}
      {mounted &&
        createPortal(
          <div ref={dot} aria-hidden className="drag-cursor" data-state="off">
            <span>{label}</span>
          </div>,
          document.body,
        )}
    </div>
  );
}
