import { openAsBlob } from "node:fs";
import { stat } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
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
  if (!facts.isFile()) throw new AttachmentValidationError("Select a regular file.");
  if (facts.size === 0) {
    throw new AttachmentValidationError("The selected file is empty. Choose another file.");
  }
  const ext = extname(file).slice(1).toLowerCase();
  if (ext === "avif") {
    throw new AttachmentValidationError("AVIF is not supported. Use a PNG or JPEG file.");
  }
  return { name: basename(file), sizeBytes: facts.size, mimeType: types[ext] ?? "application/octet-stream" };
}

export async function transfer(file, session, send = fetch, wait = delay) {
  if (session?.uploadMode !== "PRESIGNED_PUT") throw new AttachmentValidationError("Expected a signed PUT session. Request a new upload session.");
  const url = URL.parse(session.uploadUrl);
  const match = url && staging.exec(url.pathname);
  if (!url || url.protocol !== "https:" || !destinations.has(url.host) || url.username || url.password ||
      url.hash || !url.searchParams.get("X-Tos-Signature") || !match || match[1] !== session.assetId) {
    throw new AttachmentValidationError("The upload destination could not be validated. Request a new upload session.");
  }
  const { mimeType, sizeBytes } = await describe(file);
  const original = await openAsBlob(file);
  const changed = () => new AttachmentValidationError("File changed. Check it again before uploading.");
  if (original.size !== sizeBytes) throw changed();
  const before = await stat(file);
  const expires = Date.parse(session.expiresAt);
  for (let attempt = 0; ; attempt++) {
    if (expires <= Date.now()) {
      throw new AttachmentValidationError("Upload session expired. Check the asset before requesting a new session.");
    }
    const now = await stat(file);
    if (now.size !== sizeBytes || now.mtimeMs !== before.mtimeMs || now.ino !== before.ino) throw changed();
    let response;
    try {
      response = await send(url, {
        method: "PUT", redirect: "error", signal: AbortSignal.timeout(300_000),
        headers: { "Content-Type": mimeType, "Content-Length": String(sizeBytes) },
        body: original.stream(), duplex: "half",
      });
    } catch {
      throw new AttachmentValidationError("Transfer unconfirmed. Check the same asset before retrying.");
    }
    await response.body?.cancel().catch(() => {});
    if (response.ok) return { transferred: true, assetId: session.assetId };
    const { status } = response;
    if (status === 401 || status === 403) {
      throw new AttachmentValidationError("HTTP " + status + ": request a new upload session once. If denied again, check access.");
    }
    if (status !== 429 && !(status >= 500 && status <= 599)) {
      throw new AttachmentValidationError("HTTP " + status + ": transfer failed. Check the upload session.");
    }
    const retry = response.headers.get("retry-after");
    const ms = retry == null ? 0 : /^\d+$/.test(retry) ? Number(retry) * 1000 : Date.parse(retry) - Date.now();
    const pause = Math.max(1000 * 2 ** attempt, ms || 0);
    if (attempt >= 2 || pause > 30000) {
      throw new AttachmentValidationError("HTTP " + status + ": temporarily unavailable. Check the asset and retry later.");
    }
    if (expires <= Date.now() + pause) {
      throw new AttachmentValidationError("Upload session expiring. Check the asset before requesting a new session.");
    }
    await wait(pause);
  }
}

async function main() {
  const [mode, file, ...extra] = process.argv.slice(2);
  try {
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
    const name = file?.split(/[\\/]/).pop()?.replace(/[\p{Cc}\p{Cf}]/gu, "_").slice(0, 180);
    const safeName = name && !/[?&#=]/.test(name) && !file.includes("://") ? name : "Attachment";
    console.error(safeName + ": " + message);
    process.exitCode = 1;
  }
}

if (import.meta.main) await main();
