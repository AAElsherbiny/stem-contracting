import { getAdminToken, hasAdminSession } from "../api/adminSession";

const apiBase = (import.meta.env.VITE_API_BASE_URL || "/backend-api").replace(/\/$/, "");

// The order saved in the admin panel. Projects added since then come last.
function inSavedOrder(projects, order = []) {
  const place = ({ id }) => (order.includes(id) ? order.indexOf(id) : order.length);
  return [...projects].sort((a, b) => place(a) - place(b));
}

export async function loadContent() {
  const [contentResponse, servicesResponse] = await Promise.all([
    fetch(`${apiBase}/content`, { cache: "no-store", signal: AbortSignal.timeout(6000) }),
    fetch(`${apiBase}/services`, { cache: "no-store", signal: AbortSignal.timeout(6000) }),
  ]);
  if (![contentResponse, servicesResponse].every((response) => response.ok)) throw new Error("API unavailable");
  const [content, services] = await Promise.all([contentResponse.json(), servicesResponse.json()]);
  const company = content.company;
  return {
    ...content,
    projects: inSavedOrder(content.projects, content.copy?.projectOrder),
    services,
    company,
    site: {
      name: company.brandName || company.name || "",
      tagline: company.tagline || "",
      offices: company.contact?.offices || [],
      addresses: company.contact?.offices?.map((office) => `${office.city}, ${office.country}`).filter(Boolean) || [],
      address: company.contact?.offices?.map((office) => `${office.city}, ${office.country}`).filter(Boolean).join(" · ") || "",
      phones: company.contact?.phones || [],
      emails: company.contact?.emails || [],
      phone: company.contact?.phones?.[0]?.number || "",
      mobile: company.contact?.phones?.[1]?.number || "",
      whatsapp: company.contact?.whatsapp || "",
      website: company.contact?.website || "",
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
async function serviceRequest(method, id, value) {
  const token = getAdminToken();
  if (!token) throw new Error("Sign in to edit site content.");
  const response = await fetch(`${apiBase}/services${id ? `/${encodeURIComponent(id)}` : ""}`, {
    method, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    ...(value && { body: JSON.stringify(value) }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message ?? result.error ?? "Could not save the service.");
  return result;
}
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
export const addServiceCategoryPhoto = (category, file) => upload("POST", `service-categories/${encodeURIComponent(category)}/photos`, file);
export const removeServiceCategoryPhoto = (category, url) => send("DELETE", `service-categories/${encodeURIComponent(category)}/photos/${mediaId(url)}`);
export async function removeStoryPhoto(slot) {
  const response = await fetch(`${apiBase}/content`, { cache: "no-store" });
  if (!response.ok) throw new Error("Could not load site content.");
  const content = await response.json();
  const url = content.story?.[slot - 1];
  if (url) await send("DELETE", `story/${slot}/${mediaId(url)}`);
}
export const saveStats = (stats) => json("PUT", "stats", stats);
export const saveSite = (site) => json("PUT", "site", site);
export const setLogo = (file) => upload("POST", "logo", file);
export const removeLogo = (url) => send("DELETE", `logo/${mediaId(url)}`);
export const setProfile = (file) => upload("POST", "profile", file);
export const removeProfile = (url) => send("DELETE", `profile/${mediaId(url)}`);

export const createProject = (info) => json("POST", "projects", info);
export const updateProject = (id, info) => json("PUT", project(id), info);
export const deleteProject = (id) => send("DELETE", project(id));
export const addProjectPhotos = (id, files) => uploadAll(`${project(id)}/photos`, files);
export const removeProjectPhoto = (id, url) => send("DELETE", `${project(id)}/photos/${mediaId(url)}`);
export const createService = (info) => serviceRequest("POST", null, info);
export const updateService = (id, info) => serviceRequest("PUT", id, info);
export const deleteService = (id) => serviceRequest("DELETE", id);
export const reorderServices = (ids) => serviceRequest("PUT", "order", { ids });
