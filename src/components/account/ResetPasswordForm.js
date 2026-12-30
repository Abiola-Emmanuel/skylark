"use client";

import Form from "@/components/Form";
import { checkReset } from "@/lib/forms/account";
import { useForm } from "@/lib/forms/useForm";
import LinkToken from "./LinkToken";
import PasswordField from "./PasswordField";
import TextLink from "./TextLink";

export default function ResetPasswordForm() {
  const form = useForm({ url: "/api/auth/reset-password", check: checkReset });

  return (
    <Form
      form={form}
      button="Save new password"
      success={{
        title: "Your password has been changed",
        text: (
          <p>
            For your safety, we have logged you out on all your devices.{" "}
            <TextLink href="/login">Log in</TextLink> with your new password.
          </p>
        ),
      }}
    >
      <LinkToken />
      <PasswordField
        label="New password"
        hint="At least 8 characters."
        autoComplete="new-password"
        error={form.errors.password}
        className="col-span-full"
      />
    </Form>
  );
}
