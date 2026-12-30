import AccountPage from "@/components/account/AccountPage";
import EmailForm from "@/components/account/EmailForm";
import TextLink from "@/components/account/TextLink";
import { photos } from "@/content/photos";

export const metadata = {
  title: "Get a new link",
  description: "We will send you a new link to confirm your email.",
};

export default function NewLink() {
  return (
    <AccountPage {...metadata} photo={photos.teacher} crop="object-center">
      <EmailForm
        url="/api/auth/new-link"
        button="Send new link"
        sent="If this email is waiting to be confirmed, we have sent a new link. It can take a few minutes, so look in your spam folder too."
      />
      <p className="mt-8">
        Already confirmed? <TextLink href="/login">Log in</TextLink>
      </p>
    </AccountPage>
  );
}
