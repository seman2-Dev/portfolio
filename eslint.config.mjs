import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts", "scripts/forest/spike-harness/**"]  /* throwaway Phase 5 blockout harness, not application code */ },
  ...coreWebVitals,
  ...typescript,
];
export default config;
