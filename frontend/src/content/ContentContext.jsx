import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Button from "../components/ui/Button";
import { loadContent } from "./api";

const ContentContext = createContext(null);

// Loads published API content once; admin pages call refresh() after each change.
export function ContentProvider({ children }) {
  const [content, setContent] = useState(null);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async (options) => setContent(await loadContent(options)), []);
  const start = useCallback(() => {
    setFailed(false);
    refresh({ first: true }).catch(() => setFailed(true));
  }, [refresh]);
  useEffect(start, [start]);

  if (failed) {
    return (
      <main role="alert" className="wrap py-16">
        <h1 className="title-lg">The website could not be loaded</h1>
        <p className="text-body mt-4 mb-6 text-muted">Check your internet connection, then try again.</p>
        <Button onClick={start}>Try again</Button>
      </main>
    );
  }
  if (!content) return <main role="status" aria-live="polite" className="wrap py-16">Loading STEM Contracting…</main>;
  return <ContentContext.Provider value={{ ...content, refresh }}>{children}</ContentContext.Provider>;
}

export const useContent = () => useContext(ContentContext);
