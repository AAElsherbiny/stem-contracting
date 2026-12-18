import Hero from "./components/Hero";
import StatsStrip from "./components/StatsStrip";
import About from "./components/About";
import WhatWeDo from "./components/WhatWeDo";
import FeaturedProjects from "./components/FeaturedProjects";
import CtaBanner from "../../components/ui/CtaBanner";

export default function HomePage() {
  return (
    <>
      <Hero />
      <StatsStrip />
      <About />
      <WhatWeDo />
      <FeaturedProjects />
      <CtaBanner />
    </>
  );
}
