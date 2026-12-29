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
    <section id="values" className="page-width pb-16 lg:pb-26">
      <h2 className="font-heading text-title font-medium">Our values</h2>
      <ul className="mt-10 grid gap-10 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4">
        {values.map(({ title, text }) => (
          <li key={title} className="border-t-2 border-ink pt-5">
            <h3 className="font-heading text-subtitle font-medium">{title}</h3>
            <p className="mt-2 text-lg text-ink-soft">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
