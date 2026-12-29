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
      {/* On wide screens the first photo is two columns wide, so 8 photos fill 3 full rows. */}
      <section
        aria-label="Photos"
        className="page-width grid gap-4 py-16 sm:grid-cols-2 lg:grid-cols-3 lg:py-26"
      >
        {Object.values(photos).map((photo, index) => (
          <Photo
            key={photo.label}
            {...photo}
            sizes={`(min-width: 1024px) ${index === 0 ? 60 : 30}vw, (min-width: 640px) 50vw, 100vw`}
            className="aspect-4/3 lg:first:col-span-2 lg:first:aspect-auto"
          />
        ))}
      </section>
      <VisitBanner />
    </>
  );
}
