import PageHeader from "@/components/PageHeader";
import Photo from "@/components/Photo";
import VisitForm from "@/components/VisitForm";
import { photos } from "@/content/photos";

export const metadata = {
  title: "Book a visit",
  description:
    "Choose a day that suits you. Our admissions team will contact you to confirm your visit.",
};

export default function BookAVisit() {
  return (
    <>
      <PageHeader {...metadata} />
      <section className="grid border-t border-rule min-[900px]:grid-cols-[3fr_2fr]">
        <div className="px-side py-[clamp(3rem,6vw,5.5rem)]">
          <VisitForm />
        </div>
        <Photo
          {...photos.hero}
          sizes="(max-width: 900px) 113vw, 1400px"
          className="max-[900px]:aspect-4/3"
          crop="object-[54%_50%]"
        />
      </section>
    </>
  );
}
