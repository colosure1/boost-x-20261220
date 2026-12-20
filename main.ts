// Boost X entry for boost-x-daily-20261219-2000 (20 Dec edition).
// Hands in the list of X posts that answer make.fun's pool posts,
// after validating count, shape, uniqueness and single account.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const raw = readFileSync(new URL("./POSTS.json", import.meta.url), "utf8");
const parsed = JSON.parse(raw) as { posts?: unknown };
const posts = parsed.posts;

if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must name between one and four posts");
}

const seen = new Set<string>();
for (const url of posts) {
  if (typeof url !== "string" || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(url)) {
    throw new Error(`not an X post address: ${String(url)}`);
  }
  if (seen.has(url)) {
    throw new Error(`duplicate post: ${url}`);
  }
  seen.add(url);
}

const handles = new Set(posts.map((url: string) => url.split("/")[3]));
if (handles.size !== 1) {
  throw new Error("every post must come from one X account");
}

const ids = posts.map((url: string) => url.split("/")[5]);
if (new Set(ids).size !== ids.length) {
  throw new Error("every post must be a different X post");
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(new URL("./POSTS.json", import.meta.url), join(outputDir, "POSTS.json"));
console.log(`boost-x entry ready: ${posts.length} posts from @${[...handles][0]}`);
