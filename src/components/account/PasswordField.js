"use client";

import { useState } from "react";
import Field from "@/components/Field";

export default function PasswordField({ className = "", ...props }) {
  const [shown, setShown] = useState(false);

  return (
    <div className={`relative ${className}`}>
      <Field {...props} name="password" type={shown ? "text" : "password"} required />
      {/* After the field, so the keyboard reaches the field first. */}
      <button
        type="button"
        aria-pressed={shown}
        aria-label="Show password"
        onClick={() => setShown(!shown)}
        className="absolute -top-2 right-0 cursor-pointer py-2 font-semibold text-brand hover:text-brand-dark"
      >
        {shown ? "Hide" : "Show"}
      </button>
    </div>
  );
}
