import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Field from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import { signIn } from "../../api/adminAuth";
import { useContent } from "../../content/ContentContext";

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { refresh } = useContent();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      await signIn(values.email, values.password);
      navigate(location.state?.from || "/admin/home", { replace: true });
      refresh().catch(() => {});
    } catch (reason) {
      setError(reason.message || "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="wrap py-16">
      <form onSubmit={submit} className="mx-auto max-w-md space-y-6 rounded-2xl bg-white p-8 shadow-card">
        <h1 className="title-lg">Admin sign in</h1>
        <Field label="Email" name="email" type="email" autoComplete="username" required />
        <Field label="Password" name="password" type="password" autoComplete="current-password" required />
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <Button type="submit" disabled={busy} className="w-full">{busy ? "Signing in…" : "Sign in"}</Button>
        <Link to="/" className="block text-center text-sm text-gold-700 underline">Return to the website</Link>
      </form>
    </section>
  );
}
