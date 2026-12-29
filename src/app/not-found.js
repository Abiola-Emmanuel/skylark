import ButtonLink from "@/components/ButtonLink";
import PageHeader from "@/components/PageHeader";

export const metadata = {
  title: "Page not found",
  description: "Sorry, we could not find the page you are looking for.",
};

export default function NotFound() {
  return (
    <>
      <PageHeader {...metadata} />
      <div className="page-width flex py-16 lg:py-26">
        <ButtonLink href="/" variant="header">
          Back to Home
        </ButtonLink>
      </div>
    </>
  );
}
