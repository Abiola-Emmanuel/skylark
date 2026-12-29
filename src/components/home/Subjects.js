import { subjectGroups } from "@/content/subjects";

const list = new Intl.ListFormat("en-GB");

export default function Subjects() {
  const [junior, ...departments] = subjectGroups;

  return (
    <section
      id="academics"
      className="bg-brand px-side py-[clamp(4.5rem,8vw,7.5rem)] text-lg text-white"
    >
      <div className="mb-18 flex flex-wrap items-end justify-between gap-x-16 gap-y-7">
        <h2 className="headline text-[clamp(3.625rem,11.5vw,11rem)] leading-[0.9]">
          Academics
        </h2>
        <p className="shrink basis-90">
          <strong>Junior school, {junior.classes}:</strong>{" "}
          {list.format(junior.subjects)}. Then students choose a department.
        </p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,17.5rem),1fr))] gap-10">
        {departments.map(({ name, subjects }) => (
          <div key={name}>
            <h3 className="headline mb-3 text-[2.5rem]">{name}</h3>
            <p>{subjects.join(", ")}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
