const facts = [
  { number: 6, label: "classes, JSS1 to SS3" },
  { number: 3, label: "senior departments" },
  { number: 3, label: "terms a year" },
];

export default function Facts() {
  return (
    <section aria-label="School facts" className="bg-brand text-white">
      <ul className="page-width grid gap-4 py-8 sm:grid-cols-3 sm:gap-8">
        {facts.map(({ number, label }) => (
          <li key={label} className="flex items-baseline gap-3 text-lg">
            <span className="font-heading text-[2.5rem] leading-none font-semibold">
              {number}
            </span>{" "}
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
