import path from "path";
import fs from "fs";

export type SiteConfig = {
  intro: string;
};

const DATA_PATH = path.join(process.cwd(), "data", "site.json");
const DEFAULT: SiteConfig = { intro: "" };

export function getSiteConfig(): SiteConfig {
  if (!fs.existsSync(DATA_PATH)) return { ...DEFAULT };
  try {
    const raw = fs.readFileSync(DATA_PATH, "utf-8");
    const data = JSON.parse(raw) as Partial<SiteConfig>;
    return { intro: typeof data.intro === "string" ? data.intro : DEFAULT.intro };
  } catch {
    return { ...DEFAULT };
  }
}

export function saveSiteConfig(config: SiteConfig): void {
  const dir = path.dirname(DATA_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    DATA_PATH,
    JSON.stringify({ intro: config.intro }, null, 2),
    "utf-8"
  );
}
