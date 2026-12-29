const steps = [
  {
    title: "Book a visit",
    text: "Come and see the school and speak with our admissions team.",
  },
  {
    title: "Collect the form",
    text: "Pick up an admission form from the school office and return it completed.",
  },
  {
    title: "Take the entrance exam",
    text: "Successful students receive an admission letter from the school.",
  },
];

export default function HowToJoin() {
  return (
    <section id="how-to-join" className="bg-tint">
      <div className="page-width section-space">
        <h2 className="font-heading text-title">How to join us</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 lg:gap-12">
          {steps.map(({ title, text }, index) => (
            <li key={title} className="border-t-2 border-brand pt-6">
              <span className="font-heading text-title font-semibold text-brand">
                {index + 1}
              </span>
              <h3 className="mt-2 font-heading text-subtitle">{title}</h3>
              <p className="mt-2 text-lg text-ink-soft md:max-w-xs">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
