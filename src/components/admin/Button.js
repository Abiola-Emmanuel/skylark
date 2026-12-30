const looks = {
  main: "border-brand bg-brand text-white hover:bg-brand-dark",
  plain: "border-ink-soft bg-white text-ink hover:border-brand hover:text-brand",
  danger: "border-alert bg-white text-alert hover:bg-alert hover:text-white",
};

export const buttonStyle = (look) =>
  `button inline-block cursor-pointer border px-4 py-2 outline-brand aria-disabled:cursor-default aria-disabled:opacity-60 ${looks[look]}`;

// While busy it stays in place for the keyboard. useSave ignores a second click.
export default function Button({ look = "plain", busy, busyText = "Saving...", children, ...props }) {
  return (
    <button type="button" aria-disabled={busy || undefined} {...props} className={buttonStyle(look)}>
      {busy ? busyText : children}
    </button>
  );
}
