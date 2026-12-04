import { Contact } from "@/components/contact/Contact";
import { DeveloperWorkspace } from "@/components/developer/DeveloperWorkspace";
import { DeveloperHero } from "./Hero";
import { DeveloperAbout } from "./sections/About";
import { DeveloperSkills } from "./sections/Skills";
import { DeveloperProjects } from "./sections/Projects";
import { DeveloperJourney } from "./sections/Journey";
import { GithubActivity } from "./sections/GithubActivity";
import { getGithubData } from "@/lib/github-site";
import { sectionNumber } from "../numbering";
import { developer } from "./config";

/** Section order matches `nav` in ./config.ts and the numbering shown in each section heading. */
export async function DeveloperView() {
  const github = await getGithubData();
  return (
    <>
      <DeveloperHero />
      <DeveloperAbout />
      <DeveloperSkills />
      <DeveloperProjects />
      <DeveloperWorkspace id="workspace" index="04" />
      <DeveloperJourney />
      <GithubActivity data={github} />
      <Contact index={sectionNumber(developer, "contact")} eyebrow="Contact" title="Get in Touch" intro="Have a question, a project idea or feedback? Send a message. It is validated in the browser and again on the server." />
    </>
  );
}
