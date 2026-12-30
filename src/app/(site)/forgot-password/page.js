import AccountPage from "@/components/account/AccountPage";
import EmailForm from "@/components/account/EmailForm";
import TextLink from "@/components/account/TextLink";
import { photos } from "@/content/photos";

export const metadata = {
  title: "Forgot password",
  description: "Enter your email and we will send you a link to choose a new password.",
};

export default function ForgotPassword() {
  return (
    <AccountPage {...metadata} photo={photos.classroom} crop="object-[66%_50%]">
      <EmailForm
        url="/api/auth/forgot-password"
        button="Send link"
        sent="If this email has an account, we have sent a link to choose a new password. It can take a few minutes, so look in your spam folder too."
      />
      <p className="mt-8">
        Remembered it? <TextLink href="/login">Log in</TextLink>
      </p>
    </AccountPage>
  );
}
