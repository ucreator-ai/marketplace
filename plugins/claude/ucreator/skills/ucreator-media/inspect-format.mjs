import { open } from "node:fs/promises";
import { pathToFileURL } from "node:url";

// Check only a local file the user has already chosen to download.
export async function imageFormat(path) {
  const file = await open(path, "r");
  try {
    if (!(await file.stat()).isFile()) return "unknown";
    const bytes = Buffer.alloc(12);
    const { bytesRead } = await file.read(bytes, 0, bytes.length, 0);
    const header = bytes.subarray(0, bytesRead).toString("hex");
    if (header.startsWith("ffd8ff")) return "JPEG";
    if (header.startsWith("89504e470d0a1a0a")) return "PNG";
    if (/^47494638(37|39)61/.test(header)) return "GIF";
    if (/^52494646.{8}57454250/.test(header)) return "WebP";
    return "unknown";
  } finally {
    await file.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(process.argv.length === 3 ? await imageFormat(process.argv[2]) : "unknown");
  } catch {
    console.log("unknown");
    process.exitCode = 1;
  }
}
