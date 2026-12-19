import { clearAdminToken, getAdminToken, hasAdminSession } from "../api/adminSession";

const apiBase = (import.meta.env.VITE_API_BASE_URL || "/backend-api").replace(/\/$/, "");

// The order saved in the admin panel. Projects added since then come last.
function inSavedOrder(projects, order = []) {
  const place = ({ id }) => (order.includes(id) ? order.indexOf(id) : order.length);
  return [...projects].sort((a, b) => place(a) - place(b));
}

// Signed-in admins also get the hidden projects.
async function fetchContent(first) {
  const options = { cache: "no-store", signal: AbortSignal.timeout(6000) };
  if (!hasAdminSession()) return fetch(`${apiBase}/content`, options);
  const response = await fetch(`${apiBase}/admin/content`, { ...options, headers: { Authorization: `Bearer ${getAdminToken()}` } });
  // An old session is dropped when the site opens. Later on, the content already loaded is kept, so typed work is not lost.
  if (response.status !== 401 || !first) return response;
  clearAdminToken();
  return fetchContent();
}

// `projects` is what visitors see. `allProjects` is for the admin panel.
export async function loadContent({ first = false } = {}) {
  const [contentResponse, servicesResponse] = await Promise.all([
    fetchContent(first),
    fetch(`${apiBase}/services`, { cache: "no-store", signal: AbortSignal.timeout(6000) }),
  ]);
  if (![contentResponse, servicesResponse].every((response) => response.ok)) throw new Error("API unavailable");
  const [content, services] = await Promise.all([contentResponse.json(), servicesResponse.json()]);
  const company = content.company;
  const allProjects = inSavedOrder(content.projects, content.copy?.projectOrder);
  return {
    ...content,
    projects: allProjects.filter((project) => !project.hidden),
    allProjects,
    services,
    company,
    site: {
      name: company.brandName || company.name || "",
      tagline: company.tagline || "",
      addresses: company.contact?.offices?.map((office) => `${office.city}, ${office.country}`).filter(Boolean) || [],
      address: company.contact?.offices?.map((office) => `${office.city}, ${office.country}`).filter(Boolean).join(" · ") || "",
      phones: company.contact?.phones || [],
      emails: company.contact?.emails || [],
      phone: company.contact?.phones?.[0]?.number || "",
      mobile: company.contact?.phones?.[1]?.number || "",
      whatsapp: company.contact?.whatsapp || "",
      email: company.contact?.emails?.[0] || "",
    },
    editable: hasAdminSession() && content.storageAvailable && content.configured,
  };
}

// Sent when a change is refused because the admin's session has ended.
export const SIGN_IN_ENDED = "admin-sign-in-ended";

async function request(method, path, body, type) {
  let response;
  try {
    response = await fetch(`${apiBase}/${path}`, {
      method,
      body,
      headers: { Authorization: `Bearer ${getAdminToken()}`, ...(type && { "Content-Type": type }) },
    });
  } catch {
    throw new Error("Not saved: the website could not be reached. Check your internet connection, then try again.");
  }
  if (response.status === 401) {
    window.dispatchEvent(new Event(SIGN_IN_ENDED));
    throw new Error("Not saved: your session has ended. Sign in, then save again.");
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message ?? "Not saved. Please try again.");
  return result;
}

const send = (method, path, body, type) => request(method, `admin/content/${path}`, body, type);
const json = (method, path, value) => send(method, path, JSON.stringify(value), "application/json");
const serviceRequest = (method, id, value) =>
  request(method, `services${id ? `/${encodeURIComponent(id)}` : ""}`, value && JSON.stringify(value), value && "application/json");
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
export const setProjectHidden = (id, hidden) => json("PUT", `${project(id)}/visibility`, { hidden });
export const deleteProject = (id) => send("DELETE", project(id));
export const addProjectPhotos = (id, files) => uploadAll(`${project(id)}/photos`, files);
export const removeProjectPhoto = (id, url) => send("DELETE", `${project(id)}/photos/${mediaId(url)}`);
export const createService = (info) => serviceRequest("POST", null, info);
export const updateService = (id, info) => serviceRequest("PUT", id, info);
export const deleteService = (id) => serviceRequest("DELETE", id);
export const reorderServices = (ids) => serviceRequest("PUT", "order", { ids });
