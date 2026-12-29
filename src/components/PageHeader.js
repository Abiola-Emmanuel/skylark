// Takes a page's metadata, so its title and sentence are written once.
export default function PageHeader({ title, description }) {
  return (
    <section className="bg-brand text-white">
      <div className="page-width pt-12 pb-14 lg:pt-19 lg:pb-20">
        <h1 className="font-heading text-title font-medium">{title}</h1>
        <p className="mt-4 max-w-3xl text-lg text-brand-pale lg:text-xl lg:leading-8">
          {description}
        </p>
      </div>
    </section>
  );
}
