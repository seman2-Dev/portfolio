// Runs the WebGL-disabled suite, then the WebGL-enabled suite (serial: software GL is CPU-bound),
// and fails if either fails. Requires a production build first: `npm run build`.
import { spawnSync } from "node:child_process";
let failed = false;
for (const script of ["test:e2e:ui", "test:e2e:webgl"]) {
  const r = spawnSync("npm", ["run", script], { stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) failed = true;
}
process.exit(failed ? 1 : 0);
