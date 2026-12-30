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
    // The line keeps this apart from the visit banner, which is blue too.
    <section id="why-choose-us" className="wide-section border-b border-brand-pale bg-brand text-lg text-white">
      <h2 className="headline mb-18 max-w-[7em] text-[clamp(3rem,9vw,8.5rem)] leading-[0.9]">
        Why choose Skylark
      </h2>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,17.5rem),1fr))] gap-10">
        {reasons.map(({ title, text }) => (
          <li key={title}>
            <h3 className="headline mb-3 text-[2rem]">{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
