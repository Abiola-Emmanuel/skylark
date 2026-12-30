import PageHeader from "@/components/PageHeader";
import Photo from "@/components/Photo";

// The look of Log in, Sign up and the pages like them: big heading, then the form beside a photo.
export default function AccountPage({ title, description, photo, crop, children }) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <section className="grid border-t border-rule min-[900px]:grid-cols-[3fr_2fr]">
        <div className="px-side py-[clamp(3rem,6vw,5.5rem)]">{children}</div>
        <Photo
          {...photo}
          sizes="(max-width: 900px) 113vw, 1100px"
          className="max-[900px]:aspect-4/3 min-[900px]:min-h-130"
          crop={crop}
        />
      </section>
    </>
  );
}
