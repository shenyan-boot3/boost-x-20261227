// Boost make.fun's newest posts on X — entry program.
// Validates POSTS.json (1-4 public X post addresses, one account)
// and copies it byte for byte to the output directory.
// The posts themselves are the entry; this program only hands them in.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(join(botDir, "POSTS.json"));
const data = JSON.parse(raw.toString("utf8"));
const posts: unknown = data?.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must name 1 to 4 posts");
}
const pattern = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
let handle: string | null = null;
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string") throw new Error("post address must be a string");
  const match = pattern.exec(post);
  if (!match) throw new Error(`not an X post address: ${post}`);
  if (handle === null) handle = match[2];
  if (match[2] !== handle) throw new Error("all posts must be by one X account");
  if (seen.has(match[3])) throw new Error("duplicate post");
  seen.add(match[3]);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);
console.log(`ok: ${posts.length} posts by @${handle}`);
