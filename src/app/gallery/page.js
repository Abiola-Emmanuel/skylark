import PageHeader from "@/components/PageHeader";
import Photo from "@/components/Photo";
import VisitBanner from "@/components/VisitBanner";
import { photos } from "@/content/photos";

export const metadata = {
  title: "Gallery",
  description: "Photos of lessons, sports and school life at Skylark College.",
};

// Rows of a 12-column grid. Photos in one row have the same height, so no gap is left.
// On phones it is one column.
const rows = [
  {
    height: "min-[700px]:h-[42.86vw]",
    items: [
      { photo: photos.assembly, width: "min-[700px]:col-span-12", crop: "object-[50%_60%]" },
    ],
  },
  {
    height: "min-[700px]:h-[42vw]",
    items: [
      { photo: photos.library, width: "min-[700px]:col-span-7", crop: "uncover object-[70%_50%]" },
      { photo: photos.art, width: "min-[700px]:col-span-5", crop: "uncover-back object-[62%_50%]" },
    ],
  },
  {
    height: "min-[700px]:h-[42vw]",
    items: [
      { photo: photos.science, width: "min-[700px]:col-span-5", crop: "uncover object-[54%_50%]" },
      { photo: photos.teacher, width: "min-[700px]:col-span-7", crop: "uncover-back object-[60%_50%]" },
    ],
  },
  {
    height: "min-[700px]:h-[50vw]",
    items: [
      { photo: photos.basketball, width: "min-[700px]:col-span-12", crop: "uncover object-[50%_60%]" },
    ],
  },
  {
    height: "min-[700px]:h-[29vw]",
    items: [
      { photo: photos.classroom, width: "min-[700px]:col-span-3", crop: "uncover object-[62%_50%]" },
      { photo: photos.hero, width: "min-[700px]:col-span-5", crop: "uncover" },
      { photo: photos.football, width: "min-[700px]:col-span-4", crop: "uncover-back object-[42%_50%]" },
    ],
  },
];

export default function Gallery() {
  return (
    <>
      <PageHeader {...metadata} />
      <section
        aria-label="Photos"
        className="grid gap-2 pb-2 min-[700px]:grid-cols-12"
      >
        {rows.map(({ height, items }) =>
          items.map(({ photo, width, crop }) => (
            <Photo
              key={photo.src}
              {...photo}
              sizes={`(max-width: 700px) 113vw, ${items.length === 1 ? 100 : 63}vw`}
              className={`max-[700px]:aspect-4/3 ${width} ${height}`}
              crop={crop}
            />
          )),
        )}
      </section>
      <VisitBanner />
    </>
  );
}
