import { useContent } from "../../content/ContentContext";
import { removeProfile, setProfile } from "../../content/api";
import Button from "../../components/ui/Button";
import PageHeader from "../../components/ui/PageHeader";
import { FilePicker } from "./PhotoGrid";
import { uploadButton } from "./PhotoSlot";
import Section from "./Section";
import Status from "./Status";
import useSave from "./useSave";

export default function AdminProfile() {
  const { profile } = useContent();
  const { save, busy, status } = useSave();

  return (
    <>
      <PageHeader title="STEM Profile">The company profile PDF, opened from the site menu.</PageHeader>
      <Section title="Profile PDF" note={profile ? "Uploading a new PDF replaces the current one." : "No PDF uploaded yet."}>
        {profile && <a className="text-body mb-6 inline-block font-bold text-gold-700 underline hover:text-ink" href={profile} target="_blank" rel="noreferrer">Open the current PDF</a>}
        <div className="flex flex-wrap gap-3">
          <FilePicker accept="application/pdf,.pdf" onFiles={([file]) => save(() => setProfile(file), "Profile PDF saved.")} disabled={busy} className={uploadButton}>{profile ? "Replace PDF" : "Upload PDF"}</FilePicker>
          {profile && <Button variant="outline" size="sm" disabled={busy} onClick={() => save(() => removeProfile(profile), "Profile PDF removed.")}>Remove PDF</Button>}
        </div>
        <Status busy={busy} status={status} />
      </Section>
    </>
  );
}
