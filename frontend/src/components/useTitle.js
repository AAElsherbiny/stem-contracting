import { useEffect } from "react";

const SITE = "STEM Contracting";

// Names the browser tab, so open tabs, history and search results can be told apart.
export default function useTitle(title) {
  useEffect(() => {
    const capitalized = title?.replace(/(^|\s)\p{Ll}/gu, (letter) => letter.toUpperCase()); // like the page titles
    document.title = title ? `${capitalized} | ${SITE}` : SITE;
    return () => { document.title = SITE; };
  }, [title]);
}
