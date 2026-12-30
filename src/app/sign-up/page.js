import AccountPage from "@/components/account/AccountPage";
import SignUpForm from "@/components/account/SignUpForm";
import TextLink from "@/components/account/TextLink";
import { photos } from "@/content/photos";

export const metadata = {
  title: "Sign up",
  description: "For students and teachers. The school approves every new account.",
};

export default function SignUp() {
  return (
    <AccountPage {...metadata} photo={photos.science} crop="object-center">
      <SignUpForm />
      <p className="mt-8">
        Already have an account? <TextLink href="/login">Log in</TextLink>
      </p>
    </AccountPage>
  );
}
