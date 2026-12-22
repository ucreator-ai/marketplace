import { readReceipt } from "../ucreator-upload/scripts/receipt.mjs";
import { createHash, randomUUID } from "node:crypto";
import { lstat, mkdir, readdir, rename, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { mediaHosts } from "../ucreator-local-editing/scripts/download-config.mjs";
import { imageFormat } from "./inspect-format.mjs";

const limit = 4 * 1024 * 1024;
const lifetime = 7 * 24 * 60 * 60 * 1000;
const formats = new Map([["JPEG", "jpg"], ["PNG", "png"], ["WebP", "webp"], ["GIF", "gif"]]);
const cacheDir = resolve(process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude"), "ucreator-previews");

function requirePreview(ok) {
  if (!ok) throw new Error("Preview unavailable. Keep the original link.");
}

async function cached(path, format) {
  const file = await lstat(path).catch(() => null);
  return file?.isFile() && file.size > 0 && file.size <= limit &&
    Date.now() - file.mtimeMs < lifetime && await imageFormat(path) === format;
}

// Only preview URLs returned by the selected environment. No original fallback, cookies or auth headers.
export async function preview({ previewUrl }, send = fetch, dir = cacheDir) {
  const url = URL.parse(previewUrl);
  requirePreview(url?.protocol === "https:" && mediaHosts.includes(url.host) &&
    !url.username && !url.password && !url.hash);
  await mkdir(dir, { recursive: true, mode: 0o700 });
  requirePreview((await lstat(dir)).isDirectory());
  for (const name of await readdir(dir)) {
    if (!/^[a-f0-9]{64}\.(jpg|png|webp|gif)$/.test(name)) continue;
    const file = join(dir, name);
    const info = await lstat(file).catch(() => null);
    if (info?.isFile() && Date.now() - info.mtimeMs >= lifetime) await rm(file, { force: true });
  }
  const key = createHash("sha256").update(url.href).digest("hex");
  for (const [format, ext] of formats) {
    const path = join(dir, key + "." + ext);
    if (await cached(path, format)) return path;
  }
  const response = await send(url, { redirect: "error", credentials: "omit", signal: AbortSignal.timeout(10000) });
  const temp = join(dir, randomUUID() + ".part");
  try {
    requirePreview(response.status === 200 && response.body);
    const size = response.headers.get("content-length");
    requirePreview(size === null || Number(size) <= limit);
    const chunks = [];
    let bytes = 0;
    for await (const chunk of response.body) {
      bytes += chunk.byteLength;
      requirePreview(bytes <= limit);
      chunks.push(chunk);
    }
    requirePreview(bytes > 12 && (size === null || bytes === Number(size)));
    await writeFile(temp, Buffer.concat(chunks), { flag: "wx", mode: 0o600 });
    const format = await imageFormat(temp);
    const mime = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
    requirePreview(formats.has(format) && mime === "image/" + format.toLowerCase());
    const path = join(dir, key + "." + formats.get(format));
    await rename(temp, path);
    return path;
  } finally {
    await response.body?.cancel().catch(() => {});
    await rm(temp, { force: true });
  }
}

if (import.meta.main) {
  try {
    console.log(JSON.stringify({ path: await preview(await readReceipt(16384)) }));
  } catch {
    console.error("Preview unavailable. Keep the original link.");
    process.exitCode = 1;
  }
}
