import AccountPage from "@/components/account/AccountPage";
import ConfirmEmailForm from "@/components/account/ConfirmEmailForm";
import TextLink from "@/components/account/TextLink";
import { photos } from "@/content/photos";

export const metadata = {
  title: "Confirm your email",
  description: "Press the button to finish setting up your account.",
};

export default function ConfirmEmail() {
  return (
    <AccountPage {...metadata} photo={photos.teacher} crop="object-center">
      <ConfirmEmailForm />
      <p className="mt-8">
        Link not working? <TextLink href="/new-link">Get a new link</TextLink>
      </p>
    </AccountPage>
  );
}
