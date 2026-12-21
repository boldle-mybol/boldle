import fs from "node:fs";
import { fileURLToPath } from "node:url";

const FILE = fileURLToPath(new URL("../daily-answers.json", import.meta.url));

if (!fs.existsSync(FILE)) {
  fs.writeFileSync(FILE, "{}\n");
}
