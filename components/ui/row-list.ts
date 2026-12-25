/**
 * Full-width link rows (archives, search results). On hover or keyboard
 * focus the left side of the row slides to the right: the arrow, as it
 * always did, and now the text with it. Nothing changes colour.
 * ROW_LINK goes on the <a>, ROW_ARROW on its arrow and ROW_TEXT on the
 * text block beside it (the padding keeps it clear of what follows).
 */
export const ROW_LINK = "group flex gap-3 border-b-2 border-ink";
const SLIDE = "transition-transform duration-300 ease-out";
export const ROW_ARROW = `${SLIDE} group-hover:translate-x-4 group-focus-visible:translate-x-4`;
export const ROW_TEXT = `${SLIDE} pr-4 group-hover:translate-x-3 group-focus-visible:translate-x-3`;
