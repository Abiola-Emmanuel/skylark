import ButtonLink from "@/components/ButtonLink";
import PageHeader from "@/components/PageHeader";
import SiteFrame from "@/components/SiteFrame";

export const metadata = {
  title: "Page not found",
  description: "Sorry, we could not find the page you are looking for.",
};

export default function NotFound() {
  return (
    <SiteFrame>
      <PageHeader {...metadata} />
      <div className="flex px-side pb-[clamp(5rem,8vw,7.5rem)]">
        <ButtonLink href="/" variant="main">
          Back to Home
        </ButtonLink>
      </div>
    </SiteFrame>
  );
}
