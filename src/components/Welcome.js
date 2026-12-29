import { photos } from "@/content/photos";
import Photo from "./Photo";

const aims = [
  {
    title: "Our mission",
    text: "To give every student the knowledge, skills and character to succeed.",
  },
  {
    title: "Our vision",
    text: "To be a leading school for academic excellence and good character.",
  },
];

export default function Welcome({ title = "Welcome to Skylark College" }) {
  return (
    <section
      id="welcome"
      className="page-width section-space grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16"
    >
      <Photo
        {...photos.students}
        sizes="(min-width: 1440px) 608px, (min-width: 1024px) 45vw, 100vw"
        className="aspect-4/3"
      />
      <div>
        <h2 className="font-heading text-title">{title}</h2>
        <p className="mt-5 text-lg text-ink-soft">
          We provide a well-rounded education that prepares students for WAEC,
          NECO, university and life after school. Our students are taught to
          think clearly, work hard and treat others with respect.
        </p>
        <div className="mt-8 grid gap-6 border-t border-rule pt-8 sm:grid-cols-2 sm:gap-8">
          {aims.map(({ title, text }) => (
            <div key={title}>
              <h3 className="font-heading text-subtitle">{title}</h3>
              <p className="mt-2 text-ink-soft">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
