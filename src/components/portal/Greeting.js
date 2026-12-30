import SchoolBuilding from "@/components/SchoolBuilding";

// The blue panel at the top of Home. On a phone there is no room for the school building.
export default function Greeting({ greeting, about }) {
  return (
    <div className="relative overflow-hidden rounded-panel bg-brand px-6 py-8 text-white sm:pb-24 lg:px-10 lg:pt-12">
      <h1 className="headline relative z-1 max-w-[12em] text-5xl wrap-anywhere lg:text-7xl">{greeting}</h1>
      <p className="relative z-1 mt-4 text-lg">{about}</p>
      <div className="absolute right-0 bottom-0 hidden origin-bottom-right scale-50 sm:block">
        <div className="w-215 [&>svg]:w-full">
          <SchoolBuilding />
        </div>
      </div>
    </div>
  );
}
