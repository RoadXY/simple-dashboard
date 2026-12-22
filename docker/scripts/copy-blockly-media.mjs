// Blockly loads its icons and sounds from a "media" folder. Its default is a remote
// Google URL that no longer works, so the files of the installed package are copied
// into public/ and served by the dashboard itself.
import { cpSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = join(root, "public", "blockly-media");

rmSync(target, { recursive: true, force: true });
cpSync(join(root, "node_modules", "blockly", "media"), target, { recursive: true });
