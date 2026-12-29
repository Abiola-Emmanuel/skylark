import PageHeader from "@/components/PageHeader";
import Values from "@/components/Values";
import VisitBanner from "@/components/VisitBanner";
import Welcome from "@/components/Welcome";
import WhyChoose from "@/components/WhyChoose";

export const metadata = {
  title: "About",
  description:
    "Skylark College is a co-educational day school for students from JSS1 to SS3.",
};

export default function About() {
  return (
    <>
      <PageHeader {...metadata} />
      <Welcome title="Who we are" />
      <Values />
      <WhyChoose />
      <VisitBanner />
    </>
  );
}
