import { useEffect, useRef } from "react";
import { SIGN_IN_ENDED } from "../../content/api";
import Button from "../../components/ui/Button";
import SignInForm from "./SignInForm";

// When the session ends during editing, sign in on the spot so typed work is not lost.
export default function SignInAgain() {
  const dialog = useRef(null);
  useEffect(() => {
    const open = () => { if (!dialog.current.open) dialog.current.showModal(); };
    window.addEventListener(SIGN_IN_ENDED, open);
    return () => window.removeEventListener(SIGN_IN_ENDED, open);
  }, []);
  const close = () => dialog.current.close();

  return (
    <dialog ref={dialog} aria-labelledby="sign-in-again" className="m-auto w-full max-w-md space-y-6 rounded-2xl bg-white p-8 shadow-card backdrop:bg-ink/60">
      <div>
        <h2 id="sign-in-again" className="title-md">Please sign in again</h2>
        <p className="text-body mt-2 text-muted">Your session has ended. Your changes are still here: sign in, then save again.</p>
      </div>
      <SignInForm onDone={close} />
      <Button variant="outline" className="w-full" onClick={close}>Not now</Button>
    </dialog>
  );
}
