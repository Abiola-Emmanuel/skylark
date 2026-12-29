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
      <div className="page-width grid section-space gap-14 lg:grid-cols-[2fr_1fr] lg:gap-20">
        <section>
          <h2 className="font-heading text-title">
            Send a message
          </h2>
          <div className="mt-8">
            <ContactForm />
          </div>
        </section>
        <section>
          <h2 className="font-heading text-title">
            School details
          </h2>
          <SchoolDetails
            className="mt-8 grid gap-3 border-t border-rule pt-6 text-lg"
            linkClassName="text-link text-brand"
          />
        </section>
      </div>
    </>
  );
}
