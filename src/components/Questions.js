import { questions } from "@/content/questions";

// wide: the big full-width version on Home. Other pages keep their normal width.
export default function Questions({ wide }) {
  return (
    <section id="questions" className={wide ? "" : "border-t border-rule"}>
      <div
        className={`grid gap-x-[6vw] gap-y-10 min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] ${wide ? "wide-section" : "page-width section-space"}`}
      >
        <h2
          className={
            wide
              ? "headline text-[clamp(2.5rem,5.4vw,5rem)]"
              : "font-heading text-title"
          }
        >
          Questions parents ask
        </h2>
        <div className="border-t border-rule">
          {questions.map(({ question, answer }, index) => (
            <details
              key={question}
              open={index === 0}
              className="question group border-b border-rule"
            >
              {/* The second selector hides the arrow in older Safari. */}
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-5.5 text-xl leading-[1.55] font-semibold hover:text-brand [&::-webkit-details-marker]:hidden">
                {question}
                <svg
                  viewBox="5 5 14 14"
                  className="size-4 shrink-0 stroke-brand stroke-2"
                  aria-hidden="true"
                >
                  <path d="M6 12h12" />
                  <path d="M12 6v12" className="group-open:hidden" />
                </svg>
              </summary>
              <p className="pb-6.5 text-lg text-ink-soft">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
