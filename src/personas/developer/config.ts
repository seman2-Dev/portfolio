import type { PersonaConfig } from "../types";

export const developer: PersonaConfig = {
  id: "developer",
  label: "Developer",
  jobTitle: "Full-Stack Developer",
  descriptor: "Digital engineering workspace",
  href: "/developer",
  nav: [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "skills", label: "Skills" },
    { id: "projects", label: "Projects" },
    { id: "workspace", label: "Workspace" },
    { id: "journey", label: "Journey" },
    { id: "github", label: "GitHub" },
    { id: "contact", label: "Contact" },
  ],
  metadata: {
    title: "Developer",
    description: "Full-stack engineering: projects, stack, development journey and workflow.",
  },
  themeColor: "#0c0e13",
  transitionBg: "#0c0e13",
  transitionAccent: "#22d3ee",
};
