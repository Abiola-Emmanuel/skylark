import ButtonLink from "./ButtonLink";

export default function VisitBanner() {
  return (
    // -mb-px pb-px: runs 1px under the footer, so no white line shows between them.
    <section id="visit" className="-mb-px bg-brand pb-px text-white">
      <div className="page-width flex flex-col items-start gap-8 py-16 md:flex-row md:items-center md:justify-between lg:py-26">
        <div>
          <h2 className="font-heading text-title font-medium">
            Book a school visit
          </h2>
          <p className="mt-5 max-w-120 text-lg text-brand-pale lg:text-xl lg:leading-8">
            Choose a day that suits you. Our admissions team will call you to
            confirm your visit.
          </p>
        </div>
        <ButtonLink
          href="/book-a-visit"
          variant="light"
          className="text-[1.0625rem]"
        >
          Book a visit
        </ButtonLink>
      </div>
    </section>
  );
}
