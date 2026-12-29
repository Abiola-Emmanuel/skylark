import Image from "next/image";
import ButtonLink from "@/components/ButtonLink";
import { homePhotos } from "@/content/photos";

// The cutout lies exactly over the photo, with the name between them. Both must keep
// the same size, crop and movement, or the students will show twice.
const photoProps = {
  fill: true,
  preload: true,
  sizes: "(max-width: 700px) 203vw, 100vw",
  className: "hero-photo origin-[50%_60%] object-cover object-top",
};

export default function Hero() {
  return (
    <section className="relative h-[min(135vw,calc(100svh-var(--header)))] min-h-[46vw] overflow-clip bg-brand-pale text-lg text-white min-[700px]:h-[min(66.67vw,calc(100svh-var(--header)))]">
      <Image {...homePhotos.hero} {...photoProps} alt={homePhotos.hero.alt} />
      <p
        aria-hidden="true"
        className="hero-name absolute inset-x-0 top-[3vw] text-center font-heading text-[30vw] leading-none font-extrabold tracking-[-0.035em] whitespace-nowrap text-brand min-[700px]:top-[-2.7vw] min-[700px]:text-[29vw]"
      >
        Skylark
      </p>
      <Image {...homePhotos.heroCutout} {...photoProps} alt="" />
      <div className="absolute inset-x-0 bottom-0 h-[45%] bg-linear-to-t/srgb from-ink/82 to-ink/0" />
      <div className="absolute inset-x-side bottom-side flex flex-wrap items-end justify-between gap-5">
        <h1 className="headline max-w-[14em] text-[clamp(1.875rem,4.4vw,4rem)]">
          Six years that make a person, from JSS1 to SS3
        </h1>
        <ButtonLink href="/book-a-visit" variant="light">
          Book a visit
        </ButtonLink>
      </div>
    </section>
  );
}
