import { photos } from "@/content/photos";
import ButtonLink from "./ButtonLink";
import Photo from "./Photo";

export default function Hero() {
  return (
    <section className="page-width grid gap-10 py-10 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-16">
      <div>
        <h1 className="font-heading text-hero">
          A secondary school in Ikeja for students from JSS1 to SS3
        </h1>
        <p className="mt-6 max-w-lg text-xl text-ink-soft">
          Skylark College is a co-educational day school offering a
          well-rounded education in a safe, supportive environment.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/book-a-visit" variant="main">
            Book a visit
          </ButtonLink>
          <ButtonLink href="/contact" variant="outline">
            Contact us
          </ButtonLink>
        </div>
      </div>
      <Photo
        {...photos.hero}
        preload
        sizes="(min-width: 1440px) 608px, (min-width: 1024px) 45vw, 100vw"
        className="aspect-4/3 lg:aspect-auto lg:h-[min(36rem,calc(100dvh-13rem))] lg:min-h-96"
      />
    </section>
  );
}
