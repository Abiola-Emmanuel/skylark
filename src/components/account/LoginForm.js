"use client";

import Field from "@/components/Field";
import Form from "@/components/Form";
import { checkLogin } from "@/lib/forms/account";
import { useForm } from "@/lib/forms/useForm";
import PasswordField from "./PasswordField";

export default function LoginForm() {
  const form = useForm({ url: "/api/auth/login", check: checkLogin });
  const { errors } = form;

  return (
    <Form form={form} button="Log in">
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
        autoComplete="current-password"
        error={errors.password}
        className="col-span-full"
      />
    </Form>
  );
}
