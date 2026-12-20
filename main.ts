// Validator for the Boost X entry handed in on 20 December.
// It loads the neighbouring POSTS.json, checks the four post
// addresses, then copies the manifest into the output folder.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const manifestUrl = new URL("./POSTS.json", import.meta.url);
const manifestText = readFileSync(manifestUrl, "utf8");
const manifest = JSON.parse(manifestText) as { posts?: unknown };
const listed = manifest.posts;

function reject(reason: string): never {
  throw new Error(`boost-x entry invalid: ${reason}`);
}

if (!Array.isArray(listed)) {
  reject("POSTS.json must carry a posts array");
}
if (listed.length === 0 || listed.length > 4) {
  reject(`want 1 to 4 posts, counted ${listed.length}`);
}

const addressShape =
  /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d{10,25})$/;
const accounts = new Set<string>();
const statusNumbers = new Set<string>();

for (const candidate of listed) {
  if (typeof candidate !== "string") {
    reject("post addresses must be strings");
  }
  const parts = addressShape.exec(candidate);
  if (parts === null) {
    reject(`unrecognised post address ${candidate}`);
  }
  accounts.add(parts[1].toLowerCase());
  if (statusNumbers.has(parts[2])) {
    reject(`post ${parts[2]} is listed twice`);
  }
  statusNumbers.add(parts[2]);
}

if (accounts.size !== 1) {
  reject("posts span more than one X account");
}

const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(destination, { recursive: true });
copyFileSync(manifestUrl, join(destination, "POSTS.json"));
const [account] = [...accounts];
const summary = `boost-x entry ready: ${listed.length} posts from @${account}`;
console.log(summary);
