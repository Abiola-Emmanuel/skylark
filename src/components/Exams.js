const exams = [
  {
    title: "BECE in JSS3",
    text: "Students sit the Basic Education Certificate Examination in their last year of junior school.",
  },
  {
    title: "WAEC and NECO in SS3",
    text: "Students sit both senior certificate examinations in their last year of school.",
  },
];

export default function Exams() {
  return (
    <section id="exams">
      <div className="page-width section-space grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <h2 className="font-heading text-title">
          National examinations
        </h2>
        <ul className="border-b border-rule">
          {exams.map(({ title, text }) => (
            <li key={title} className="border-t border-rule py-6">
              <h3 className="font-heading text-subtitle">
                {title}
              </h3>
              <p className="mt-1 max-w-xl text-lg text-ink-soft">
                {text}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
