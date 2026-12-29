import { questions } from "@/content/questions";

export default function Questions() {
  return (
    <section
      id="questions"
      className="page-width grid gap-8 py-16 lg:grid-cols-[1fr_2fr] lg:gap-17.5 lg:py-26"
    >
      <h2 className="font-heading text-title font-medium">
        Frequently asked questions
      </h2>
      <div>
        {questions.map(({ question, answer }, index) => (
          <details
            key={question}
            open={index === 0}
            className="group border-b border-rule"
          >
            {/* The second selector hides the arrow in older Safari. */}
            <summary className="flex cursor-pointer items-center justify-between gap-6 py-5.5 text-[1.1875rem] font-semibold hover:text-brand [&::-webkit-details-marker]:hidden">
              {question}
              <svg
                viewBox="0 0 24 24"
                className="size-6 shrink-0 stroke-brand stroke-2"
                aria-hidden="true"
              >
                <path d="M6 12h12" />
                <path d="M12 6v12" className="group-open:hidden" />
              </svg>
            </summary>
            <p className="-mt-3 pb-5.5 text-lg text-ink-soft md:pr-20">
              {answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
