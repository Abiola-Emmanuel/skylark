import ButtonLink from "./ButtonLink";
import SchoolBuilding from "./SchoolBuilding";

export default function Hero() {
  return (
    // -mb-px pb-px: runs 1px under the next section, so no white line shows between them.
    <section className="-mb-px overflow-hidden bg-brand pt-12 pb-px text-white lg:pt-19">
      <div className="page-width grid gap-7 lg:grid-cols-[1.55fr_1fr] lg:items-end lg:gap-17.5">
        <h1 className="font-heading text-hero font-medium text-balance">
          Building bright futures together
        </h1>
        <div>
          <p className="max-w-xl text-lg text-brand-pale lg:text-xl lg:leading-8">
            Skylark College is a co-educational secondary school offering
            quality education from JSS1 to SS3 in a safe, supportive
            environment.
          </p>
          <div className="mt-7 flex flex-wrap gap-2.5 text-[1.0625rem]">
            <ButtonLink href="/book-a-visit" variant="light">
              Book a visit
            </ButtonLink>
            <ButtonLink href="/contact" variant="outline">
              Contact us
            </ButtonLink>
          </div>
        </div>
      </div>
      <div className="mt-12 flex justify-center lg:mt-25">
        <SchoolBuilding />
      </div>
    </section>
  );
}
