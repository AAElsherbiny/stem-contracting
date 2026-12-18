import { useState } from "react";

export const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif";
const MAX_BYTES = 25 * 1024 * 1024;

// Splits picked files into usable pictures and a message about the rest.
export function checkFiles(files) {
  const all = [...files];
  const good = all.filter((f) => ACCEPT.split(",").includes(f.type) && f.size > 0 && f.size <= MAX_BYTES);
  const bad = all.filter((f) => !good.includes(f)).map((f) => f.name);
  return { good, problem: bad.length ? `Skipped ${bad.join(", ")}: use JPG, PNG, WEBP, GIF or AVIF up to 25 MB.` : "" };
}

// File input dressed as a button or tile; it resets so the same file can be picked again.
export function FilePicker({ onFiles, accept = ACCEPT, multiple, disabled, className, children }) {
  return (
    <label className={`cursor-pointer focus-within:outline-3 focus-within:outline-ink ${disabled ? "pointer-events-none opacity-50" : ""} ${className}`}>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          const files = [...e.target.files];
          e.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
      {children}
    </label>
  );
}

export const removeButton =
  "absolute top-2 right-2 h-9 rounded border border-line bg-white px-3 text-[13px] font-bold hover:bg-red-700 hover:text-white disabled:opacity-50";

// Every picture with a remove button, plus an "add" tile that also accepts drag and drop.
export default function PhotoGrid({ photos, onAdd, onRemove, disabled }) {
  const [over, setOver] = useState(false);

  return (
    <ul
      className="relative grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); }}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (!disabled && e.dataTransfer.files.length) onAdd([...e.dataTransfer.files]);
      }}
    >
      {photos.map((url, i) => (
        <li key={url} className="relative aspect-[3/2] overflow-hidden rounded border border-line bg-cream-50">
          <img src={url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
          <button type="button" disabled={disabled} onClick={() => onRemove(url)} aria-label={`Remove photo ${i + 1}`} className={removeButton}>
            Remove
          </button>
        </li>
      ))}
      <li className="aspect-[3/2]">
        <FilePicker
          multiple
          onFiles={onAdd}
          disabled={disabled}
          className={`flex h-full w-full flex-col items-center justify-center rounded border-2 border-dashed text-center ${over ? "border-gold-500 bg-cream-100" : "border-line hover:bg-cream-50"}`}
        >
          <span className="text-body font-bold">+ Add photos</span>
          <span className="px-2 text-[13px] text-muted">or drop them here</span>
        </FilePicker>
      </li>
    </ul>
  );
}
