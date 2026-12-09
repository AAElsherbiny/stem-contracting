import { useContent } from "../../content/ContentContext";
import { deleteProject } from "../../content/api";
import Blueprint from "../../components/ui/Blueprint";
import Button from "../../components/ui/Button";
import { categoryVariant } from "../../data/siteData";
import Status from "./Status";
import useSave from "./useSave";

export default function AdminProjects() {
  const { projects } = useContent();
  const editableProjects = projects.filter((project) => project.editable);
  const { save, busy, status } = useSave();

  function remove(p) {
    if (window.confirm(`Delete the project “${p.title}” and its photos?`)) {
      save(() => deleteProject(p.id), `“${p.title}” was deleted.`);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="title-md">Managed projects ({editableProjects.length})</h2>
        <Button to="/admin/projects/new">+ New project</Button>
      </div>
      <Status busy={busy} status={status} />

      {editableProjects.length ? (
        <ul className="mt-4 divide-y divide-line rounded border border-line">
          {editableProjects.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-4 p-4">
              <Blueprint variant={categoryVariant[p.category]} photo={p.photos[0]} label={p.title} className="h-16 w-24 rounded" />
              <div className="min-w-40 flex-1">
                <p className="text-body font-bold">{p.title}</p>
                <p className="text-[13px] leading-[22px] text-muted">
                  {p.category}{p.place && ` · ${p.place}`} · {p.photos.length ? `${p.photos.length} photo(s)` : "no photos yet"}
                </p>
              </div>
              <div className="flex gap-2">
                <Button to={`/admin/projects/${encodeURIComponent(p.id)}`} variant="outline" size="sm" aria-label={`Edit ${p.title}`}>Edit</Button>
                <Button variant="outline" size="sm" disabled={busy} onClick={() => remove(p)} aria-label={`Delete ${p.title}`}>Delete</Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-body mt-4 text-muted">No projects yet. Add your first one.</p>
      )}
    </>
  );
}
