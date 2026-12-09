import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { loadContent } from "./api";

const ContentContext = createContext(null);

// Loads everything stored in data/ once; admin pages call refresh() after each change.
export function ContentProvider({ children }) {
  const [content, setContent] = useState(null);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => setContent(await loadContent()), []);
  useEffect(() => {
    refresh().catch(() => setFailed(true));
  }, [refresh]);

  if (failed) return <p role="alert" className="p-8">The site content could not be loaded. Please reload the page.</p>;
  if (!content) return null;
  return <ContentContext.Provider value={{ ...content, refresh }}>{children}</ContentContext.Provider>;
}

export const useContent = () => useContext(ContentContext);
