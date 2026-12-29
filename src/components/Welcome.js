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
      className="page-width grid gap-10 py-16 lg:grid-cols-2 lg:items-center lg:gap-20 lg:py-26"
    >
      <Photo
        {...photos.students}
        sizes="(min-width: 1440px) 584px, (min-width: 1024px) 45vw, 100vw"
        className="aspect-4/3 lg:aspect-auto lg:h-125"
      />
      <div>
        <h2 className="font-heading text-title font-medium text-balance">
          {title}
        </h2>
        <p className="mt-5.5 text-lg">
          We provide a well-rounded education that prepares students for WAEC,
          NECO, university and life after school. Our students are taught to
          think clearly, work hard and treat others with respect.
        </p>
        <div className="mt-8.5 grid gap-8.5 sm:grid-cols-2">
          {aims.map(({ title, text }) => (
            <div key={title}>
              <h3 className="font-heading text-[1.4375rem] font-medium text-brand">
                {title}
              </h3>
              <p className="mt-1.5 text-[1.0625rem]">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
