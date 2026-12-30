"use client";

import { useState } from "react";
import Button from "./Button";

// Which dialog is open, and what happens after a change: close it, say what was saved, load again.
export function useDone(reload) {
  const [notice, setNotice] = useState("");
  const [open, setOpen] = useState(null);
  const close = () => setOpen(null);

  function done(text) {
    close();
    setNotice(text);
    reload();
    // The button that was used may be gone, so keep the keyboard on the page.
    document.getElementById("main").focus({ preventScroll: true });
  }

  return { open, setOpen, close, done, notice, setNotice };
}

// Says what was saved. Stays at the bottom of the screen, so it is seen from any row.
export default function Notice({ children, onClose }) {
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-10 flex justify-center">
      {children && (
        <div className="pointer-events-auto flex max-w-150 items-center gap-4 rounded-panel border border-ink-soft bg-white p-4 font-medium wrap-anywhere shadow-lg">
          <p>{children}</p>
          <Button onClick={onClose}>Close</Button>
        </div>
      )}
    </div>
  );
}
