import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { loadContent } from "./api";

const ContentContext = createContext(null);

// Loads published API content once; admin pages call refresh() after each change.
export function ContentProvider({ children }) {
  const [content, setContent] = useState(null);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => setContent(await loadContent()), []);
  useEffect(() => {
    refresh().catch(() => setFailed(true));
  }, [refresh]);

  if (failed) return <main role="alert" className="wrap py-16">The site content could not be loaded. Check that the frontend server is running, then reload.</main>;
  if (!content) return <main role="status" aria-live="polite" className="wrap py-16">Loading STEM Contracting…</main>;
  return <ContentContext.Provider value={{ ...content, refresh }}>{children}</ContentContext.Provider>;
}

export const useContent = () => useContext(ContentContext);
