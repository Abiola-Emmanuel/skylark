import HowToJoin from "@/components/HowToJoin";
import PageHeader from "@/components/PageHeader";
import Questions from "@/components/Questions";
import VisitBanner from "@/components/VisitBanner";
import WhatToBring from "@/components/WhatToBring";

export const metadata = {
  title: "Admissions",
  description:
    "How to join Skylark College, what to bring and answers to common questions.",
};

export default function Admissions() {
  return (
    <>
      <PageHeader {...metadata} />
      <HowToJoin />
      <WhatToBring />
      <Questions />
      <VisitBanner />
    </>
  );
}
