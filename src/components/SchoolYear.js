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
      <div className="page-width section-space">
        <h2 className="font-heading text-title">How the school year works</h2>
        <ul className="mt-10 grid gap-8 md:grid-cols-3 lg:gap-12">
          {parts.map(({ title, text }) => (
            <li key={title} className="border-t border-rule pt-6">
              <h3 className="font-heading text-title text-brand">{title}</h3>
              <p className="mt-2 max-w-xs text-lg text-ink-soft">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
