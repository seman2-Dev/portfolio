import type { Project } from "@/types";

/**
 * ✏️ EDIT ME. Project data shared by the Developer, Open Source and Security personas.
 * Entries with `repoUrl` can appear in the Open Source persona; use `showIn` to limit a project to specific personas.
 */
export const projects: Project[] = [
  {
    slug: "dev-stack",
    title: "Dev Stack",
    summary: "An interactive builder for comparing frontend, backend, database and tooling options.",
    description:
      "Explore technologies by category, compare them side by side, and assemble a development stack for a project. Built as a responsive React app with Tailwind CSS and DaisyUI.",
    category: "Frontend",
    preview: "portfolio",
    stack: ["React", "Vite", "TypeScript", "Tailwind CSS", "DaisyUI"],
    features: [
      "Browse frontend, backend, database and tooling options",
      "Compare technologies side by side",
      "Build a live stack summary",
      "Responsive layout",
    ],
    image: "/dev-stack.png",
    liveUrl: "https://dev-stack2.netlify.app/",
  },
  {
    slug: "egg-sell",
    title: "EggSell Shop",
    summary: "A farm-egg storefront with live stock tracking and an interactive 3D egg display.",
    description:
      "A lightweight shop for farm-fresh eggs: stock, sold and available counts update in one place, with a Three.js egg display and a simple order form. Built with plain HTML, CSS and JavaScript.",
    category: "Frontend",
    preview: "scene",
    stack: ["HTML", "CSS", "JavaScript", "Three.js"],
    features: [
      "Live stock, sold and available totals",
      "Interactive 3D egg display",
      "Order form for home delivery",
      "Responsive single-page layout",
    ],
    image: "/egg-sell.png",
    liveUrl: "https://eggsell-shop.netlify.app/",
  },
  {
    slug: "hostel-management",
    title: "Hostel Management System",
    summary: "A bilingual hostel portal for room availability, meals, expenses and seat applications.",
    description:
      "A full-stack hostel platform for Shaheed Monayem Chhatrabas with room and seat availability, daily meal menus, bazar and expense tracking, and online seat applications. The interface supports Bangla and English and includes a dark theme.",
    category: "Full-Stack",
    preview: "api",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Express", "MongoDB"],
    features: [
      "Bangla and English interface",
      "Room and seat availability",
      "Daily meal and bazar tracking",
      "Online seat application form",
      "Dark mode",
    ],
    image: "/hostel-management.png",
    liveUrl: "https://shaheed-monayem-hostel.vercel.app/",
  },
  {
    slug: "fixmate",
    title: "FixMate",
    summary: "A marketplace for booking verified device-repair technicians.",
    description:
      "FixMate connects customers with verified repair technicians for phones, laptops, ACs and appliances. Customers search by device, book a repair and pay after delivery; technicians can list their services. Built with Next.js, Better Auth, MongoDB and Stripe.",
    category: "Full-Stack",
    preview: "api",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "MongoDB", "Stripe", "Better Auth"],
    features: [
      "Search and filter repair services",
      "Verified technician listings",
      "Online booking flow",
      "Stripe checkout",
      "Customer and technician accounts",
    ],
    image: "/fixmate.png",
    liveUrl: "https://fixmate-client1.vercel.app",
  },
  {
    slug: "studiospace",
    title: "StudioSpace",
    summary: "A booking marketplace for photo, music and podcast studios.",
    description:
      "StudioSpace helps creators find and book studios by location and type, compare rates and amenities, and list their own spaces. The frontend is built with Next.js and Tailwind CSS, backed by an Express/MongoDB API with Better Auth.",
    category: "Full-Stack",
    preview: "api",
    stack: ["Next.js", "JavaScript", "Tailwind CSS", "MongoDB", "Better Auth"],
    features: [
      "Search studios by name, city and type",
      "Featured studio listings with ratings",
      "Studio detail and booking flow",
      "Host-your-space onboarding",
      "Authentication",
    ],
    image: "/studiospace.png",
    liveUrl: "https://studiospace2.vercel.app",
  },
  {
    slug: "gitfolio-md",
    title: "Gitfolio.md",
    summary: "Turns a GitHub username into a polished README profile with live previews and themes.",
    description:
      "Gitfolio.md generates a profile README from a GitHub username: banners, repository cards, stats, social links and selectable colour themes, with live preview, Markdown copy and README download. Built with Next.js and TypeScript.",
    category: "Frontend",
    preview: "portfolio",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Zod"],
    features: [
      "Generate a profile README from a username",
      "Live preview and colour themes",
      "Repository cards and stats",
      "Copy Markdown or download README.md",
    ],
    image: "/gitfolio-demo.gif",
    repoUrl: "https://github.com/seman2-Dev/gitfolio-md",
    liveUrl: "https://gitfolio-md.vercel.app",
    showIn: ["opensource"],
  },
  {
    slug: "nexora-portfolio",
    title: "NEXORA Portfolio",
    summary: "A hybrid portfolio: classic navigation plus an optional, lazy-loaded 3D cyber environment.",
    description:
      "The site you are looking at. Content is driven by typed config files, the 3D hero loads on idle only when WebGL is available, and every effect has a static or reduced-motion fallback.",
    category: "Frontend",
    preview: "portfolio",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
    features: ["Typed content configuration", "Lazy-loaded WebGL with static fallback", "prefers-reduced-motion support", "Keyboard-accessible navigation"],
    featured: true,
    showIn: ["security"],
  },
  {
    slug: "defense-center",
    title: "Simulated Defense Center",
    summary: "An educational, clearly-labelled simulation of a security-operations interface.",
    description:
      "Network topology, animated packets, an event feed and a fictional vulnerability scan — all generated in the browser for demonstration. It never touches a real system and every panel is marked as simulated.",
    category: "Cybersecurity",
    preview: "soc",
    stack: ["React", "Canvas 2D", "TypeScript"],
    features: ["Animated network topology", "Simulated event feed", "Fictional scan walkthrough", "Explicit 'simulated data' labelling"],
    showIn: ["security"],
  },
  {
    slug: "interactive-terminal",
    title: "Interactive Terminal",
    summary: "A mock Linux-style shell with defensive security explainers.",
    description:
      "A safe, in-browser terminal with command history, tab completion and educational commands that explain concepts like SQL injection and XSS from a defensive point of view. It is not a real shell.",
    category: "Experimental",
    preview: "terminal",
    stack: ["React", "TypeScript"],
    features: ["History and tab-completion", "Defensive concept explainers", "Mock-only scan output", "Screen-reader friendly log"],
    showIn: ["security"],
  },
  {
    slug: "secure-contact",
    title: "Secure Contact Pipeline",
    summary: "A validated contact form backed by a hardened route handler.",
    description:
      "Shared client/server validation, a honeypot field, per-IP rate limiting, HTML escaping and provider-agnostic delivery. It reports honestly when no delivery provider is configured instead of pretending to send.",
    category: "Full-Stack",
    preview: "api",
    stack: ["Next.js Route Handlers", "TypeScript", "Resend API"],
    features: ["Server-side validation", "Honeypot and rate limiting", "Escaped HTML output", "Honest 'not configured' state"],
    showIn: ["security"],
  },
  {
    slug: "cyber-environment",
    title: "3D Cyber Environment",
    summary: "A procedural WebGL scene: holographic core, shield, network and circuit floor.",
    description:
      "Built with React Three Fiber and custom GLSL shaders. Instanced rendering and a single shared uniform clock keep it light, and it pauses when off-screen or when the tab is hidden.",
    category: "Experimental",
    preview: "scene",
    stack: ["Three.js", "React Three Fiber", "GLSL"],
    features: ["Custom holographic shaders", "Instanced nodes and data packets", "Depth-based camera parallax", "Mobile and low-power fallbacks"],
    showIn: ["security"],
  },
];

export const projectCategories = ["All Projects", "Frontend", "Full-Stack", "Cybersecurity", "Experimental"] as const;
