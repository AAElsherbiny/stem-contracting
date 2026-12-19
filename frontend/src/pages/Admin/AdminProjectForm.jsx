import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useContent } from "../../content/ContentContext";
import { addProjectPhotos, createProject, deleteProject, removeProjectPhoto, updateProject } from "../../content/api";
import Field from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import PhotoGrid, { checkFiles } from "./PhotoGrid";
import PageHeader from "../../components/ui/PageHeader";
import Section, { SaveBar, narrow } from "./Section";
import { useUnsaved } from "./unsaved";
import useSave from "./useSave";
import ViewPage from "./ViewPage";

const NEW_CATEGORY = "__new__";

export default function AdminProjectForm() {
  const { id } = useParams();
  const { allProjects } = useContent();
  const project = allProjects.find((p) => p.id === id && p.editable);

  if (id && !project) {
    return <p className="wrap text-body py-12">Project not found. <Link to="/admin/projects" className="font-bold underline">Back to all projects</Link></p>;
  }
  return <Form key={id ?? "new"} project={project} />;
}

// Photo changes are previewed at once and written only when the form is saved.
function Form({ project }) {
  const navigate = useNavigate();
  const { save, busy, status, setStatus } = useSave();
  const [added, setAdded] = useState([]); // { file, url }
  const [removed, setRemoved] = useState([]); // saved photo URLs

  const [edited, setEdited] = useState(false);
  const dirty = edited || added.length > 0 || removed.length > 0;
  const leave = useUnsaved(dirty);

  const { allProjects } = useContent();
  const categories = [...new Set(allProjects.map((p) => p.category).filter(Boolean))].sort();
  const [category, setCategory] = useState(project?.category ?? categories[0] ?? NEW_CATEGORY);
  const addingCategory = category === NEW_CATEGORY;

  const kept = (project?.photos ?? []).filter((url) => !removed.includes(url));
  const photos = [...kept, ...added.map((a) => a.url)];

  const previews = useRef(added);
  previews.current = added;
  useEffect(() => () => previews.current.forEach((a) => URL.revokeObjectURL(a.url)), []);

  function add(files) {
    const { good, problem } = checkFiles(files);
    setAdded((now) => [...now, ...good.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
    setStatus(problem ? { error: true, text: problem } : null);
  }

  function remove(url) {
    if (added.some((a) => a.url === url)) {
      URL.revokeObjectURL(url);
      setAdded(added.filter((a) => a.url !== url));
    } else {
      setRemoved([...removed, url]);
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const info = Object.fromEntries(f);
    info.highlights = info.highlights.split("\n").map((h) => h.trim()).filter(Boolean);

    if (!photos.length) {
      return setStatus({ error: true, text: "Add at least one photo." });
    }

    const files = added.map((a) => a.file);
    const ok = await save(async () => {
      if (project) {
        await updateProject(project.id, info);
        // Each change is dropped from the pending list once written, so a retry does not repeat it.
        for (const a of added) {
          await addProjectPhotos(project.id, [a.file]);
          setAdded((now) => now.filter((x) => x !== a));
          URL.revokeObjectURL(a.url);
        }
        for (const url of removed) {
          await removeProjectPhoto(project.id, url);
          setRemoved((now) => now.filter((x) => x !== url));
        }
      } else {
        const { id } = await createProject(info);
        try {
          await addProjectPhotos(id, files);
        } catch (error) {
          await deleteProject(id); // never leave a half-created project behind
          throw error;
        }
      }
    });
    if (ok) {
      leave();
      navigate("/admin/projects");
    }
  }

  // Same order as the project's public page.
  return (
    <>
      <PageHeader title={project?.title || "New project"}>{project ? <>Nothing changes, including photos, until you select Save changes. {project.hidden ? <strong className="text-ink">This project is hidden from the website.</strong> : <ViewPage to={`/projects/${encodeURIComponent(project.id)}`} />}</> : "It appears on the website as soon as you publish it."}</PageHeader>
      <form onSubmit={onSubmit} onChange={(e) => { if (e.target.type !== "file") setEdited(true); }}>
        <Section title="Title">
          <div className={narrow}>
            <Field label="Project name" name="title" defaultValue={project?.title} maxLength={160} required />
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-6">
                <Field label="Category" as="select" name={addingCategory ? undefined : "category"} value={category} onChange={(e) => setCategory(e.target.value)}>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  <option value={NEW_CATEGORY}>+ Add new category…</option>
                </Field>
                {addingCategory && <Field label="New category name" name="category" maxLength={100} required autoFocus />}
              </div>
              <Field label="Location (optional)" name="place" defaultValue={project?.place} maxLength={180} />
            </div>
          </div>
        </Section>

        <Section title={`Photos (${photos.length})`} note="At least one is required. The first is the cover.">
          <PhotoGrid photos={photos} onAdd={add} onRemove={remove} disabled={busy} />
        </Section>

        <Section title="Overview">
          <div className={narrow}>
            <Field label="Overview (optional)" as="textarea" name="overview" defaultValue={project?.overview} maxLength={4000} className="[&_textarea]:min-h-[130px]" />
            <Field label="Scope of work" as="textarea" name="text" defaultValue={project?.text} maxLength={4000} required />
            <Field label="Highlights (optional, one per line)" as="textarea" name="highlights" defaultValue={project?.highlights.join("\n")} placeholder={"312 units\n4,500 m² retail"} />
          </div>
        </Section>

        <Section title="At a glance">
          <div className={narrow}>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Client (optional)" name="client" defaultValue={project?.client} maxLength={180} />
              <Field label="Duration (optional)" name="duration" defaultValue={project?.duration} maxLength={80} placeholder="e.g. 8 months" />
            </div>
          </div>
        </Section>
        <SaveBar sticky label={project ? "Save changes" : "Publish project"} busy={busy} status={status} dirty={dirty}>
          <Button to="/admin/projects" variant="outline">Cancel</Button>
        </SaveBar>
      </form>
    </>
  );
}
