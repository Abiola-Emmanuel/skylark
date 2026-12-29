"use client";

import { checkContact } from "@/lib/forms/contact";
import { useForm } from "@/lib/forms/useForm";
import Field from "./Field";
import Form from "./Form";

export default function ContactForm() {
  const form = useForm({ url: "/api/contact", check: checkContact });
  const { errors } = form;

  return (
    <Form
      form={form}
      button="Send message"
      success={{
        title: "Thank you. We have received your message.",
        text: "The school office will reply to you by email.",
      }}
    >
      <Field
        label="Your name"
        name="name"
        autoComplete="name"
        required
        error={errors.name}
      />
      <Field
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        required
        error={errors.email}
      />
      <Field
        as="textarea"
        label="Message"
        name="message"
        rows={7}
        required
        error={errors.message}
        className="col-span-full"
      />
    </Form>
  );
}
