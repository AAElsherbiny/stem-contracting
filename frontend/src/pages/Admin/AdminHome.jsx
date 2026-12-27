import { useState } from "react";
import { useContent } from "../../content/ContentContext";
import { addSliderPhotos, removeSliderPhoto, saveStats, saveSite, setLogo, removeLogo } from "../../content/api";
import Button from "../../components/ui/Button";
import Field, { inputClass } from "../../components/ui/Field";
import PageHeader from "../../components/ui/PageHeader";
import PhotoGrid, { checkFiles } from "./PhotoGrid";
import PhotoSlot from "./PhotoSlot";
import Section, { SaveBar, narrow } from "./Section";
import Status from "./Status";
import { useDraft, withDiscard } from "./unsaved";
import useSave from "./useSave";
import ViewPage from "./ViewPage";
import { DEFAULT_SLIDE_SECONDS } from "../Home/components/Hero";

function LogoSection() {
  const { logo } = useContent();
  const saver = useSave();

  return (
    <Section title="Logo" note="Shown at the top and bottom of every page.">
      <div className="max-w-[384px]">
        <PhotoSlot title="Site logo" photo={logo} saver={saver} onUpload={setLogo} onRemove={removeLogo} fit="object-contain p-6" />
      </div>
      <Status busy={saver.busy} status={saver.status} />
    </Section>
  );
}

const HeroText = withDiscard(function HeroText({ discard }) {
  const { company, copy } = useContent();
  const [heroTitle, setHeroTitle] = useState(copy.heroTitle || company.tagline || company.brandName || company.name || "");
  const [heroText, setHeroText] = useState(copy.heroText ?? company.story ?? "");
  const { save, busy, status } = useSave();
  const { dirty, markSaved } = useDraft([heroTitle, heroText]);

  async function submit(event) {
    event.preventDefault();
    const nextCopy = { ...copy, heroTitle: heroTitle.trim(), heroText: heroText.trim() };
    if (await save(() => saveSite({ company, copy: nextCopy }), "Main heading and text saved.")) markSaved();
  }

  return (
    <Section title="Main heading and text" note="Shown over the slider photos at the top of the home page.">
      <form onSubmit={submit}>
        <div className={narrow}>
          <Field label="Heading" value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} maxLength={160} />
          <Field as="textarea" label="Text" value={heroText} onChange={(e) => setHeroText(e.target.value)} className="[&_textarea]:min-h-[130px]" />
        </div>
        <SaveBar label="Save heading and text" busy={busy} status={status} dirty={dirty} discard={discard} />
      </form>
    </Section>
  );
});

const SlideTime = withDiscard(function SlideTime({ discard }) {
  const { company, copy } = useContent();
  const [seconds, setSeconds] = useState(String(copy.sliderSeconds ?? DEFAULT_SLIDE_SECONDS));
  const { save, busy, status, setStatus } = useSave();
  const { dirty, markSaved } = useDraft([seconds]);

  async function submit(event) {
    event.preventDefault();
    const nextCopy = { ...copy, sliderSeconds: Number(seconds) };
    if (await save(() => saveSite({ company, copy: nextCopy }), "Slide time saved.")) markSaved();
  }

  return (
    <form onSubmit={submit} className="mt-8">
      <div className="max-w-[384px]">
        <Field label="Seconds before the next photo (0 turns it off)" type="number" min={0} max={60} step={1} required value={seconds} onChange={(e) => { setSeconds(e.target.value); setStatus(null); }} />
      </div>
      <SaveBar label="Save slide time" busy={busy} status={status} dirty={dirty} discard={discard} />
    </form>
  );
});

function Slider() {
  const { slider } = useContent();
  const { save, busy, status, setStatus } = useSave();

  async function add(files) {
    const { good, problem } = checkFiles(files);
    const ok = !good.length || (await save(() => addSliderPhotos(good), `Added ${good.length} photo(s).`));
    // An upload error is more important than the note about skipped files.
    if (ok && problem) setStatus({ error: true, text: problem });
  }

  function remove(url) {
    if (window.confirm("Remove this photo from the slider? It is deleted permanently.")) save(() => removeSliderPhoto(url), "Photo removed.");
  }

  return (
    <Section title="Slider photos" note={`One slide per photo (${slider.length} now). With no photos, a line drawing is shown.`}>
      <PhotoGrid photos={slider} onAdd={add} onRemove={remove} disabled={busy} />
      <Status busy={busy} status={status} />
      <SlideTime />
    </Section>
  );
}

const Stats = withDiscard(function Stats({ discard }) {
  const { stats } = useContent();
  const { save, busy, status, setStatus } = useSave();
  const [visible, setVisible] = useState(stats.visible);
  const [items, setItems] = useState(() => stats.items.map((s, id) => ({ ...s, id })));

  const { dirty, markSaved } = useDraft([visible, items]);

  const change = (next) => { setItems(next); setStatus(null); };
  const edit = (id, key, value) => change(items.map((s) => (s.id === id ? { ...s, [key]: value } : s)));

  async function submit(event) {
    event.preventDefault();
    const filled = items.filter((s) => s.value.trim() || s.label.trim()); // empty rows are not stored
    if (await save(() => saveStats({ visible, items: filled }), "Statistics saved.")) {
      setItems(filled);
      markSaved([visible, filled]);
    }
  }

  return (
    <Section title="Statistics" note="The numbers below the slider, such as “50+ Projects”.">
      <form onSubmit={submit}>
        <div className={narrow}>
          <label className="text-body flex min-h-11 items-center gap-3 font-bold">
            <input type="checkbox" checked={visible} onChange={(e) => { setVisible(e.target.checked); setStatus(null); }} className="h-5 w-5 accent-gold-700" />
            Show on the home page
          </label>
          <ul className="space-y-4">
            {items.map((s, i) => (
              <li key={s.id} className="flex flex-wrap items-center gap-3">
                <input aria-label={`Number ${i + 1}`} placeholder="Number" maxLength={32} value={s.value} onChange={(e) => edit(s.id, "value", e.target.value)} className={`${inputClass} h-[50px] sm:w-40`} />
                <input aria-label={`Label ${i + 1}`} placeholder="Label" maxLength={80} value={s.label} onChange={(e) => edit(s.id, "label", e.target.value)} className={`${inputClass} h-[50px] min-w-0 flex-1`} />
                <Button variant="outline" size="sm" onClick={() => change(items.filter((x) => x.id !== s.id))} aria-label={`Remove statistic ${i + 1}`}>Remove</Button>
              </li>
            ))}
          </ul>
          <Button variant="outline" size="sm" disabled={items.length >= 12} onClick={() => change([...items, { id: Date.now(), value: "", label: "" }])}>+ Add statistic</Button>
        </div>
        <SaveBar label="Save statistics" busy={busy} status={status} dirty={dirty} discard={discard} />
      </form>
    </Section>
  );
});

// Same order as the home page, from top to bottom.
export default function AdminHome() {
  return (
    <>
      <PageHeader title="Home page">The company text, services and projects further down the home page are edited in their own tabs. <ViewPage to="/" /></PageHeader>
      <LogoSection />
      <HeroText />
      <Slider />
      <Stats />
    </>
  );
}
