import Button from "../components/ui/Button";
import useTitle from "../components/useTitle";

// Every nav link lands somewhere useful, never a blank screen (HCI: error prevention & recovery).
export default function PlaceholderPage({ title, notFound = false }) {
  useTitle(title);
  return (
    <section className="flex wrap min-h-[50vh] flex-col items-start justify-center gap-4 py-16">
      {notFound && <p className="text-[13px] leading-[23px] font-bold text-gold-700">404</p>}
      <h1 className="title-page">{title}</h1>
      <p className="text-body max-w-md text-muted">
        {notFound
          ? "The address may be wrong, or the page may have been removed. These pages may help:"
          : "This is not available online at the moment. Contact us and we will send it to you."}
      </p>
      <div className="flex flex-wrap gap-4">
        {notFound ? (
          <>
            <Button to="/projects">See our projects</Button>
            <Button to="/services" variant="outline">See our services</Button>
          </>
        ) : <Button to="/contact">Contact us</Button>}
        <Button to="/" variant="outline">Back to home</Button>
      </div>
    </section>
  );
}
