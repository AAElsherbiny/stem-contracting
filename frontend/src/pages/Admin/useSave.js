import { useState } from "react";
import { useContent } from "../../content/ContentContext";

// Runs a change, reloads the content and reports the outcome.
export default function useSave() {
  const { refresh } = useContent();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null); // { error, text }

  async function save(action, done = "Saved.") {
    setBusy(true);
    setStatus(null);
    let ok = true;
    try {
      await action();
      setStatus({ text: done });
    } catch (e) {
      ok = false;
      setStatus({ error: true, text: e.message });
    }
    await refresh().catch(() => {});
    setBusy(false);
    return ok;
  }

  return { save, busy, status, setStatus };
}
