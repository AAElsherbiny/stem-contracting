import { saveAdminToken } from "./adminSession";

const apiBase = (import.meta.env.VITE_API_BASE_URL || "/backend-api").replace(/\/$/, "");

export async function signIn(email, password) {
  let response;
  try {
    response = await fetch(`${apiBase}/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new Error("The website could not be reached. Check your internet connection, then try again.");
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || "Sign-in failed.");
  saveAdminToken(result.token);
}
