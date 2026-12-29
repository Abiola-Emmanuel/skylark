import PageHeader from "@/components/PageHeader";
import VisitForm from "@/components/VisitForm";

export const metadata = {
  title: "Book a visit",
  description:
    "Choose a day that suits you. Our admissions team will contact you to confirm your visit.",
};

export default function BookAVisit() {
  return (
    <>
      <PageHeader {...metadata} />
      <section className="page-width py-16 lg:py-26">
        <VisitForm />
      </section>
    </>
  );
}
