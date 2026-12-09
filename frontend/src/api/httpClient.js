const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/backend-api").replace(/\/$/, "");

export async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
    });
  } catch {
    throw new Error("Could not reach the server. Please try again later.");
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || payload.error || "The request could not be completed.");
    error.status = response.status;
    error.fields = payload.errors || {};
    throw error;
  }
  return payload;
}
