import ContactForm from "@/components/ContactForm";
import PageHeader from "@/components/PageHeader";
import SchoolDetails from "@/components/SchoolDetails";

export const metadata = {
  title: "Contact",
  description: "Send a message to the school office, or call or visit us.",
};

export default function Contact() {
  return (
    <>
      <PageHeader {...metadata} />
      <div className="page-width grid gap-14 py-16 lg:grid-cols-[2fr_1fr] lg:gap-20 lg:py-26">
        <section>
          <h2 className="font-heading text-title font-medium">
            Send a message
          </h2>
          <div className="mt-8">
            <ContactForm />
          </div>
        </section>
        <section>
          <h2 className="font-heading text-title font-medium">
            School details
          </h2>
          <SchoolDetails
            className="mt-8 grid gap-4 border-t-2 border-ink pt-5 text-lg"
            linkClassName="text-brand underline underline-offset-4 hover:text-brand-shade"
          />
        </section>
      </div>
    </>
  );
}
