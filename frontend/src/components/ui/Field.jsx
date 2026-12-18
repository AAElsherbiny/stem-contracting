import { useId } from "react";

export const inputClass =
  "w-full rounded border border-[#948f84] bg-white px-4 text-[17px] leading-[23px] text-ink placeholder:text-[#757575] aria-invalid:border-red-700";

// Label + control + error. `as` switches between input / select / textarea.
export default function Field({ label, as: Tag = "input", className = "", error, ...rest }) {
  const id = useId();
  const size = Tag === "textarea" ? "min-h-[90px] py-3" : "h-[50px]";
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[15px] leading-[26px] font-bold">{label}</label>
      <Tag id={id} className={`${inputClass} ${size}`} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} {...rest} />
      {error && <p id={`${id}-error`} className="mt-1.5 text-[15px] leading-[26px] font-bold text-red-700">{error}</p>}
    </div>
  );
}
