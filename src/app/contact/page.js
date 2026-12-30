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
      <div className="grid border-t border-rule min-[900px]:grid-cols-[3fr_2fr]">
        <section className="wide-section">
          <h2 className="headline mb-10 text-[clamp(2.5rem,5.4vw,5rem)]">
            Send a message
          </h2>
          <ContactForm />
        </section>
        <section className="bg-brand px-[clamp(1.25rem,4vw,4rem)] py-[clamp(5rem,8vw,7.5rem)] text-white">
          <h2 className="headline mb-10 text-[clamp(2.5rem,5.4vw,5rem)]">
            School details
          </h2>
          <SchoolDetails
            className="grid gap-5 text-subtitle font-semibold"
            linkClassName="text-link"
          />
        </section>
      </div>
    </>
  );
}
