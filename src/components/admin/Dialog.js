"use client";

import Button from "./Button";
import Problem from "./Problem";
import { useSave } from "@/lib/admin/api";

const show = (dialog) => {
  if (dialog && !dialog.open) dialog.showModal();
};

// Close it this way, so the browser gives the keyboard back to the button that opened it.
export const closeDialog = (event) => event.currentTarget.closest("dialog").close();

// The browser's own dialog: it keeps the keyboard inside, and Escape closes it.
export default function Dialog({ title, onClose, children }) {
  return (
    <dialog
      ref={show}
      onClose={onClose}
      aria-labelledby="dialog-title"
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-panel bg-white p-6 text-ink backdrop:bg-ink/60 sm:p-8"
    >
      <h2 id="dialog-title" className="font-heading text-subtitle wrap-anywhere">
        {title}
      </h2>
      {children}
    </dialog>
  );
}

// Asks once more before something that is hard to undo. change is what useSave's save() takes.
export function ConfirmDialog({ title, children, button, change, onDone, onClose }) {
  const { save, saving, message } = useSave();

  async function confirm() {
    if (await save(...change)) onDone();
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <div className="mt-3 wrap-anywhere">{children}</div>
      <Problem>{message}</Problem>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={closeDialog}>Cancel</Button>
        <Button look="danger" busy={saving} onClick={confirm}>
          {button}
        </Button>
      </div>
    </Dialog>
  );
}
