import { Mail, Globe } from "lucide-react";
import type { SocialLink } from "@/types";
import { GithubIcon, LinkedinIcon, XIcon } from "./BrandIcons";

const map = { github: GithubIcon, linkedin: LinkedinIcon, twitter: XIcon, mail: Mail, globe: Globe } as const;
export function SocialIcon({ name, className }: { name: SocialLink["icon"]; className?: string }) {
  const I = map[name];
  return <I className={className} aria-hidden />;
}
