import { getAdminToken, hasAdminSession } from "../api/adminSession";

const apiBase = (import.meta.env.VITE_API_BASE_URL || "/backend-api").replace(/\/$/, "");

export async function loadContent() {
  const [contentResponse, servicesResponse, companyResponse] = await Promise.all([
    fetch(`${apiBase}/content`, { cache: "no-store", signal: AbortSignal.timeout(6000) }),
    fetch(`${apiBase}/services`, { cache: "no-store", signal: AbortSignal.timeout(6000) }),
    fetch(`${apiBase}/company`, { cache: "no-store", signal: AbortSignal.timeout(6000) }),
  ]);
  if (![contentResponse, servicesResponse, companyResponse].every((response) => response.ok)) throw new Error("API unavailable");
  const [content, services, company] = await Promise.all([contentResponse.json(), servicesResponse.json(), companyResponse.json()]);
  return {
    ...content,
    services,
    company,
    site: {
      name: company.brandName || company.name || "",
      tagline: company.tagline || "",
      address: company.contact?.offices?.map((office) => `${office.city}, ${office.country}`).join(" · ") || "",
      phone: company.contact?.phones?.[0]?.number || "",
      mobile: company.contact?.phones?.[1]?.number || "",
      whatsapp: "",
      email: company.contact?.emails?.[0] || "",
    },
    editable: hasAdminSession() && content.storageAvailable && content.configured,
  };
}

async function send(method, path, body, type) {
  const token = getAdminToken();
  if (!token) throw new Error("Sign in to edit site content.");
  const response = await fetch(`${apiBase}/admin/content/${path}`, {
    method,
    body,
    headers: { Authorization: `Bearer ${token}`, ...(type && { "Content-Type": type }) },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message ?? result.error ?? "Could not save the change.");
  return result;
}

const json = (method, path, value) => send(method, path, JSON.stringify(value), "application/json");
const upload = (method, path, file) => send(method, path, file, file.type);
const mediaId = (url) => {
  try { return new URL(url, window.location.href).pathname.split("/").pop(); }
  catch { return String(url).split("?")[0].split("/").pop(); }
};
const project = (id) => `projects/${encodeURIComponent(id)}`;

async function uploadAll(path, files) {
  for (const file of files) await upload("POST", path, file);
}

export const addSliderPhotos = (files) => uploadAll("slider", files);
export const removeSliderPhoto = (url) => send("DELETE", `slider/${mediaId(url)}`);
export const setStoryPhoto = (slot, file) => upload("PUT", `story/${slot}`, file);
export async function removeStoryPhoto(slot) {
  const response = await fetch(`${apiBase}/content`, { cache: "no-store" });
  if (!response.ok) throw new Error("Could not load site content.");
  const content = await response.json();
  const url = content.story?.[slot - 1];
  if (url) await send("DELETE", `story/${slot}/${mediaId(url)}`);
}
export const saveStats = (stats) => json("PUT", "stats", stats);

export const createProject = (info) => json("POST", "projects", info);
export const updateProject = (id, info) => json("PUT", project(id), info);
export const deleteProject = (id) => send("DELETE", project(id));
export const addProjectPhotos = (id, files) => uploadAll(`${project(id)}/photos`, files);
export const removeProjectPhoto = (id, url) => send("DELETE", `${project(id)}/photos/${mediaId(url)}`);
