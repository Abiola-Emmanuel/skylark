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
    <section
      id="exams"
      className="page-width grid gap-10 py-16 lg:grid-cols-[1fr_2fr] lg:gap-17.5 lg:py-26"
    >
      <h2 className="font-heading text-title font-medium">
        National examinations
      </h2>
      <ul className="grid gap-x-14 gap-y-11 md:grid-cols-2">
        {exams.map(({ title, text }) => (
          <li key={title} className="border-t-2 border-ink pt-5">
            <h3 className="font-heading text-subtitle font-medium">{title}</h3>
            <p className="mt-2 text-lg text-ink-soft">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
