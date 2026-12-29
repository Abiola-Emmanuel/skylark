const facts = [
  { number: 6, label: "classes, JSS1 to SS3" },
  { number: 3, label: "senior departments" },
  { number: 3, label: "terms a year" },
];

export default function Facts() {
  return (
    <section aria-label="School facts" className="bg-brand-dark text-white">
      <ul className="page-width grid py-4 md:grid-cols-3 md:py-7.5">
        {facts.map(({ number, label }) => (
          <li
            key={label}
            className="flex items-center gap-5 py-2 text-lg md:gap-3 md:py-0 md:text-base lg:gap-5 lg:text-lg"
          >
            <span className="font-heading text-[3.625rem] leading-[1.1] font-medium">
              {number}
            </span>{" "}
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
