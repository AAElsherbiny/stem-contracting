const base = import.meta.env.BASE_URL;

export async function loadContent() {
  try {
    const res = await fetch(`${base}api/content`, { cache: "no-store" });
    if (res.ok) return { ...(await res.json()), editable: true };
  } catch {
    // Static hosting has no API; use the snapshot written by `npm run build`.
  }
  const res = await fetch(`${base}content.json`);
  return { ...(await res.json()), editable: false };
}

async function send(method, path, body, type) {
  const res = await fetch(`${base}api/${path}`, {
    method,
    body,
    headers: { "X-Admin": "1", ...(type && { "Content-Type": type }) },
  });
  const result = await res.json().catch(() => ({}));
  if (!res.ok || !("ok" in result || "id" in result)) {
    throw new Error(result.error ?? "Could not save. Editing needs the site to run with `npm run dev` or `npm run preview`.");
  }
  return result;
}

const json = (method, path, value) => send(method, path, JSON.stringify(value), "application/json");
const upload = (method, path, file) => send(method, path, file, file.type);
const fileName = (url) => url.split("?")[0].split("/").pop(); // already URL-encoded
const project = (id) => `projects/${encodeURIComponent(id)}`;

// Uploads one at a time so the numbering follows the order the pictures were picked.
async function uploadAll(path, files) {
  for (const file of files) await upload("POST", path, file);
}

export const addSliderPhotos = (files) => uploadAll("slider", files);
export const removeSliderPhoto = (url) => send("DELETE", `slider/${fileName(url)}`);
export const setStoryPhoto = (slot, file) => upload("PUT", `story/${slot}`, file);
export const removeStoryPhoto = (slot) => send("DELETE", `story/${slot}`);
export const saveStats = (stats) => json("PUT", "stats", stats);

export const createProject = (info) => json("POST", "projects", info);
export const updateProject = (id, info) => json("PUT", project(id), info);
export const deleteProject = (id) => send("DELETE", project(id));
export const addProjectPhotos = (id, files) => uploadAll(`${project(id)}/photos`, files);
export const removeProjectPhoto = (id, url) => send("DELETE", `${project(id)}/photos/${fileName(url)}`);
