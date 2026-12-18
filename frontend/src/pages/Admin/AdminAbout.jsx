import { useState } from "react";
import { useContent } from "../../content/ContentContext";
import { removeStoryPhoto, saveSite, setStoryPhoto } from "../../content/api";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import Status from "./Status";
import useSave from "./useSave";

const card = "rounded-2xl bg-white p-6 shadow-card md:p-8";

export default function AdminAbout() {
  const { company, copy, steps, story } = useContent();
  const [name, setName] = useState(company.name || "");
  const [tagline, setTagline] = useState(company.tagline || "");
  const [founded, setFounded] = useState(company.founded ? String(company.founded) : "");
  const [headquarters, setHeadquarters] = useState(company.headquarters || "");
  const [storyText, setStoryText] = useState(company.story || "");
  const [visionText, setVisionText] = useState(company.vision || "");
  const [mission, setMission] = useState(company.mission || "");
  const [values, setValues] = useState(() => (company.coreValues || []).map((value, id) => ({ ...value, key: id })));
  const [reasons, setReasons] = useState(() => (company.whyClientsChooseUs || []).map((text, id) => ({ key: id, text })));
  const [sectionLabels, setSectionLabels] = useState(() => ({
    ourStory: copy.ourStory || "Our story",
    vision: copy.vision || "Vision",
    mission: copy.mission || "Mission",
    coreValues: copy.coreValues || "Core values",
    whyChooseUs: copy.whyChooseUs || "Why clients choose us",
    ctaTitle: copy.aboutCtaTitle || company.tagline || company.name || "",
    projectsTitle: copy.aboutProjectsTitle || "Our projects",
  }));
  const { save, busy, status, setStatus } = useSave();

  function saveAbout(event) {
    event.preventDefault();
    const nextCompany = {
      ...company,
      name: name.trim(),
      tagline: tagline.trim(),
      founded: founded.trim() ? Number(founded) : null,
      headquarters: headquarters.trim(),
      story: storyText.trim(),
      vision: visionText.trim(),
      mission: mission.trim(),
      coreValues: values.map(({ key, ...value }) => ({ title: value.title.trim(), description: value.description.trim() })).filter((value) => value.title || value.description),
      whyClientsChooseUs: reasons.map((reason) => reason.text.trim()).filter(Boolean),
    };
    const nextCopy = {
      ...copy,
      heroText: copy.heroText ?? company.story ?? "",
      ourStory: sectionLabels.ourStory.trim(),
      vision: sectionLabels.vision.trim(),
      mission: sectionLabels.mission.trim(),
      coreValues: sectionLabels.coreValues.trim(),
      whyChooseUs: sectionLabels.whyChooseUs.trim(),
      aboutCtaTitle: sectionLabels.ctaTitle.trim(),
      aboutProjectsTitle: sectionLabels.projectsTitle.trim(),
    };
    save(() => saveSite({ company: nextCompany, copy: nextCopy, steps }), "About page content saved.");
  }

  function uploadStoryPhoto(slot, file) {
    if (file) save(() => setStoryPhoto(slot, file), "Story photo saved.");
  }

  const editValue = (key, property, text) => setValues((items) => items.map((item) => item.key === key ? { ...item, [property]: text } : item));
  const editReason = (key, text) => setReasons((items) => items.map((item) => item.key === key ? { ...item, text } : item));

  return <div className="space-y-8">
    <section className={card}>
      <h2 className="title-md">About page photos</h2>
      <p className="text-body mt-2 mb-6 text-muted">Manage the two photos beside the company story.</p>
      <div className="grid gap-6 sm:grid-cols-2">
        {["Large photo", "Small photo"].map((label, index) => <div key={label}>
          <p className="mb-2 text-[15px] font-bold">{label}</p>
          <div className="relative aspect-[3/2] overflow-hidden rounded border border-line bg-cream-50">
            {story[index] ? <img src={story[index]} alt={label} className="h-full w-full object-cover" /> : <p className="flex h-full items-center justify-center text-[13px] text-muted">No photo</p>}
          </div>
          <div className="mt-3 flex items-center gap-3">
            <label className="inline-flex h-11 cursor-pointer items-center rounded border border-ink px-6 text-[15px] font-bold hover:bg-cream-100">{story[index] ? "Replace" : "Upload"}<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" disabled={busy} onChange={(event) => { uploadStoryPhoto(index + 1, event.target.files?.[0]); event.target.value = ""; }} /></label>
            {story[index] && <Button variant="outline" size="sm" disabled={busy} onClick={() => save(() => removeStoryPhoto(index + 1), "Story photo removed.")}>Remove</Button>}
          </div>
        </div>)}
      </div>
      <Status busy={busy} status={status} />
    </section>

    <form className={`${card} space-y-8`} onSubmit={saveAbout}>
      <div>
        <h2 className="title-md">About page content</h2>
        <p className="text-body mt-2 text-muted">Edit the company introduction, vision, mission, values, and the text labels used on the About page.</p>
      </div>
      <section className="space-y-5">
        <h3 className="text-body font-bold">Company introduction</h3>
        <Field label="Company name" value={name} onChange={(event) => setName(event.target.value)} maxLength={160} />
        <Field label="Tagline" value={tagline} onChange={(event) => setTagline(event.target.value)} maxLength={200} />
        <div className="grid gap-5 md:grid-cols-2"><Field label="Founded" type="number" value={founded} onChange={(event) => setFounded(event.target.value)} /><Field label="Headquarters" value={headquarters} onChange={(event) => setHeadquarters(event.target.value)} maxLength={180} /></div>
        <Field as="textarea" label="Story text" value={storyText} onChange={(event) => setStoryText(event.target.value)} />
        <Field as="textarea" label="Our Story section heading" value={sectionLabels.ourStory} onChange={(event) => setSectionLabels({ ...sectionLabels, ourStory: event.target.value })} />
      </section>

      <section className="space-y-5 border-t border-line pt-6">
        <h3 className="text-body font-bold">Vision and mission</h3>
        <Field as="textarea" label="Vision" value={visionText} onChange={(event) => setVisionText(event.target.value)} />
        <Field as="textarea" label="Vision section heading" value={sectionLabels.vision} onChange={(event) => setSectionLabels({ ...sectionLabels, vision: event.target.value })} />
        <Field as="textarea" label="Mission" value={mission} onChange={(event) => setMission(event.target.value)} />
        <Field as="textarea" label="Mission section heading" value={sectionLabels.mission} onChange={(event) => setSectionLabels({ ...sectionLabels, mission: event.target.value })} />
      </section>

      <section className="space-y-5 border-t border-line pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-body font-bold">Core values</h3><Field className="mt-3" label="Section heading" value={sectionLabels.coreValues} onChange={(event) => setSectionLabels({ ...sectionLabels, coreValues: event.target.value })} /></div><Button type="button" variant="outline" onClick={() => setValues([...values, { key: Date.now(), title: "", description: "" }])}>+ Add value</Button></div>
        {values.map((value) => <div key={value.key} className="grid gap-3 rounded border border-line p-4 md:grid-cols-[1fr_2fr_auto]">
          <Field label="Value title" value={value.title} onChange={(event) => editValue(value.key, "title", event.target.value)} />
          <Field as="textarea" label="Description" value={value.description} onChange={(event) => editValue(value.key, "description", event.target.value)} />
          <Button type="button" variant="outline" size="sm" onClick={() => setValues(values.filter((item) => item.key !== value.key))}>Remove</Button>
        </div>)}
      </section>

      <section className="space-y-5 border-t border-line pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-body font-bold">Why clients choose us</h3><Field className="mt-3" label="Section heading" value={sectionLabels.whyChooseUs} onChange={(event) => setSectionLabels({ ...sectionLabels, whyChooseUs: event.target.value })} /></div><Button type="button" variant="outline" onClick={() => setReasons([...reasons, { key: Date.now(), text: "" }])}>+ Add reason</Button></div>
        {reasons.map((reason, index) => <div key={reason.key} className="flex flex-wrap items-end gap-3"><Field className="min-w-64 flex-1" label={`Reason ${index + 1}`} as="textarea" value={reason.text} onChange={(event) => editReason(reason.key, event.target.value)} /><Button type="button" variant="outline" size="sm" onClick={() => setReasons(reasons.filter((item) => item.key !== reason.key))}>Remove</Button></div>)}
      </section>

      <section className="grid gap-5 border-t border-line pt-6 md:grid-cols-2">
        <Field as="textarea" label="About page call to action heading" value={sectionLabels.ctaTitle} onChange={(event) => setSectionLabels({ ...sectionLabels, ctaTitle: event.target.value })} />
        <Field label="Projects section heading" value={sectionLabels.projectsTitle} onChange={(event) => setSectionLabels({ ...sectionLabels, projectsTitle: event.target.value })} />
      </section>
      <div className="flex items-center gap-4"><Button type="submit" disabled={busy}>Save About page</Button><Status busy={busy} status={status} /></div>
    </form>
  </div>;
}
