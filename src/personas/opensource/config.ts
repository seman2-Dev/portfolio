import type { PersonaConfig } from "../types";

export const opensource: PersonaConfig = {
  id: "opensource",
  label: "Open Source",
  descriptor: "The enchanted digital forest",
  jobTitle: "Open-source learner and full-stack developer",
  href: "/opensource",
  nav: [
    { id: "home", label: "Home" },
    { id: "forest", label: "Forest" },
    { id: "grove", label: "Grove" },
    { id: "river", label: "River" },
    { id: "ecosystem", label: "Ecosystem" },
    { id: "projects", label: "Projects" },
    { id: "tools", label: "Tools" },
    { id: "rings", label: "Rings" },
    { id: "contact", label: "Contact" },
  ],
  metadata: {
    title: "Open Source",
    description: "Open-source work, repositories and community, grown in an enchanted digital forest. Real data from a connected GitHub profile, or a clearly labelled empty state.",
  },
  themeColor: "#050b1a",
  transitionBg: "#050b1a",
  transitionAccent: "#2de2e6",
};
