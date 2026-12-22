import { resolve } from "node:path";
import { check, cli, inspect, run } from "./media.mjs";

export async function doctor() {
  const [major, minor] = process.versions.node.split(".").map(Number);
  check(major > 24 || major === 24 && minor >= 2, "Use Node.js 24.2 or newer.");
  const ffmpeg = await run("ffmpeg", ["-version"]);
  const ffprobe = await run("ffprobe", ["-version"]);
  const encoders = await run("ffmpeg", ["-hide_banner", "-encoders"]);
  const filters = await run("ffmpeg", ["-hide_banner", "-filters"]);
  const has = (listing, name) => listing.split(/\r?\n/).some(row => row.trim().split(/\s+/)[1] === name);
  const missing = ["libx264", "aac", "png"].filter(name => !has(encoders, name));
  missing.push(...["scale", "pad", "concat", "atempo", "amix", "xfade", "acrossfade", "overlay", "subtitles"]
    .filter(name => !has(filters, name)));
  return { node: process.versions.node, ffmpeg: ffmpeg.split(/\r?\n/)[0], ffprobe: ffprobe.split(/\r?\n/)[0], missing };
}

if (import.meta.main) await cli(async () => {
  const [input, ...extra] = process.argv.slice(2);
  check(input && !extra.length, "Pass --check or one media file.");
  return input === "--check" ? doctor() : inspect(resolve(input));
});
