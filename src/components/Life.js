import { photos } from "@/content/photos";
import Photo from "./Photo";

const smallSizes =
  "(min-width: 1440px) 416px, (min-width: 768px) 33vw, 100vw";

export default function Life() {
  return (
    <section id="life" className="bg-tint">
      <div className="page-width section-space">
        <h2 className="font-heading text-title">Life at Skylark</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-[2fr_1fr]">
          <Photo
            {...photos.sports}
            sizes="(min-width: 1440px) 848px, (min-width: 768px) 66vw, 100vw"
            className="aspect-4/3 md:row-span-2 md:aspect-auto"
          />
          <Photo {...photos.science} sizes={smallSizes} className="aspect-4/3" />
          <Photo {...photos.library} sizes={smallSizes} className="aspect-4/3" />
        </div>
      </div>
    </section>
  );
}
