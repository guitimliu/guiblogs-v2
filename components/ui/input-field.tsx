import type { InputHTMLAttributes } from "react";

/**
 * Labelled text input — the Input_Field component of the design file: an H6
 * label over a 48px white field with a hairline border and the field radius.
 */
export function InputField({
  label,
  id,
  className = "",
  ...input
}: {
  label: string;
  id: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <label htmlFor={id} className="text-h6">
        {label}
      </label>
      <input
        id={id}
        className="h-12 w-full rounded-field border border-ink-10 bg-paper px-4 text-h6 text-ink outline-none transition-colors duration-300 placeholder:text-ink-30 focus:border-ink [&::-webkit-search-cancel-button]:appearance-none"
        {...input}
      />
    </div>
  );
}
