import { useId } from "react";

export const inputClass =
  "w-full rounded border border-line bg-white px-4 text-[17px] leading-[23px] text-ink placeholder:text-[#757575]";

// Label + control. `as` switches between input / select / textarea.
export default function Field({ label, as: Tag = "input", className = "", ...rest }) {
  const id = useId();
  const size = Tag === "textarea" ? "min-h-[90px] py-3" : "h-[50px]";
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[15px] leading-[26px] font-bold">{label}</label>
      <Tag id={id} className={`${inputClass} ${size}`} {...rest} />
    </div>
  );
}
