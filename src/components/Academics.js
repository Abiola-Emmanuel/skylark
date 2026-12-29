import { subjectGroups } from "@/content/subjects";

export default function Academics({ title = "Our academics" }) {
  const [junior, ...departments] = subjectGroups;

  return (
    <section id="academics" className="page-width section-space">
      <h2 className="font-heading text-title">{title}</h2>
      <p className="mt-4 max-w-xl text-lg text-ink-soft">
        Students build a strong foundation in junior school, then choose a
        department in SS1.
      </p>

      <div className="mt-10 grid gap-4 rounded-panel bg-brand p-6 text-white lg:grid-cols-[1fr_2fr] lg:items-center lg:p-8">
        <div>
          <h3 className="font-heading text-subtitle">{junior.name}</h3>
          <p className="text-brand-pale">{junior.classes}</p>
        </div>
        <ul className="flex flex-wrap gap-x-8 gap-y-2 text-lg">
          {junior.subjects.map((subject) => (
            <li key={subject}>{subject}</li>
          ))}
        </ul>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {departments.map(({ name, classes, subjects }) => (
          <div key={name} className="rounded-panel border border-rule p-6 lg:p-8">
            <h3 className="font-heading text-subtitle">{name}</h3>
            <p className="text-ink-soft">{classes}</p>
            <ul className="mt-5">
              {subjects.map((subject) => (
                <li key={subject} className="border-t border-rule py-3 last:pb-0">
                  {subject}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
