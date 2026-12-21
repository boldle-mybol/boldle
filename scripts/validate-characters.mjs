import assert from "node:assert/strict";
import fs from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const git = promisify(execFile);

const codes = {
  personality: ["innocent", "composed", "mad", "vivacious", "depressed", "resonance"],
  race: ["sprite", "witch", "elf", "werebeast", "elemental", "phantom", "dragon", "mystic"],
  role: ["tank", "dealer", "supporter"],
  position: ["front", "middle", "back", "all"],
  attackType: ["physical", "magic"],
};

const read = path => JSON.parse(fs.readFileSync(path, "utf8"));
const path = "data/characters.json";
if (fs.existsSync(".git")) {
  const { stdout } = await git("git", ["submodule", "status", "--", "data"]);
  // A leading space means the checkout already matches the index.
  if (!stdout.startsWith(" ")) {
    await git("git", ["submodule", "update", "--init", "--checkout", "--", "data"]);
  }
}
assert(fs.lstatSync(path).isFile(), "Expected a regular characters.json file");
const rows = read(path);
assert(Array.isArray(rows) && rows.length, "Expected a nonempty character array");
const ids = new Set();
for (const [i, row] of rows.entries()) {
  const { id, name, aliases, attributes } = row;
  assert(typeof id === "string" && id.trim(), `Invalid id at index ${i}`);
  assert(!ids.has(id), `Duplicate id: ${id}`);
  ids.add(id);
  assert(typeof name === "string" && name.trim(), `Invalid name: ${id}`);
  assert(Array.isArray(aliases) && aliases.every(a => typeof a === "string"), `Invalid aliases: ${id}`);
  assert(!Object.hasOwn(row, "image"), `Forbidden image: ${id}`);
  for (const [key, allowed] of Object.entries(codes)) {
    assert(allowed.includes(attributes?.[key]), `Invalid ${key}: ${id}`);
  }
}

const required = read("tmp/id-migration.json").map(([, id]) => id);
if (fs.existsSync("data/daily-answers.json")) {
  required.push(...Object.values(read("data/daily-answers.json")));
}
if (process.argv[2]) {
  required.push(...read(process.argv[2]).map(row => row.id));
}
for (const id of required) assert(ids.has(id), `Missing character: ${id}`);
console.log(`Validated ${ids.size} characters`);
