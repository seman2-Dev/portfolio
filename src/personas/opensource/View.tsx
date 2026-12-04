import { Contact } from "@/components/contact/Contact";
import { getGithubData, githubProfileUrl as githubUrl } from "@/lib/github-site";
import { OpenSourceHero } from "./Hero";
import { ForestPhilosophy } from "./sections/Forest";
import { RepositoryGrove } from "./sections/Grove";
import { ContributionRiver } from "./sections/River";
import { CommunityEcosystem } from "./sections/Ecosystem";
import { OpenSourceProjects } from "./sections/Projects";
import { ToolsMycelium } from "./sections/Tools";
import { GrowthRings } from "./sections/Rings";
import { sectionNumber } from "../numbering";
import { opensource } from "./config";

/** Server component: GitHub data is fetched here (cached, optional server-only token) and handed to the sections as plain props. */
export async function OpenSourceView() {
  const data = await getGithubData();
  return (
    <>
      <OpenSourceHero githubUrl={githubUrl} />
      <ForestPhilosophy />
      <RepositoryGrove data={data} />
      <ContributionRiver data={data} />
      <CommunityEcosystem />
      <OpenSourceProjects />
      <ToolsMycelium />
      <GrowthRings />
      <Contact index={sectionNumber(opensource, "contact")} eyebrow="Contact" title="Send a Lantern" intro="Questions, ideas or a project to compare notes on? Send a message. It is validated in the browser and again on the server." />
    </>
  );
}
