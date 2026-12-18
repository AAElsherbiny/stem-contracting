import { useState } from "react";
import { useContent } from "../../content/ContentContext";
import { saveSite } from "../../content/api";
import Button from "../../components/ui/Button";
import Status from "./Status";
import useSave from "./useSave";

const editor = "min-h-[320px] w-full rounded border border-line bg-white p-4 font-mono text-sm leading-6";

export default function AdminSiteContent() {
  const { company, copy, steps } = useContent();
  const [companyText, setCompanyText] = useState(() => JSON.stringify(company, null, 2));
  const [copyText, setCopyText] = useState(() => JSON.stringify(copy, null, 2));
  const [stepsText, setStepsText] = useState(() => JSON.stringify(steps, null, 2));
  const { save, busy, status, setStatus } = useSave();

  async function submit(event) {
    event.preventDefault();
    let value;
    try {
      const parsedCopy = JSON.parse(copyText);
      const parsedCompany = JSON.parse(companyText);
      value = { company: parsedCompany, copy: parsedCopy, steps: JSON.parse(stepsText) };
      if (!value.company || Array.isArray(value.company) || !value.copy || Array.isArray(value.copy) || !Array.isArray(value.steps)) throw new Error("Company and copy must be JSON objects, and steps must be a JSON array.");
    } catch (error) {
      setStatus({ error: true, text: `Check the JSON format: ${error.message}` });
      return;
    }
    await save(() => saveSite(value), "Site content saved.");
  }

  return <form onSubmit={submit} className="space-y-8">
    <div><h2 className="title-md">Site-wide content</h2><p className="text-body mt-2 text-muted">Edit the company profile, component text, and the “How we work” steps. Use valid JSON; save publishes the changes across the site.</p></div>
    <section className="space-y-3 rounded-2xl bg-white p-6 shadow-card md:p-8"><label htmlFor="company-json" className="text-body font-bold">Company profile JSON</label><p className="text-sm text-muted">Company introduction, story, vision, mission, values, and About page labels are editable in the About admin tab. Use this editor for other profile data.</p><textarea id="company-json" className={editor} spellCheck="false" value={companyText} onChange={(event) => setCompanyText(event.target.value)} /></section>
    <section className="space-y-3 rounded-2xl bg-white p-6 shadow-card md:p-8"><label htmlFor="copy-json" className="text-body font-bold">Component text JSON</label><p className="text-sm text-muted">Edit these keys: heroExplore, requestQuote, ourStory, howWeWorkTitle, howWeWorkIntro, whatWeDoTitle, whatWeDoIntro, allServices, featuredProjectsTitle, allProjects, ctaTitle, ctaText, servicesTitle, servicesIntro, projectsTitle, projectsIntro, contactTitle, contactIntro, contactInformation, formName, formEmail, formPhone, formService, formMessage, chooseService, formSubmit, formSending, formSuccess, vision, mission, coreValues, whyChooseUs, footerExplore, footerServices, footerCivil, footerElectrical, nav.home, nav.services, nav.projects, nav.about, nav.contact, projectOverview, scopeOfWork, discussProject, atAGlance. Add the values you want to change; omitted values keep their defaults.</p><textarea id="copy-json" className={editor} spellCheck="false" value={copyText} onChange={(event) => setCopyText(event.target.value)} /></section>
    <section className="space-y-3 rounded-2xl bg-white p-6 shadow-card md:p-8"><label htmlFor="steps-json" className="text-body font-bold">How we work steps JSON</label><textarea id="steps-json" className={`${editor} min-h-48`} spellCheck="false" value={stepsText} onChange={(event) => setStepsText(event.target.value)} /></section>
    <div className="flex items-center gap-4"><Button type="submit" disabled={busy}>Save site content</Button><Status busy={busy} status={status} /></div>
  </form>;
}
