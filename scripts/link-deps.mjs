// Weave builds each node in a fresh git worktree with no node_modules. Borrow the main
// checkout's (found through git's common dir) so `vite build` works there too.
import { execFileSync } from "node:child_process";
import { existsSync, symlinkSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

if (!existsSync("node_modules")) {
  const common = execFileSync("git", ["rev-parse", "--git-common-dir"], { encoding: "utf8" }).trim();
  const main = join(dirname(resolve(common)), "node_modules");
  if (!existsSync(main)) throw new Error(`link-deps: no node_modules at ${main}; run pnpm install there`);
  symlinkSync(main, "node_modules", "dir");
  console.log(`link-deps: node_modules -> ${main}`);
}
