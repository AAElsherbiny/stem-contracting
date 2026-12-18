import Button from "../../components/ui/Button";
import { FilePicker, checkFiles } from "./PhotoGrid";

export const uploadButton =
  "inline-flex h-11 items-center justify-center rounded border border-ink px-6 text-[15px] leading-5 font-bold transition-colors hover:bg-cream-100";

// One replaceable photo. `saver` is the page's useSave(), so uploads on a page run one at a time.
export default function PhotoSlot({ title, photo, saver, onUpload, onRemove, fit = "object-cover" }) {
  const { save, busy, setStatus } = saver;

  function upload(files) {
    const { good, problem } = checkFiles(files);
    if (good.length) save(() => onUpload(good[0]), `${title}: photo saved.`);
    else setStatus({ error: true, text: problem });
  }

  function remove() {
    if (window.confirm(`Remove “${title}”? The photo is deleted permanently.`)) save(() => onRemove(photo), `${title}: photo removed.`);
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-card">
      <div className="aspect-[3/2] overflow-hidden bg-cream-100">
        {photo
          ? <img src={photo} alt={title} className={`h-full w-full ${fit}`} />
          : <p className="flex h-full items-center justify-center text-[15px] text-muted">No photo yet</p>}
      </div>
      <div className="p-6">
        <h3 className="text-body font-bold">{title}</h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <FilePicker onFiles={upload} disabled={busy} className={uploadButton}>{photo ? "Replace" : "Upload"}<span className="sr-only"> {title}</span></FilePicker>
          {photo && <Button variant="danger" size="sm" disabled={busy} aria-label={`Remove ${title}`} onClick={remove}>Remove</Button>}
        </div>
      </div>
    </div>
  );
}
