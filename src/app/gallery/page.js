import PageHeader from "@/components/PageHeader";
import Photo from "@/components/Photo";
import VisitBanner from "@/components/VisitBanner";
import { photos } from "@/content/photos";

export const metadata = {
  title: "Gallery",
  description: "Photos of lessons, sports and school life at Skylark College.",
};

export default function Gallery() {
  return (
    <>
      <PageHeader {...metadata} />
      {/* 9 photos fill 3 rows of 3. With 2 columns the first one is full width, so no gap is left. */}
      <section
        aria-label="Photos"
        className="page-width grid section-space gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Object.values(photos).map((photo, index) => (
          <Photo
            key={photo.src}
            {...photo}
            sizes={`(min-width: 1024px) 30vw, (min-width: 640px) ${index === 0 ? 100 : 50}vw, 100vw`}
            className="aspect-4/3 sm:max-lg:first:col-span-2 sm:max-lg:first:aspect-video"
          />
        ))}
      </section>
      <VisitBanner />
    </>
  );
}
