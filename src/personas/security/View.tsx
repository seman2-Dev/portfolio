import { Contact } from "@/components/contact/Contact";
import { SecurityHero } from "./Hero";
import { SecurityProfile } from "./sections/Profile";
import { SecuritySkills } from "./sections/Skills";
import { SecurityTracks } from "./sections/Tracks";
import { SecurityLabs } from "./sections/Labs";
import { SecurityResearch } from "./sections/Research";
import { SecurityProjects } from "./sections/Projects";
import { SecurityJourney } from "./sections/Journey";
import { sectionNumber } from "../numbering";
import { security } from "./config";

/** Section order matches `nav` in ./config.ts and the numbers shown in each section heading. */
export function SecurityView() {
  return (
    <>
      <SecurityHero />
      <SecurityProfile />
      <SecuritySkills />
      <SecurityTracks />
      <SecurityLabs />
      <SecurityResearch />
      <SecurityProjects />
      <SecurityJourney />
      <Contact index={sectionNumber(security, "contact")} eyebrow="Contact" title="Open a Channel" intro="Questions, feedback or study notes to compare? Send a message. It is validated in the browser and again on the server." />
    </>
  );
}
