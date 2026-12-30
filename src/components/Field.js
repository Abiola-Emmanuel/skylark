// A label, its field, and the hint and error that screen readers read with it.
// "as" is the kind of field: input, select or textarea.
export default function Field({
  as: Control = "input",
  label,
  name,
  hint,
  error,
  className = "",
  ...props
}) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className}>
      <label htmlFor={name} className="block font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`${name}-hint`} className="mt-1 text-sm text-ink-soft">
          {hint}
        </p>
      )}
      <Control
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={`mt-2 block w-full min-w-0 rounded-control border border-ink-soft bg-white px-4 text-lg transition-colors hover:border-brand focus:border-brand focus:outline-2 focus:-outline-offset-1 focus:outline-brand aria-invalid:border-alert file:mr-4 file:h-full file:cursor-pointer file:font-semibold file:text-brand ${Control === "textarea" ? "py-3" : "h-13"}`}
        {...props}
      />
      {error && (
        <p id={`${name}-error`} className="mt-2 flex gap-2 font-medium text-alert">
          <svg
            viewBox="0 0 24 24"
            className="mt-0.5 size-5 shrink-0 fill-none stroke-current stroke-2"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6.5v7M12 16v2" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
