import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { useBlocker } from "react-router-dom";

const UnsavedContext = createContext(null);
const QUESTION = "You have unsaved changes. Leave without saving them?";

// Asks before unsaved work is lost: changing tab, going back, or closing the page.
export function UnsavedProvider({ children }) {
  const forms = useRef(new Set());
  const blocker = useBlocker(useCallback(
    ({ currentLocation, nextLocation }) => forms.current.size > 0 && currentLocation.pathname !== nextLocation.pathname,
    []
  ));

  useEffect(() => {
    if (blocker.state !== "blocked") return;
    if (window.confirm(QUESTION)) blocker.proceed();
    else blocker.reset();
  }, [blocker]);

  useEffect(() => {
    const warn = (event) => { if (forms.current.size) event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  return <UnsavedContext.Provider value={forms}>{children}</UnsavedContext.Provider>;
}

// Registers a form while it has unsaved changes. Call the result before leaving on purpose.
export function useUnsaved(dirty) {
  const forms = useContext(UnsavedContext);
  const id = useId();
  useEffect(() => {
    const set = forms.current;
    if (dirty) set.add(id);
    return () => { set.delete(id); };
  }, [dirty, forms, id]);
  return () => forms.current.delete(id);
}

// Compares a form's values with the last saved ones.
export function useDraft(values) {
  const [saved, setSaved] = useState(() => JSON.stringify(values));
  const dirty = JSON.stringify(values) !== saved;
  useUnsaved(dirty);
  return { dirty, markSaved: (next = values) => setSaved(JSON.stringify(next)) };
}

// Gives a form a `discard` prop that starts it again from the saved content.
export function withDiscard(Form) {
  return function DiscardableForm(props) {
    const [version, setVersion] = useState(0);
    return <Form key={version} {...props} discard={() => setVersion(version + 1)} />;
  };
}
