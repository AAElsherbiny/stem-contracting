import { useState } from "react";
import { signIn } from "../../api/adminAuth";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";

export default function SignInForm({ onDone }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError("");
    try {
      await signIn(values.email, values.password);
      form.reset();
      await onDone();
    } catch (reason) {
      setError(reason.message || "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <Field label="Email" name="email" type="email" autoComplete="username" required />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      {error && <p role="alert" className="text-[15px] leading-[26px] font-bold text-red-700">{error}</p>}
      <Button type="submit" disabled={busy} className="w-full">{busy ? "Signing in…" : "Sign in"}</Button>
    </form>
  );
}
