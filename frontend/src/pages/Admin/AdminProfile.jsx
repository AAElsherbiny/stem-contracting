import { useContent } from "../../content/ContentContext";
import { removeProfile, setProfile } from "../../content/api";
import Button from "../../components/ui/Button";
import Status from "./Status";
import useSave from "./useSave";

export default function AdminProfile() {
  const { profile } = useContent();
  const { save, busy, status } = useSave();

  function upload(file) {
    if (file) save(() => setProfile(file), "STEM profile PDF uploaded.");
  }

  return <section className="rounded-2xl bg-white p-6 shadow-card md:p-8">
    <h2 className="title-md">STEM profile</h2>
    <p className="text-body mt-2 mb-6 text-muted">Upload the company profile PDF shown from the site navigation. Uploading a new PDF replaces the current one.</p>
    {profile ? <a className="mb-4 block text-body font-bold text-gold-700 underline" href={profile} target="_blank" rel="noreferrer">Open current STEM profile PDF</a> : <p className="mb-4 text-body text-muted">No STEM profile PDF uploaded yet.</p>}
    <div className="flex flex-wrap items-center gap-4">
      <label className="inline-flex h-11 cursor-pointer items-center rounded border border-ink px-6 text-[15px] font-bold hover:bg-cream-100">
        {profile ? "Replace PDF" : "Upload PDF"}
        <input className="sr-only" type="file" accept="application/pdf,.pdf" disabled={busy} onChange={(event) => { upload(event.target.files?.[0]); event.target.value = ""; }} />
      </label>
      <Button variant="outline" disabled={busy || !profile} onClick={() => save(() => removeProfile(profile), "STEM profile PDF removed.")}>Remove PDF</Button>
      <Status busy={busy} status={status} />
    </div>
  </section>;
}
