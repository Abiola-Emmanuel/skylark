const reasons = [
  {
    title: "Qualified teachers",
    text: "Experienced subject teachers who support students in and out of class.",
  },
  {
    title: "Practical learning",
    text: "Science and computer labs where students learn by doing.",
  },
  {
    title: "Safe environment",
    text: "A secure school compound, with staff on duty throughout the day.",
  },
  {
    title: "Sports and clubs",
    text: "Football, athletics, debate, drama, coding and more.",
  },
];

export default function WhyChoose() {
  return (
    <section id="why-choose-us" className="bg-tint">
      <div className="page-width grid gap-10 py-16 lg:grid-cols-[1fr_2fr] lg:gap-17.5 lg:py-26">
        <h2 className="font-heading text-title font-medium">
          Why choose Skylark
        </h2>
        <ul className="grid gap-x-14 gap-y-11 md:grid-cols-2">
          {reasons.map(({ title, text }) => (
            <li key={title} className="border-t-2 border-brand pt-5">
              <h3 className="font-heading text-subtitle font-medium">{title}</h3>
              <p className="mt-2 text-lg text-ink-soft">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
