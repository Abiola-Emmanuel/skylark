import Academics from "@/components/Academics";
import Facts from "@/components/Facts";
import Hero from "@/components/Hero";
import HowToJoin from "@/components/HowToJoin";
import Life from "@/components/Life";
import News from "@/components/News";
import Questions from "@/components/Questions";
import VisitBanner from "@/components/VisitBanner";
import Welcome from "@/components/Welcome";
import WhyChoose from "@/components/WhyChoose";

export default function Home() {
  return (
    <>
      <Hero />
      <Facts />
      <Welcome />
      <WhyChoose />
      <Academics />
      <Life />
      <News />
      <HowToJoin />
      <Questions />
      <VisitBanner />
    </>
  );
}
