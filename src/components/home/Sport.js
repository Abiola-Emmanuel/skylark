import Image from "next/image";
import { homePhotos } from "@/content/photos";

export default function Sport() {
  return (
    <section aria-label="Sport" className="sport">
      <div className="sport-pin relative h-[120vw] overflow-clip min-[700px]:h-[min(66.67vw,calc(100svh-var(--header)))]">
        <Image
          {...homePhotos.basketball}
          alt={homePhotos.basketball.alt}
          fill
          sizes="(max-aspect-ratio: 3/2) 150vh, 100vw"
          className="sport-photo object-cover object-[46%_40%]"
        />
        <h2 className="sport-words headline absolute top-[clamp(1.5rem,3vw,2.75rem)] left-side text-[clamp(2.375rem,6vw,5.75rem)]">
          Nobody sits out.
        </h2>
      </div>
    </section>
  );
}
