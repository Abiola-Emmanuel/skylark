import { photos } from "@/content/photos";
import Photo from "./Photo";

const smallSizes =
  "(min-width: 1440px) 474px, (min-width: 768px) 38vw, 100vw";

export default function Life() {
  return (
    <section id="life" className="page-width pb-16 lg:pb-26">
      <h2 className="font-heading text-title font-medium">Life at Skylark</h2>
      <div className="mt-10 grid gap-4 md:grid-cols-[1.6fr_1fr]">
        <Photo
          {...photos.sports}
          sizes="(min-width: 1440px) 758px, (min-width: 768px) 62vw, 100vw"
          className="aspect-4/3 md:row-span-2 md:aspect-auto"
        />
        <Photo
          {...photos.science}
          sizes={smallSizes}
          className="aspect-4/3 md:aspect-auto md:h-50 lg:h-67.5"
        />
        <Photo
          {...photos.culture}
          sizes={smallSizes}
          className="aspect-4/3 md:aspect-auto md:h-50 lg:h-67.5"
        />
      </div>
    </section>
  );
}
