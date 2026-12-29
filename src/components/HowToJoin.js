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
      <div className="page-width py-16 lg:py-26">
        <h2 className="font-heading text-title font-medium">How to join us</h2>
        <ol className="mt-11 grid gap-10 md:grid-cols-3 md:gap-8 lg:gap-12">
          {steps.map(({ title, text }, index) => (
            <li key={title}>
              <span className="grid size-13.5 place-items-center rounded-bar bg-brand font-heading text-[1.625rem] leading-none font-medium text-white">
                {index + 1}
              </span>
              <h3 className="mt-5 font-heading text-subtitle font-medium">
                {title}
              </h3>
              <p className="mt-2 text-lg text-ink-soft">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
