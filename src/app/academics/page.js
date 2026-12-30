import Academics from "@/components/Academics";
import Exams from "@/components/Exams";
import PageHeader from "@/components/PageHeader";
import SchoolYear from "@/components/SchoolYear";
import VisitBanner from "@/components/VisitBanner";
import { photos } from "@/content/photos";

export const metadata = {
  title: "Academics",
  description:
    "The subjects we teach at Skylark College, and how tests and exams work.",
};

export default function AcademicsPage() {
  return (
    <>
      <PageHeader
        {...metadata}
        photo={photos.science}
        crop="object-[50%_30%]"
      />
      <Academics />
      <SchoolYear />
      <Exams />
      <VisitBanner />
    </>
  );
}
