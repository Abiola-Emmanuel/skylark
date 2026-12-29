import Hero from "@/components/home/Hero";
import LifePhotos from "@/components/home/LifePhotos";
import Sport from "@/components/home/Sport";
import Subjects from "@/components/home/Subjects";
import ThisTerm from "@/components/home/ThisTerm";
import VisitPanel from "@/components/home/VisitPanel";
import WelcomeWords from "@/components/home/WelcomeWords";
import HowToJoin from "@/components/HowToJoin";
import Questions from "@/components/Questions";

export default function Home() {
  return (
    <>
      <Hero />
      <WelcomeWords />
      <LifePhotos />
      <Subjects />
      <Sport />
      <ThisTerm />
      <HowToJoin wide />
      <Questions wide />
      <VisitPanel />
    </>
  );
}
