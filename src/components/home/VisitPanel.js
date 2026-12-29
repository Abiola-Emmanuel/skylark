import Image from "next/image";
import ButtonLink from "@/components/ButtonLink";
import { homePhotos } from "@/content/photos";

export default function VisitPanel() {
  return (
    <section
      id="visit"
      className="grid bg-brand text-lg text-white min-[800px]:grid-cols-2"
    >
      <div className="relative min-h-[max(min(38.75rem,90vw),33.33vw)] overflow-clip">
        <Image
          {...homePhotos.classroom}
          alt={homePhotos.classroom.alt}
          fill
          sizes="(max-width: 800px) 135vw, (max-width: 1860px) 930px, 50vw"
          className="object-cover object-[66%_50%]"
        />
      </div>
      <div className="flex flex-col items-start justify-between gap-14 px-[clamp(1.25rem,4vw,4rem)] py-[clamp(3rem,6vw,5.5rem)]">
        <h2 className="headline text-[clamp(3rem,6.6vw,6.25rem)] leading-[0.95]">
          Come and meet us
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
    </section>
  );
}
