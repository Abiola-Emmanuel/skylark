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
    <section id="values" className="wide-section text-lg">
      <h2 className="headline text-[clamp(2.5rem,6vw,5.5rem)]">Our values</h2>
      <ul className="mt-14 grid gap-x-[6vw] gap-y-14 min-[700px]:grid-cols-2">
        {values.map(({ title, text }) => (
          <li key={title} className="border-t border-rule pt-6">
            <h3 className="headline mb-4 text-[clamp(2.5rem,5.4vw,5rem)] text-brand">
              {title}
            </h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
