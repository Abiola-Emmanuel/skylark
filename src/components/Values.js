const values = [
  {
    title: "Respect",
    text: "We are polite to everyone and listen to one another.",
  },
  {
    title: "Hard work",
    text: "We do our best in every lesson and activity.",
  },
  {
    title: "Honesty",
    text: "We tell the truth and do our own work.",
  },
  {
    title: "Responsibility",
    text: "We take care of our duties and our school.",
  },
];

export default function Values() {
  return (
    <section id="values" className="border-t border-rule">
      <div className="page-width section-space">
        <h2 className="font-heading text-title">Our values</h2>
        <ul className="mt-10 grid gap-x-16 md:grid-cols-2">
          {values.map(({ title, text }) => (
            <li key={title} className="border-t border-rule py-6">
              <h3 className="font-heading text-subtitle">
                {title}
              </h3>
              <p className="mt-1 text-lg text-ink-soft">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
