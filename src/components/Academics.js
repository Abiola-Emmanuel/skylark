import { subjectGroups } from "@/content/subjects";

export default function Academics({ title = "Our academics" }) {
  return (
    <section id="academics" className="page-width py-16 lg:py-26">
      <div className="grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-20">
        <h2 className="font-heading text-title font-medium">{title}</h2>
        <p className="text-lg text-ink-soft">
          Students build a strong foundation in junior school, then choose a
          department in SS1.
        </p>
      </div>
      {/* The lines between the boxes are the grid's own background showing through the gaps. */}
      <div className="mt-10 grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:mt-13 lg:grid-cols-[1.1fr_1fr_1fr_1fr]">
        {subjectGroups.map(({ name, classes, subjects }, index) => {
          const isJunior = index === 0;
          return (
            <div
              key={name}
              className={`px-6 pt-8.5 pb-10.5 xl:px-8 ${isJunior ? "bg-brand text-white" : "bg-white"}`}
            >
              <h3 className="font-heading text-subtitle font-medium">{name}</h3>
              <p className={isJunior ? "text-brand-pale" : "text-ink-soft"}>
                {classes}
              </p>
              <ul className="mt-5.5 text-[1.0625rem]">
                {subjects.map((subject) => (
                  <li
                    key={subject}
                    className={`border-t py-2.25 ${isJunior ? "border-white/30" : "border-rule"}`}
                  >
                    {subject}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
