import Button from "../../components/ui/Button";
import Status from "./Status";

export const card = "rounded-2xl bg-white p-6 shadow-card";
export const narrow = "max-w-[820px] space-y-6"; // comfortable width for single-column fields

// The public pages' layout: full-width bands, white then cream, with the heading before the content.
export default function Section({ title, note, actions, children }) {
  return (
    <section className="odd:bg-white even:bg-cream-50">
      <div className="wrap py-12 lg:py-[72px]">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div>
            <h2 className="title-lg">{title}</h2>
            {note && <p className="text-body mt-2 max-w-[640px] text-muted">{note}</p>}
          </div>
          {actions}
        </div>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

// Every form ends the same way: save, other buttons, then the result.
// `sticky` is for long pages: a full-width bar that stays at the bottom of the screen.
export function SaveBar({ label, busy, status, sticky, dirty, discard, children }) {
  const buttons = (
    <>
      <Button type="submit" disabled={busy}>{label}</Button>
      {discard && dirty && !busy && (
        <Button variant="outline" onClick={() => { if (window.confirm("Discard your unsaved changes?")) discard(); }}>Discard changes</Button>
      )}
      {children}
    </>
  );
  const shown = dirty && !status?.error ? { text: "You have unsaved changes." } : status;
  if (sticky) {
    return (
      <div className="sticky bottom-0 z-10 border-t border-line bg-white">
        <div className="wrap flex flex-wrap items-center gap-x-4 gap-y-2 py-3 [&_p]:mt-0">
          {buttons}
          <Status busy={busy} status={shown} />
        </div>
      </div>
    );
  }
  return (
    <div className="mt-8">
      <div className="flex flex-wrap gap-4">{buttons}</div>
      <Status busy={busy} status={shown} />
    </div>
  );
}
