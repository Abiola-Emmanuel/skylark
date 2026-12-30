import AccountPage from "@/components/account/AccountPage";
import ResetPasswordForm from "@/components/account/ResetPasswordForm";
import TextLink from "@/components/account/TextLink";
import { photos } from "@/content/photos";

export const metadata = {
  title: "Reset password",
  description: "Choose a new password for your account.",
};

export default function ResetPassword() {
  return (
    <AccountPage {...metadata} photo={photos.classroom} crop="object-[66%_50%]">
      <ResetPasswordForm />
      <p className="mt-8">
        Link not working?{" "}
        <TextLink href="/forgot-password">Get a new link</TextLink>
      </p>
    </AccountPage>
  );
}
