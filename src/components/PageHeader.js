import Photo from "./Photo";

// Takes a page's metadata, so its title and sentence are written once.
// photo is optional, crop is the part of it to keep in view.
export default function PageHeader({ title, description, photo, crop }) {
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 px-side pt-[clamp(3rem,6vw,5.5rem)] pb-[clamp(2.5rem,4vw,4rem)]">
        <h1 className="headline text-[min(15vw,1.5rem+10vw,11rem)] leading-[0.9]">
          {title}
        </h1>
        <p className="max-w-90 text-lg min-[700px]:ml-auto">{description}</p>
      </div>
      {photo && (
        <Photo
          {...photo}
          preload
          sizes="(max-width: 700px) 113vw, 100vw"
          className="page-photo aspect-4/3 min-[700px]:aspect-21/9"
          crop={crop}
        />
      )}
    </section>
  );
}
