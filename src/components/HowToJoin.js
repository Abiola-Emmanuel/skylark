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

// wide: the big full-width version on Home. Other pages keep their normal width.
export default function HowToJoin({ wide }) {
  return (
    <section id="how-to-join" className="bg-brand-pale text-lg">
      <div className={wide ? "wide-section" : "page-width section-space"}>
        <h2
          className={
            wide
              ? "headline text-[clamp(2.5rem,6vw,5.5rem)]"
              : "font-heading text-title"
          }
        >
          How to join us
        </h2>
        {/* The line behind the numbers is ::before. It goes down on phones, across on big screens. */}
        <ol className="steps relative mt-14 grid gap-10 before:absolute before:top-0 before:bottom-15 before:left-[27px] before:w-[3px] before:origin-top-left before:bg-brand min-[800px]:grid-cols-3 min-[800px]:before:top-[27px] min-[800px]:before:right-[calc((100%-5rem)/3)] min-[800px]:before:bottom-auto min-[800px]:before:left-0 min-[800px]:before:h-[3px] min-[800px]:before:w-auto">
          {steps.map(({ title, text }, index) => (
            <li key={title} className="relative max-[800px]:pl-21">
              <span className="mb-6 grid size-14 place-items-center rounded-full bg-brand font-heading text-[1.625rem] leading-none font-bold text-white ring-12 ring-brand-pale max-[800px]:absolute max-[800px]:top-0 max-[800px]:left-0">
                {index + 1}
              </span>
              <h3 className="mb-1.5 text-subtitle tracking-[-0.01em]">{title}</h3>
              <p className="max-w-[20em]">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
