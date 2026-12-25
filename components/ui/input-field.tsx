import type { InputHTMLAttributes, ReactNode, Ref } from "react";

/**
 * Labelled text input — the Input_Field component of the design file: an H6
 * label over a 48px white field with a hairline border and the field radius.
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
          className={`block h-12 w-full rounded-field border border-ink-10 bg-paper px-4 text-h6 text-ink outline-none transition-colors duration-300 placeholder:text-ink-30 focus:border-ink [&::-webkit-search-cancel-button]:appearance-none ${
            trailing ? "pr-14" : ""
          }`}
          {...input}
        />
        {trailing}
      </div>
    </div>
  );
}
