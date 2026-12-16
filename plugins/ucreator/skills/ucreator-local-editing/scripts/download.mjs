import { randomUUID, createHash } from "node:crypto";
import { createWriteStream } from "node:fs";
import { rm, statfs } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pipeline } from "node:stream/promises";
import { uploadHosts } from "../../ucreator-upload/scripts/upload-config.mjs";
import { maxBytes, mediaHosts } from "./download-config.mjs";
import { check, cli, inspect, publish } from "./media.mjs";

const hosts = new Set([...mediaHosts, ...uploadHosts]);
export async function download(receipt, destination, send = fetch) {
  const url = URL.parse(receipt?.contentUrl ?? "");
  check(url && url.protocol === "https:" && hosts.has(url.host) && !url.username && !url.password && !url.hash,
    "Invalid original URL. Request the same media again in its workspace.");
  const output = resolve(destination);
  const temp = output + "." + randomUUID() + ".part";
  const { bavail, bsize } = await statfs(dirname(output));
  const limit = Math.min(bavail * bsize, maxBytes);
  const size = receipt.sizeBytes;
  check(size == null || Number.isSafeInteger(size) && size > 0 && size <= limit, "Invalid size or insufficient disk space.");
  const response = await send(url, { redirect: "error", signal: AbortSignal.timeout(60 * 60 * 1000) })
    .catch(() => { check(false, "Download failed. Check connectivity and refresh the original URL."); });
  try {
    check(![401, 403].includes(response.status), "Check permission and refresh the same original URL once.");
    check(response.status === 200 && response.body, "Original download failed. Retry the same source later.");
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
    const facts = await inspect(temp);
    await publish(temp, output);
    return { ...facts, sha256 };
  } finally {
    await response.body?.cancel().catch(() => {});
    await rm(temp, { force: true });
  }
}

if (import.meta.main) await cli(async () => {
  check(process.argv.length === 3, "Pass one new destination and supply the original receipt on stdin.");
  let raw = "";
  for await (const chunk of process.stdin.setEncoding("utf8")) {
    raw += chunk;
    check(raw.length <= 32768, "Pass only original URL and verification metadata.");
  }
  return download(JSON.parse(raw), process.argv[2]);
});
