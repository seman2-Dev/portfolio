import type { PersonaConfig } from "../types";

export const security: PersonaConfig = {
  id: "security",
  label: "Security",
  descriptor: "Cybersecurity operations center",
  jobTitle: "Cybersecurity Enthusiast",
  href: "/security",
  nav: [
    { id: "home", label: "Home" },
    { id: "profile", label: "Profile" },
    { id: "skills", label: "Skills" },
    { id: "tracks", label: "Tracks" },
    { id: "labs", label: "Labs" },
    { id: "research", label: "Research" },
    { id: "projects", label: "Projects" },
    { id: "journey", label: "Journey" },
    { id: "contact", label: "Contact" },
  ],
  metadata: {
    title: "Security",
    description: "Cybersecurity learning, labs and projects. Educational and simulated; no live targets.",
  },
  themeColor: "#060b18",
  transitionBg: "#060b18",
  transitionAccent: "#39ff88",
};
