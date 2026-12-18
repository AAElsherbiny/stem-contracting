import { useState } from "react";
import { useContent } from "../../content/ContentContext";
import { addSliderPhotos, removeSliderPhoto, saveStats, saveSite, setLogo, removeLogo } from "../../content/api";
import Button from "../../components/ui/Button";
import { inputClass } from "../../components/ui/Field";
import PhotoGrid, { checkFiles } from "./PhotoGrid";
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

function HeroText() {
  const { company, copy, steps } = useContent();
  const [heroTitle, setHeroTitle] = useState(copy.heroTitle || company.name || "");
  const [heroText, setHeroText] = useState(copy.heroText ?? company.story ?? "");
  const { save, busy, status } = useSave();

  function submit(event) {
    event.preventDefault();
    const nextCopy = { ...copy, heroTitle: heroTitle.trim(), heroText: heroText.trim() };
    save(() => saveSite({ company, copy: nextCopy, steps }), "Hero text saved.");
  }

  return <form className={card} onSubmit={submit}>
    <h2 className="title-md">Home hero text</h2>
    <p className={note}>Edit the heading and supporting text shown over the home slider.</p>
    <div className="space-y-5">
      <label className="block text-[15px] font-bold">Hero heading<input className={`${inputClass} mt-1.5 h-11`} value={heroTitle} onChange={(event) => setHeroTitle(event.target.value)} maxLength={160} placeholder={company.tagline || company.name} /></label>
      <label className="block text-[15px] font-bold">Hero text<textarea className={`${inputClass} mt-1.5 min-h-[120px] py-3`} value={heroText} onChange={(event) => setHeroText(event.target.value)} /></label>
    </div>
    <div className="mt-6 flex items-center gap-4"><Button type="submit" disabled={busy}>Save hero text</Button><Status busy={busy} status={status} /></div>
  </form>;
}

function BrandAssets() {
  const { logo } = useContent();
  const { save, busy, status } = useSave();
  const choose = (action, file) => { if (file) save(() => action(file), "File saved."); };
  return <section className={card}>
    <h2 className="title-md">Brand assets</h2>
    <p className={note}>Update the site logo shown across the site.</p>
    <div><p className="mb-2 text-[15px] font-bold">Site logo</p>{logo ? <img src={logo} alt="Current site logo" className="mb-3 h-16 max-w-full object-contain" /> : <p className="mb-3 text-sm text-muted">No logo uploaded.</p>}<input aria-label="Upload site logo" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" disabled={busy} onChange={(event) => choose(setLogo, event.target.files?.[0])} /><Button variant="outline" size="sm" disabled={busy || !logo} onClick={() => save(() => removeLogo(logo), "Logo removed.")}>Remove logo</Button></div>
    <Status busy={busy} status={status} />
  </section>;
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
      <BrandAssets />
      <Slider />
      <HeroText />
      <Stats />
    </div>
  );
}
