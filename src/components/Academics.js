import { subjectGroups } from "@/content/subjects";

export default function Academics() {
  return (
    <section id="academics" className="pt-[clamp(5rem,8vw,7.5rem)] text-lg">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-x-16 gap-y-7 px-side">
        <h2 className="headline text-[clamp(2.5rem,6vw,5.5rem)]">
          Our subjects
        </h2>
        <p className="max-w-90">
          Students build a strong foundation in junior school, then choose a
          department in SS1.
        </p>
      </div>
      {/* The junior school row is blue. The three departments are white, with lines between. */}
      <ul>
        {subjectGroups.map(({ name, classes, subjects }) => (
          <li
            key={name}
            className="grid gap-x-[6vw] gap-y-8 border-rule px-side py-[clamp(2.5rem,5vw,4.5rem)] first:bg-brand first:text-white not-first:not-last:border-b min-[900px]:grid-cols-2"
          >
            <div>
              <h3 className="headline text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.95]">
                {name}
              </h3>
              <p className="mt-3">{classes}</p>
            </div>
            <ul className="grid content-start gap-x-10 gap-y-3 text-subtitle font-semibold min-[500px]:grid-cols-2 min-[900px]:pt-2">
              {subjects.map((subject) => (
                <li key={subject}>{subject}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
