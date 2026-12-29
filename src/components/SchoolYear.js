const parts = [
  {
    title: "3 terms",
    text: "The school year has a first, second and third term.",
  },
  {
    title: "40 marks",
    text: "Tests count for 40 marks in each subject.",
  },
  {
    title: "60 marks",
    text: "Exams count for 60 marks, which makes 100 in total.",
  },
];

export default function SchoolYear() {
  return (
    <section id="school-year" className="bg-tint">
      <div className="page-width py-16 lg:py-26">
        <h2 className="font-heading text-title font-medium">
          How the school year works
        </h2>
        <ul className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8 lg:gap-12">
          {parts.map(({ title, text }) => (
            <li key={title} className="border-t-2 border-brand pt-5">
              <h3 className="font-heading text-[2.875rem] leading-[1.1] font-medium text-brand">
                {title}
              </h3>
              <p className="mt-3 text-lg text-ink-soft">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
