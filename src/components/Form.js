const takeFocus = (element) => element?.focus();

// The look around a form's fields. "form" is what useForm gives back.
// Forms that open another page when they succeed, like Log in, have no "success".
export default function Form({ form, button, success, className = "", children }) {
  const { status, message, onSubmit } = form;

  if (status === "sent")
    return (
      <div
        ref={takeFocus}
        tabIndex={-1}
        role="status"
        className={`rounded-panel border border-rule bg-tint p-6 outline-none md:p-10 ${className}`}
      >
        <h2 className="font-heading text-subtitle">{success.title}</h2>
        <div className="mt-2 text-lg text-ink-soft">{success.text}</div>
      </div>
    );

  return (
    // post: if the page's code has not loaded yet, what was typed stays out of the web address.
    <form method="post" noValidate onSubmit={onSubmit} className={className}>
      <div className="grid gap-6 sm:grid-cols-2">{children}</div>
      {/* Trap for bots. The server throws away anything sent with this filled in. */}
      {success && (
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="subject">Leave this empty</label>
          <input id="subject" name="subject" tabIndex={-1} autoComplete="off" />
        </div>
      )}
      <p role="alert" className="mt-6 rounded-control border border-alert p-4 font-medium text-alert empty:hidden">
        {message}
      </p>
      <button
        aria-disabled={status === "sending"}
        className="button mt-8 w-full cursor-pointer bg-brand px-7 py-4 text-white outline-brand hover:bg-brand-dark aria-disabled:cursor-default aria-disabled:bg-ink-soft sm:w-auto"
      >
        {status === "sending" ? "Sending..." : button}
      </button>
    </form>
  );
}
