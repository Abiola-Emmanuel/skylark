const parts = [
  {
    number: 3,
    unit: "terms",
    text: "The school year has a first, second and third term.",
  },
  {
    number: 40,
    unit: "marks",
    text: "Tests count for 40 marks in each subject.",
  },
  {
    number: 60,
    unit: "marks",
    text: "Exams count for 60 marks, which makes 100 in total.",
  },
];

export default function SchoolYear() {
  return (
    <section id="school-year" className="wide-section bg-brand-pale text-lg">
      <h2 className="headline text-[clamp(2.5rem,6vw,5.5rem)]">
        How the school year works
      </h2>
      <ul className="mt-14 grid gap-x-10 gap-y-14 min-[700px]:grid-cols-3">
        {parts.map(({ number, unit, text }) => (
          <li key={number}>
            <h3 className="headline mb-5 text-brand">
              <span className="block text-[clamp(8rem,19vw,19rem)] leading-[0.85] tracking-[-0.05em]">
                {number}
              </span>{" "}
              <span className="mt-2 block text-[clamp(2.5rem,6vw,5.5rem)]">
                {unit}
              </span>
            </h3>
            <p className="max-w-[20em]">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
