"use client";

import { classes } from "@/content/school";
import { useForm } from "@/lib/forms/useForm";
import { checkVisit, visitRange } from "@/lib/forms/visit";
import Field from "./Field";
import Form from "./Form";

// Set in the browser, because the page itself is built long before it is read.
function limitDates(input) {
  if (!input) return;
  const { first, last } = visitRange(new Date());
  input.min = first;
  input.max = last;
}

export default function VisitForm() {
  const form = useForm({ url: "/api/visit", check: checkVisit });
  const { errors } = form;

  return (
    <Form
      form={form}
      button="Send request"
      success={{
        title: "Thank you. We have received your request.",
        text: "Our admissions team will call or email you to confirm your visit.",
      }}
      className="max-w-3xl"
    >
      <Field
        label="Your name"
        name="name"
        autoComplete="name"
        required
        error={errors.name}
        className="col-span-full"
      />
      <Field
        label="Phone number"
        name="phone"
        type="tel"
        autoComplete="tel"
        required
        error={errors.phone}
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
        label="Preferred date"
        name="visit_date"
        type="date"
        ref={limitDates}
        hint="Monday to Friday, up to 3 months ahead."
        required
        error={errors.visit_date}
      />
      <Field
        as="select"
        label="Class of interest"
        name="class_of_interest"
        hint="The class your child would join."
        required
        defaultValue=""
        error={errors.class_of_interest}
      >
        <option value="">Choose a class</option>
        {classes.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </Field>
      <Field
        as="textarea"
        label="Note (optional)"
        name="note"
        rows={4}
        error={errors.note}
        className="col-span-full"
      />
    </Form>
  );
}
