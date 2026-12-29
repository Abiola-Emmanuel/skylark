// The skylark on its own. It fills the same box as the crest, so it always sits in the same place.
export function Skylark({ className }) {
  return (
    <svg viewBox="0 0 44 52" className={`h-13 w-11 ${className}`} aria-hidden="true">
      <path d="M7 25c6-1 9-3 12-7 2-4 6-6 10-5l5 2-5 2c0 7-4 12-11 13l-7 4 2-5c-3 0-5-2-6-4Z" />
    </svg>
  );
}

export default function Crest() {
  return (
    <span className="relative shrink-0">
      <svg viewBox="0 0 44 52" className="h-13 w-11" aria-hidden="true">
        <path
          className="fill-brand"
          d="M2 2H42V28C42 40 33 47 22 51 11 47 2 40 2 28Z"
        />
        <path
          className="fill-none stroke-white stroke-2"
          d="M11 38c4-2 8-1 11 1 3-2 7-3 11-1"
        />
      </svg>
      <Skylark className="crest-bird absolute inset-0 fill-white" />
    </span>
  );
}
