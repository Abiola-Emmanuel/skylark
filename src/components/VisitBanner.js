import ButtonLink from "./ButtonLink";
import SchoolBuilding from "./SchoolBuilding";

export default function VisitBanner() {
  return (
    // -mb-px pb-px: runs 1px under the footer, so no white line shows between them.
    <section id="visit" className="-mb-px overflow-hidden bg-brand pb-px text-lg text-white">
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-8 px-side pt-[clamp(4.5rem,8vw,7.5rem)]">
        <h2 className="headline max-w-[8em] text-[clamp(3rem,6.6vw,6.25rem)] leading-[0.95]">
          Book a school visit
        </h2>
        <div>
          <p className="mb-6 max-w-[36ch]">
            Choose a day that suits you. Our admissions team will call you to
            confirm your visit.
          </p>
          <ButtonLink href="/book-a-visit" variant="light" className="inline-block">
            Book a visit
          </ButtonLink>
        </div>
      </div>
      <div className="mt-14 flex justify-center">
        <SchoolBuilding />
      </div>
    </section>
  );
}
