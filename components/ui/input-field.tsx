import type { InputHTMLAttributes, ReactNode, Ref } from "react";

/**
 * Labelled text input: an H6 label over a line to write on. No box and no
 * fill — the field is the site's 2px rule (the one under the header and over
 * the table of contents), faint until it is in use, with the text set in H5
 * like the links around the site.
 */
export function InputField({
  label,
  id,
  className = "",
  fieldClassName = "",
  fieldRef,
  labelAside,
  trailing,
  loose = false,
  ...input
}: {
  label: string;
  id: string;
  /** For the box that holds the field, e.g. to keep it in view on scroll. */
  fieldClassName?: string;
  fieldRef?: Ref<HTMLDivElement>;
  /** A note at the far end of the label's line, such as a count. */
  labelAside?: ReactNode;
  /** A control inside the field's right end, such as a search button. */
  trailing?: ReactNode;
  /**
   * No box around the label and the field: both sit directly in the parent,
   * which a sticky field needs (it can only travel inside its own box).
   */
  loose?: boolean;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={`${loose ? "contents" : "flex flex-col gap-3"} ${className}`}>
      <div className={`flex items-baseline justify-between gap-4 ${loose ? "mb-3" : ""}`}>
        <label htmlFor={id} className="text-h6">
          {label}
        </label>
        {labelAside}
      </div>
      <div ref={fieldRef} className={`relative ${fieldClassName}`}>
        <input
          id={id}
          className={`block h-12 w-full appearance-none rounded-none border-0 border-b-2 border-ink-30 bg-transparent px-0 text-h5 text-ink outline-none transition-colors duration-300 placeholder:font-normal placeholder:text-ink-30 hover:border-ink focus:border-ink not-placeholder-shown:border-ink [&::-webkit-search-cancel-button]:appearance-none ${
            trailing ? "pr-12" : ""
          }`}
          {...input}
        />
        {trailing}
      </div>
    </div>
  );
}
