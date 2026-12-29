import ButtonLink from "./ButtonLink";
import SchoolBuilding from "./SchoolBuilding";

export default function VisitBanner() {
  return (
    // -mb-px pb-px: runs 1px under the footer, so no white line shows between them.
    <section id="visit" className="-mb-px overflow-hidden bg-brand pb-px text-white">
      <div className="page-width flex flex-col items-start gap-8 pt-16 md:flex-row md:items-end md:justify-between lg:pt-24">
        <div>
          <h2 className="font-heading text-title">Book a school visit</h2>
          <p className="mt-4 max-w-120 text-lg text-brand-pale">
            Choose a day that suits you. Our admissions team will call you to
            confirm your visit.
          </p>
        </div>
        <ButtonLink href="/book-a-visit" variant="light">
          Book a visit
        </ButtonLink>
      </div>
      <div className="mt-14 flex justify-center lg:mt-10">
        <SchoolBuilding />
      </div>
    </section>
  );
}
