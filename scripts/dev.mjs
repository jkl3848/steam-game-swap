import { spawn } from "node:child_process";

const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const scripts = ["dev:web", "dev:emulators"];

const children = scripts.map((script) =>
  spawn(pnpm, ["run", script], {
    stdio: "inherit",
    shell: process.platform === "win32",
    env: process.env,
  }),
);

function shutdown() {
  for (const child of children) {
    if (!child.killed) child.kill();
  }
}

process.on("SIGINT", () => {
  shutdown();
  process.exit(0);
});
process.on("SIGTERM", () => {
  shutdown();
  process.exit(0);
});

for (const child of children) {
  child.on("exit", (code, signal) => {
    if (signal) return;
    if (code && code !== 0) {
      shutdown();
      process.exit(code);
    }
  });
}
