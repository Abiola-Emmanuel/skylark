import { Suspense } from "react";
import AccountPage from "@/components/account/AccountPage";
import LoginForm from "@/components/account/LoginForm";
import TextLink from "@/components/account/TextLink";
import { photos } from "@/content/photos";
import { skipLogin } from "@/lib/auth/person";

export const metadata = {
  title: "Log in",
  description: "For students, teachers and school staff.",
};

async function SkipLogin() {
  await skipLogin();
  return null;
}

export default function Login() {
  return (
    <AccountPage {...metadata} photo={photos.library} crop="object-center">
      {/* The form shows at once and does not wait for this check. */}
      <Suspense>
        <SkipLogin />
      </Suspense>
      <LoginForm />
      <ul className="mt-8 grid gap-3">
        <li>
          <TextLink href="/forgot-password">Forgot password?</TextLink>
        </li>
        <li>
          New here? <TextLink href="/sign-up">Sign up</TextLink>
        </li>
        <li>
          Email not confirmed yet? <TextLink href="/new-link">Get a new link</TextLink>
        </li>
      </ul>
    </AccountPage>
  );
}
