import { useState } from "react";
import { useContent } from "../../content/ContentContext";
import { addSliderPhotos, removeSliderPhoto, removeStoryPhoto, saveStats, setStoryPhoto } from "../../content/api";
import Button from "../../components/ui/Button";
import { inputClass } from "../../components/ui/Field";
import PhotoGrid, { FilePicker, checkFiles, removeButton } from "./PhotoGrid";
import Status from "./Status";
import useSave from "./useSave";

const card = "rounded-2xl bg-white p-6 shadow-card md:p-8";
const note = "text-body mt-2 mb-6 text-muted";

function Slider() {
  const { slider } = useContent();
  const { save, busy, status, setStatus } = useSave();

  async function add(files) {
    const { good, problem } = checkFiles(files);
    const ok = !good.length || (await save(() => addSliderPhotos(good), `Added ${good.length} photo(s).`));
    // An upload error is more important than the note about skipped files.
    if (ok && problem) setStatus({ error: true, text: problem });
  }

  return (
    <section className={card}>
      <h2 className="title-md">Home slider photos</h2>
      <p className={note}>
        The slider has one slide per photo ({slider.length} now). With no photos it shows the line drawings.
      </p>
      <PhotoGrid photos={slider} onAdd={add} onRemove={(url) => save(() => removeSliderPhoto(url), "Photo removed.")} disabled={busy} />
      <Status busy={busy} status={status} />
    </section>
  );
}

function Story() {
  const { story } = useContent();
  const { save, busy, status, setStatus } = useSave();

  function replace(slot, files) {
    const { good, problem } = checkFiles(files);
    if (!good.length) return setStatus({ error: true, text: problem });
    save(() => setStoryPhoto(slot, good[0]), "Photo saved.");
  }

  return (
    <section className={card}>
      <h2 className="title-md">“Our story” photos</h2>
      <p className={note}>The two pictures beside the story text. An empty place shows a line drawing.</p>
      <div className="grid gap-6 sm:grid-cols-2">
        {["Large photo", "Small photo"].map((label, i) => (
          <div key={label}>
            <p className="mb-2 text-[15px] font-bold">{label}</p>
            <div className="relative aspect-[3/2] overflow-hidden rounded border border-line bg-cream-50">
              {story[i] ? (
                <>
                  <img src={story[i]} alt={label} className="h-full w-full object-cover" />
                  <button type="button" disabled={busy} onClick={() => save(() => removeStoryPhoto(i + 1), "Photo removed.")} aria-label={`Remove ${label.toLowerCase()}`} className={removeButton}>
                    Remove
                  </button>
                </>
              ) : (
                <p className="flex h-full items-center justify-center text-[13px] text-muted">No photo</p>
              )}
            </div>
            <FilePicker onFiles={(files) => replace(i + 1, files)} disabled={busy} className="mt-3 inline-flex h-11 items-center rounded border border-ink px-6 text-[15px] font-bold hover:bg-cream-100">
              {story[i] ? "Replace" : "Upload"}<span className="sr-only"> {label.toLowerCase()}</span>
            </FilePicker>
          </div>
        ))}
      </div>
      <Status busy={busy} status={status} />
    </section>
  );
}

function Stats() {
  const { stats } = useContent();
  const { save, busy, status, setStatus } = useSave();
  const [visible, setVisible] = useState(stats.visible);
  const [items, setItems] = useState(() => stats.items.map((s, id) => ({ ...s, id })));

  const change = (next) => { setItems(next); setStatus(null); };
  const edit = (id, key, value) => change(items.map((s) => (s.id === id ? { ...s, [key]: value } : s)));

  return (
    <form
      className={card}
      onSubmit={(e) => {
        e.preventDefault();
        const filled = items.filter((s) => s.value.trim() || s.label.trim()); // empty rows are not stored
        setItems(filled);
        save(() => saveStats({ visible, items: filled }), "Statistics bar saved.");
      }}
    >
      <h2 className="title-md">Statistics bar</h2>
      <label className="mt-4 flex min-h-11 items-center gap-3 text-body font-bold">
        <input type="checkbox" checked={visible} onChange={(e) => { setVisible(e.target.checked); setStatus(null); }} className="h-5 w-5 accent-gold-700" />
        Show the bar on the home page
      </label>

      <ul className="mt-4 space-y-3">
        {items.map((s, i) => (
          <li key={s.id} className="flex flex-wrap gap-3">
            <input aria-label={`Number ${i + 1}`} placeholder="Number" value={s.value} onChange={(e) => edit(s.id, "value", e.target.value)} className={`${inputClass} h-11 sm:w-40`} />
            <input aria-label={`Label ${i + 1}`} placeholder="Label" value={s.label} onChange={(e) => edit(s.id, "label", e.target.value)} className={`${inputClass} h-11 min-w-0 flex-1`} />
            <Button variant="outline" size="sm" onClick={() => change(items.filter((x) => x.id !== s.id))} aria-label={`Remove statistic ${i + 1}`}>Remove</Button>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap gap-4">
        <Button type="submit" disabled={busy}>Save statistics</Button>
        <Button variant="outline" onClick={() => change([...items, { id: Date.now(), value: "", label: "" }])}>+ Add statistic</Button>
      </div>
      <Status busy={busy} status={status} />
    </form>
  );
}

export default function AdminHome() {
  return (
    <div className="space-y-8">
      <Slider />
      <Stats />
      <Story />
    </div>
  );
}
