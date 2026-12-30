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
      className="wide-section grid gap-x-[6vw] gap-y-10 text-lg min-[900px]:grid-cols-2"
    >
      <h2 className="headline text-[clamp(2.5rem,6vw,5.5rem)]">
        National examinations
      </h2>
      <ul className="border-b border-rule">
        {exams.map(({ title, text }) => (
          <li key={title} className="border-t border-rule py-8">
            <h3 className="headline mb-3 text-[clamp(2rem,3vw,2.75rem)]">
              {title}
            </h3>
            <p className="max-w-[34em]">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
