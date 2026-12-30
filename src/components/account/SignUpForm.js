"use client";

import Field from "@/components/Field";
import Form from "@/components/Form";
import { checkSignUp } from "@/lib/forms/account";
import { useForm } from "@/lib/forms/useForm";
import PasswordField from "./PasswordField";
import TextLink from "./TextLink";

export default function SignUpForm() {
  const form = useForm({ url: "/api/auth/sign-up", check: checkSignUp });
  const { errors } = form;

  return (
    <Form
      form={form}
      button="Sign up"
      success={{
        title: "Check your email",
        text: (
          <>
            <p>
              If this email is new to us, we have sent you a link. Open it to
              confirm your email. It can take a few minutes, so look in your
              spam folder too.
            </p>
            <p className="mt-4">
              No email? <TextLink href="/new-link">Get a new link</TextLink>.
            </p>
          </>
        ),
      }}
    >
      <Field
        label="Full name"
        name="full_name"
        autoComplete="name"
        required
        error={errors.full_name}
        className="col-span-full"
      />
      <Field
        label="Email address"
        name="email"
        type="email"
        autoComplete="username"
        required
        error={errors.email}
        className="col-span-full"
      />
      <PasswordField
        label="Password"
        hint="At least 8 characters."
        autoComplete="new-password"
        error={errors.password}
        className="col-span-full"
      />
    </Form>
  );
}
