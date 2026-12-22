import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "..", "..");

/** Pages and styles that are served as written; a remote script, style or image would need internet. */
function ownFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return ["blockly-media", "swagger-ui"].includes(entry.name) ? [] : ownFiles(path);
    return /\.(html|css)$/.test(entry.name) ? [path] : [];
  });
}

describe("offline use", () => {
  it("loads no scripts, styles or images from the internet", () => {
    const remote = /(?:<(?:script|img|source|iframe)[^>]*\ssrc|<link[^>]*\shref)\s*=\s*["'](?:https?:)?\/\/|@import\s+(?:url\()?["']?(?:https?:)?\/\/|url\(\s*["']?(?:https?:)?\/\//i;
    const offenders = [...ownFiles(join(root, "public")), ...ownFiles(join(root, "src", "client"))]
      .filter((file) => remote.test(readFileSync(file, "utf8")));
    expect(offenders).toEqual([]);
  });
});
