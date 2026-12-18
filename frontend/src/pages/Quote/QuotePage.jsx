import PageHeader from "../../components/ui/PageHeader";
import MessageForm from "../../components/ui/MessageForm";
import { useContent } from "../../content/ContentContext";

export default function QuotePage() {
  const { copy = {} } = useContent();
  return (
    <>
      <PageHeader title={copy.requestQuote || "Request a quote"}>{copy.ctaText || "Share the scope and timeline and our team will reply with next steps."}</PageHeader>
      <section className="wrap py-12 lg:py-[104px]">
        <MessageForm title="Your project" subject="Quote request" messageLabel="Scope and timeline" className="mx-auto max-w-[640px]" />
      </section>
    </>
  );
}
