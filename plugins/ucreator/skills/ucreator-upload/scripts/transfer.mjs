import { openAsBlob } from "node:fs";
import { stat } from "node:fs/promises";
import { basename, extname } from "node:path";

import { uploadHosts } from "./upload-config.mjs";

const destinations = new Set(uploadHosts);
const uuid = "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}";
const staging = new RegExp("^/assets/staging/" + uuid + "/(" + uuid + ")/" + uuid + "$", "i");
const types = {
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif",
  mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm", mp3: "audio/mpeg",
  wav: "audio/wav", m4a: "audio/mp4", ogg: "audio/ogg", flac: "audio/flac", aac: "audio/aac",
  md: "text/markdown", txt: "text/plain", csv: "text/csv", pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

// Only fixed, user-facing validation messages belong in this error type.
class AttachmentValidationError extends Error {}

export async function describe(file) {
  const facts = await stat(file);
  if (!facts.isFile()) throw new Error("Choose a non-empty file.");
  if (facts.size === 0) {
    throw new AttachmentValidationError("The selected file is empty. Choose another file.");
  }
  const ext = extname(file).slice(1).toLowerCase();
  if (ext === "avif") {
    throw new AttachmentValidationError("AVIF is not supported. Use a PNG or JPEG file.");
  }
  return { name: basename(file), sizeBytes: facts.size, mimeType: types[ext] ?? "application/octet-stream" };
}

export async function transfer(file, session, send = fetch) {
  if (session?.uploadMode !== "PRESIGNED_PUT") throw new Error("This plugin requires a signed UCreator upload session.");
  const url = URL.parse(session.uploadUrl);
  const match = url && staging.exec(url.pathname);
  if (!url || url.protocol !== "https:" || !destinations.has(url.host) || url.username || url.password ||
      url.hash || !url.searchParams.get("X-Tos-Signature") || !match || match[1] !== session.assetId) {
    throw new AttachmentValidationError("The upload destination could not be validated. Request a new upload session.");
  }
  const { mimeType, sizeBytes } = await describe(file);
  const original = await openAsBlob(file);
  if (original.size !== sizeBytes) throw new Error("The selected file changed.");
  const response = await send(url, {
    method: "PUT", redirect: "error", signal: AbortSignal.timeout(300_000),
    headers: { "Content-Type": mimeType, "Content-Length": String(sizeBytes) },
    body: original.stream(), duplex: "half",
  });
  await response.body?.cancel();
  if (!response.ok) throw new Error("File transfer returned HTTP " + response.status);
  return { transferred: true, assetId: session.assetId };
}

async function main() {
  try {
    const [mode, file, ...extra] = process.argv.slice(2);
    if (mode === "check" && !file && !extra.length) {
      const [major, minor] = process.versions.node.split(".").map(Number);
      if (major < 24 || (major === 24 && minor < 2)) {
        throw new Error("Node.js 24.2 or newer is required.");
      }
      console.log("UCREATOR_UPLOAD_READY");
      return;
    }
    if (!file || extra.length || !["describe", "put"].includes(mode)) throw new Error("Invalid transfer arguments.");
    let result;
    if (mode === "describe") result = await describe(file);
    else {
      let receipt = "";
      for await (const chunk of process.stdin.setEncoding("utf8")) {
        receipt += chunk;
        if (receipt.length > 16384) throw new Error("Invalid transfer receipt.");
      }
      result = await transfer(file, JSON.parse(receipt));
    }
    console.log(JSON.stringify(result));
  } catch (error) {
    const message = error instanceof AttachmentValidationError
      ? error.message
      : "UCreator attachment transfer did not complete. Check the selected file and the original upload session.";
    console.error(message);
    process.exitCode = 1;
  }
}

if (import.meta.main) await main();
