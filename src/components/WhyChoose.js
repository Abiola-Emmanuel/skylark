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
      <div className="page-width section-space grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <h2 className="font-heading text-title">Why choose Skylark</h2>
        <ul className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {reasons.map(({ title, text }) => (
            <li key={title} className="border-t border-rule pt-6">
              <h3 className="font-heading text-subtitle">{title}</h3>
              <p className="mt-2 text-lg text-ink-soft">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
