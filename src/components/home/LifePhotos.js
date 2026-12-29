import Image from "next/image";
import { homePhotos } from "@/content/photos";

export default function LifePhotos() {
  return (
    <section
      id="life"
      aria-label="Life at Skylark"
      className="grid items-end gap-10 pb-[clamp(5.5rem,9vw,8.5rem)] min-[700px]:grid-cols-[7fr_1fr_4fr] min-[700px]:gap-6"
    >
      <figure className="max-[700px]:mr-5">
        <div className="photo-frame relative aspect-square overflow-clip">
          <Image
            {...homePhotos.library}
            alt={homePhotos.library.alt}
            fill
            sizes="(max-width: 700px) 150vw, 87vw"
            className="uncover object-cover object-[78%_50%]"
          />
        </div>
        <figcaption className="pt-3.5 pl-side">
          The library, the quietest room in school.
        </figcaption>
      </figure>
      <figure className="max-[700px]:ml-[25%] min-[700px]:col-start-3 min-[700px]:mb-30">
        <div className="photo-frame relative aspect-4/5 overflow-clip">
          <Image
            {...homePhotos.art}
            alt={homePhotos.art.alt}
            fill
            sizes="(max-width: 700px) 141vw, 62vw"
            className="uncover-back object-cover object-[68%_50%]"
          />
        </div>
        <figcaption className="pt-3.5">
          Visual arts, before the paint dries.
        </figcaption>
      </figure>
    </section>
  );
}
