import { readReceipt } from "../../ucreator-upload/scripts/receipt.mjs";
import { randomUUID, createHash } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, open, rm, statfs } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pipeline } from "node:stream/promises";
import { uploadHosts } from "../../ucreator-upload/scripts/upload-config.mjs";
import { maxBytes, mediaHosts } from "./download-config.mjs";
import { check, cli, inspect, publish } from "./media.mjs";
import { imageFormat } from "../../ucreator-media/inspect-format.mjs";

const hosts = new Set([...mediaHosts, ...uploadHosts]);
const imageExtensions = new Map([["JPEG", "jpg"], ["PNG", "png"], ["GIF", "gif"], ["WebP", "webp"]]);

// Check the container without decoding streams or loading the movie into memory.
// Editing still requires inspect() and the normal export verification.
async function isMp4(path, bytes) {
  const file = await open(path, "r");
  try {
    const header = Buffer.alloc(16);
    let movie = false, data = false;
    for (let offset = 0, boxes = 0; offset < bytes && boxes < 1024; boxes++) {
      const { bytesRead } = await file.read(header, 0, header.length, offset);
      if (bytesRead < 8) return false;
      const type = header.toString("latin1", 4, 8);
      let size = header.readUInt32BE(0);
      const extended = size === 1;
      if (extended && bytesRead < 16) return false;
      if (extended) size = Number(header.readBigUInt64BE(8));
      else if (size === 0) size = bytes - offset;
      const payload = size - (extended ? 16 : 8);
      if (payload < 0 || size > bytes - offset) return false;
      if (!offset && (type !== "ftyp" || extended || payload < 8 ||
        !/^(isom|iso[2-9]|mp4[12]|avc1|M4V |dash|MSNV)$/.test(header.toString("latin1", 8, 12)))) return false;
      if (type === "moov" && payload >= 8) movie = true;
      if (type === "mdat" && payload > 0) data = true;
      offset += size;
      if (offset === bytes) return movie && data;
    }
    return false;
  } finally {
    await file.close();
  }
}

export async function download(receipt, destination, send = fetch, { delivery = false } = {}) {
  const url = URL.parse(receipt?.contentUrl ?? "");
  check(url && url.protocol === "https:" && hosts.has(url.host) && !url.username && !url.password && !url.hash,
    "Invalid original URL. Request the same media again in its workspace.");
  const output = resolve(destination);
  if (delivery) check(["image", "video"].includes(receipt.mediaType), "Expect an image or video original.");
  const temp = output + "." + randomUUID() + ".part";
  const folder = dirname(output);
  await mkdir(folder, { recursive: true, mode: 0o700 });
  const { bavail, bsize } = await statfs(folder);
  const limit = Math.min(bavail * bsize, maxBytes);
  const size = receipt.sizeBytes;
  check(size == null || Number.isSafeInteger(size) && size > 0 && size <= limit, "Invalid size or insufficient disk space.");
  const response = await send(url, { redirect: "error", signal: AbortSignal.timeout(60 * 60 * 1000) })
    .catch(() => { check(false, "Download failed. Check connectivity and refresh the original URL."); });
  try {
    check(![401, 403].includes(response.status), "Check permission and refresh the same original URL once.");
    if (delivery) check(response.status !== 404, "Original not found. Refresh the same output once. Do not share the broken link.");
    check(response.status === 200 && response.body, "Original download failed. Retry the same source later.");
    if (delivery) check(!/^(text\/|application\/(?:json|xml))/i.test(response.headers.get("content-type") ?? ""),
      "Expected media, but received a document. Refresh the original.");
    const length = response.headers.get("content-length");
    check(length == null || Number(length) <= limit && (size == null || Number(length) === size),
      "Unexpected download size. Check the original.");
    const hash = createHash("sha256");
    let bytes = 0;
    await pipeline(response.body, async function* (source) {
      for await (const chunk of source) {
        bytes += chunk.length;
        check(bytes <= (size ?? limit), "Download exceeds the permitted size.");
        hash.update(chunk);
        yield chunk;
      }
    }, createWriteStream(temp, { flags: "wx", mode: 0o600 }));
    const sha256 = hash.digest("hex");
    check(bytes > 0 && (size == null || bytes === size) && (length == null || bytes === Number(length))
      && (receipt.sha256 == null || receipt.sha256 === sha256), "Incomplete or mismatched original. Refresh the source.");
    if (delivery) {
      const format = receipt.mediaType === "image" ? await imageFormat(temp) : "MP4";
      const ext = format === "MP4" ? "mp4" : imageExtensions.get(format);
      check(ext && bytes > 12 && (format !== "MP4" || await isMp4(temp, bytes)),
        "Unsupported or invalid original. Check the selected output.");
      const path = output + "." + ext;
      await publish(temp, path);
      return { path, format, sizeBytes: bytes, sha256 };
    }
    const facts = await inspect(temp);
    await publish(temp, output);
    return { ...facts, sha256 };
  } finally {
    await response.body?.cancel().catch(() => {});
    await rm(temp, { force: true });
  }
}

if (import.meta.main) await cli(async () => {
  const delivery = process.argv[2] === "--delivery";
  check(process.argv.length === (delivery ? 4 : 3) && process.argv.at(-1)?.trim(),
    "Pass one editing destination or --delivery and a new file stem. Supply the receipt on stdin.");
  return download(await readReceipt(32768), process.argv.at(-1), fetch, { delivery });
});
