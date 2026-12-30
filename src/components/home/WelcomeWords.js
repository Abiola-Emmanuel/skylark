import Link from "next/link";

const sentence =
  "We teach students to think clearly, work hard and treat others with respect.";

export default function WelcomeWords() {
  return (
    <section
      id="welcome"
      className="grid gap-x-[6vw] gap-y-12 px-side py-[clamp(5.5rem,11vw,10.5rem)] text-lg min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,22.5rem)]"
    >
      <h2 className="words headline relative text-[clamp(2.375rem,6.2vw,5.75rem)] text-wrap">
        {/* Screen readers get the whole sentence, not one word at a time. */}
        <span className="sr-only">{sentence}</span>
        <span aria-hidden="true">
          {sentence.split(" ").map((word, index) => (
            <span key={index} className="word" style={{ "--i": index }}>
              {word}{" "}
            </span>
          ))}
        </span>
      </h2>
      <div>
        <p>
          Skylark is a co-educational day school. We prepare students for WAEC,
          NECO, university and life after school.
        </p>
        <p className="mt-4.5">
          Our mission is to give every student the knowledge, skills and
          character to succeed.
        </p>
        <Link
          href="/about"
          className="mt-4.5 inline-block font-bold underline underline-offset-5"
        >
          Read about the school
        </Link>
      </div>
    </section>
  );
}
