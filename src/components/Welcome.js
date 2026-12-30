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

export default function Welcome() {
  return (
    <section
      id="welcome"
      className="grid gap-x-[6vw] gap-y-12 py-[clamp(5rem,8vw,7.5rem)] text-lg min-[900px]:grid-cols-2"
    >
      <Photo
        {...photos.teacher}
        sizes="(max-width: 900px) 120vw, 94vw"
        className="aspect-square max-[900px]:mr-5 min-[900px]:aspect-4/5"
        crop="uncover object-[72%_50%]"
      />
      <div className="flex flex-col justify-between gap-14 px-side min-[900px]:pl-0">
        <div>
          <h2 className="headline text-[clamp(2.5rem,6vw,5.5rem)]">
            Who we are
          </h2>
          <p className="mt-8 max-w-[34em]">
            We provide a well-rounded education that prepares students for WAEC,
            NECO, university and life after school. Our students are taught to
            think clearly, work hard and treat others with respect.
          </p>
        </div>
        <div className="grid gap-10">
          {aims.map(({ title, text }) => (
            <div key={title} className="border-t border-rule pt-6">
              <h3 className="headline mb-3 text-[2.5rem]">{title}</h3>
              <p className="max-w-[28em]">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
