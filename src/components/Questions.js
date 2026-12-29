import { questions } from "@/content/questions";

export default function Questions() {
  return (
    <section id="questions" className="border-t border-rule">
      <div className="page-width section-space grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <h2 className="font-heading text-title lg:sticky lg:top-28 lg:self-start">
          Frequently asked questions
        </h2>
        <div className="border-t border-rule">
          {questions.map(({ question, answer }, index) => (
            <details
              key={question}
              open={index === 0}
              className="question group border-b border-rule"
            >
              {/* The second selector hides the arrow in older Safari. */}
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-lg font-semibold hover:text-brand [&::-webkit-details-marker]:hidden">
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
              <p className="pb-6 text-lg text-ink-soft md:pr-20">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
