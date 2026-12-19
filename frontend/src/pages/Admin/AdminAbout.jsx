import { useState } from "react";
import { useContent } from "../../content/ContentContext";
import { removeStoryPhoto, saveSite, setStoryPhoto } from "../../content/api";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import PageHeader from "../../components/ui/PageHeader";
import PhotoSlot from "./PhotoSlot";
import Section, { SaveBar, card, narrow } from "./Section";
import Status from "./Status";
import { useDraft, withDiscard } from "./unsaved";
import useSave from "./useSave";
import ViewPage from "./ViewPage";

export default withDiscard(function AdminAbout({ discard }) {
  const { company, copy, story } = useContent();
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
  const { save, busy, status } = useSave();
  const photoSaver = useSave();
  const { dirty, markSaved } = useDraft([name, tagline, founded, headquarters, storyText, visionText, mission, values, reasons, sectionLabels]);

  async function saveAbout(event) {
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
    if (await save(() => saveSite({ company: nextCompany, copy: nextCopy }), "About page content saved.")) markSaved();
  }

  const editValue = (key, property, text) => setValues((items) => items.map((item) => item.key === key ? { ...item, [property]: text } : item));
  const editReason = (key, text) => setReasons((items) => items.map((item) => item.key === key ? { ...item, text } : item));
  const heading = (key, label = "Section heading") => (
    <Field label={label} value={sectionLabels[key]} onChange={(event) => setSectionLabels({ ...sectionLabels, [key]: event.target.value })} maxLength={160} />
  );

  // Same order as the About page, from top to bottom.
  return (
    <>
      <PageHeader title="About">In the same order as the About page. Select Save About page to save text. Photos are saved as soon as you choose them. <ViewPage to="/about" /></PageHeader>
      <form onSubmit={saveAbout}>
        <Section title="Page title">
          <div className={narrow}>
            <Field label="Company name" value={name} onChange={(event) => setName(event.target.value)} maxLength={160} required />
            <Field label="Tagline" value={tagline} onChange={(event) => setTagline(event.target.value)} maxLength={200} />
          </div>
        </Section>

        <Section title="Our story" note="The large photo is on the About page and the home page. The small photo is only on the home page.">
          <div className={narrow}>
            {heading("ourStory")}
            <Field as="textarea" label="Text" value={storyText} onChange={(event) => setStoryText(event.target.value)} className="[&_textarea]:min-h-[130px]" />
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Founded" type="number" value={founded} onChange={(event) => setFounded(event.target.value)} />
              <Field label="Headquarters" value={headquarters} onChange={(event) => setHeadquarters(event.target.value)} maxLength={180} />
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {["Large photo", "Small photo"].map((title, i) => (
                <PhotoSlot key={title} title={title} photo={story[i]} saver={photoSaver} onUpload={(file) => setStoryPhoto(i + 1, file)} onRemove={() => removeStoryPhoto(i + 1)} />
              ))}
            </div>
          </div>
          <Status busy={photoSaver.busy} status={photoSaver.status} />
        </Section>

        <Section title="Vision and mission">
          <div className="grid gap-10 md:grid-cols-2">
            <div className="space-y-6">
              {heading("vision", "Vision heading")}
              <Field as="textarea" label="Vision text" value={visionText} onChange={(event) => setVisionText(event.target.value)} className="[&_textarea]:min-h-[160px]" />
            </div>
            <div className="space-y-6">
              {heading("mission", "Mission heading")}
              <Field as="textarea" label="Mission text" value={mission} onChange={(event) => setMission(event.target.value)} className="[&_textarea]:min-h-[160px]" />
            </div>
          </div>
        </Section>

        <Section title="Core values">
          <div className={narrow}>{heading("coreValues")}</div>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((value, i) => (
              <li key={value.key} className={`${card} space-y-4`}>
                <Field label="Title" value={value.title} onChange={(event) => editValue(value.key, "title", event.target.value)} />
                <Field as="textarea" label="Description" value={value.description} onChange={(event) => editValue(value.key, "description", event.target.value)} />
                <Button variant="outline" size="sm" aria-label={`Remove value ${i + 1}`} onClick={() => setValues(values.filter((item) => item.key !== value.key))}>Remove</Button>
              </li>
            ))}
          </ul>
          <Button variant="outline" size="sm" className="mt-6" onClick={() => setValues([...values, { key: Date.now(), title: "", description: "" }])}>+ Add value</Button>
        </Section>

        <Section title="Why clients choose us">
          <div className={narrow}>
            {heading("whyChooseUs")}
            {reasons.map((reason, i) => (
              <div key={reason.key} className="grid items-end gap-3 sm:grid-cols-[1fr_auto]">
                <Field label={`Reason ${i + 1}`} value={reason.text} onChange={(event) => editReason(reason.key, event.target.value)} />
                <Button variant="outline" size="sm" className="justify-self-start" aria-label={`Remove reason ${i + 1}`} onClick={() => setReasons(reasons.filter((item) => item.key !== reason.key))}>Remove</Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => setReasons([...reasons, { key: Date.now(), text: "" }])}>+ Add reason</Button>
          </div>
        </Section>

        <Section title="Our projects" note="The first four projects that are not hidden are shown here. Change them in the Projects tab.">
          <div className={narrow}>{heading("projectsTitle")}</div>
        </Section>

        <Section title="Closing message" note="The large line above the “Contact us” button.">
          <div className={narrow}>{heading("ctaTitle", "Heading")}</div>
        </Section>
        <SaveBar sticky label="Save About page" busy={busy} status={status} dirty={dirty} discard={discard} />
      </form>
    </>
  );
});
