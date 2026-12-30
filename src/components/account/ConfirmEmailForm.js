"use client";

import Form from "@/components/Form";
import { checkLink } from "@/lib/forms/account";
import { useForm } from "@/lib/forms/useForm";
import LinkToken from "./LinkToken";

export default function ConfirmEmailForm() {
  const form = useForm({ url: "/api/auth/confirm", check: checkLink });

  return (
    <Form form={form} button="Confirm my email">
      <LinkToken />
    </Form>
  );
}
