// Takes a page's metadata, so its title and sentence are written once.
export default function PageHeader({ title, description }) {
  return (
    <section className="border-b border-rule">
      <div className="page-width py-12 lg:py-16">
        <h1 className="font-heading text-hero">{title}</h1>
        <p className="mt-4 max-w-xl text-xl text-ink-soft">{description}</p>
      </div>
    </section>
  );
}
