// The dashboard must work without internet. Files that libraries would otherwise
// load from a remote server are copied from the installed packages into public/:
// - Blockly icons and sounds (its default is a Google URL that no longer works);
// - Swagger UI for the /api-docs page.
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const modules = join(root, "node_modules");

function freshDirectory(...parts) {
  const directory = join(root, "public", ...parts);
  rmSync(directory, { recursive: true, force: true });
  mkdirSync(directory, { recursive: true });
  return directory;
}

cpSync(join(modules, "blockly", "media"), freshDirectory("blockly-media"), { recursive: true });

const swagger = freshDirectory("api-docs", "swagger-ui");
for (const file of ["swagger-ui.css", "swagger-ui-bundle.js", "LICENSE"]) {
  cpSync(join(modules, "swagger-ui-dist", file), join(swagger, file));
}
