"use client";

import Field from "@/components/Field";
import Form from "@/components/Form";
import { checkEmailOnly } from "@/lib/forms/account";
import { useForm } from "@/lib/forms/useForm";

// Asks for an email address, then says to check it. Used for a new link and for a forgotten password.
export default function EmailForm({ url, button, sent }) {
  const form = useForm({ url, check: checkEmailOnly });

  return (
    <Form form={form} button={button} success={{ title: "Check your email", text: sent }}>
      <Field
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        required
        error={form.errors.email}
        className="col-span-full"
      />
    </Form>
  );
}
