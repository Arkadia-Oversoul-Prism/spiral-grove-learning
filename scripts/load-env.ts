import { existsSync, readFileSync } from "node:fs";

/**
 * Load .env values over any ambient environment. The sandbox and some CI runners
 * export a DATABASE_URL for an unrelated project, so local tooling must win.
 * Production deployments have no .env file and keep their platform variables.
 */
export function loadLocalEnv(path = ".env"): void {
  if (!existsSync(path)) return;
  for (const rawLine of readFileSync(path, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const separator = line.indexOf("=");
    if (separator < 1) continue;
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}
