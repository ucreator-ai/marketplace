import { randomUUID } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { basename, dirname, extname, resolve } from "node:path";
import { maxBytes } from "./download-config.mjs";
import { stat } from "node:fs/promises";
import { check, cli, digest } from "./media.mjs";

function id(input) {
  check(typeof input === "string" && /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(input), "Expected a UUID.");
  return input;
}

function sources(refs = []) {
  check(Array.isArray(refs) && refs.length <= 50, "Check Canvas sources.");
  const values = refs.map(ref => {
    const nodeId = id(ref?.nodeId);
    if (ref.resultId == null && ref.outputId == null) return { nodeId };
    return { nodeId, resultId: id(ref.resultId), outputId: id(ref.outputId) };
  });
  return [...new Set(values.map(value => JSON.stringify(value)))].sort().map(value => JSON.parse(value));
}

function deliveryNames(output, title) {
  if (title == null) return {};
  check(typeof title === "string", "Provide a title for the finished edit.");
  const ext = extname(output);
  const trimmed = title.trim();
  const displayName = ext && trimmed.toLowerCase().endsWith(ext.toLowerCase())
    ? trimmed.slice(0, -ext.length).trim() : trimmed;
  check(displayName.length > 0 && displayName.length <= 160 && !/[\\/\p{Cc}\p{Cf}]/u.test(displayName),
    "Use a short title without paths or control characters.");
  const safe = displayName.replace(/[<>:"|?*]/g, "_").replace(/[. ]+$/, "");
  const uploadName = (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])([.]|$)/i.test(safe) ? "_" : "") + safe + ext;
  check(safe && Buffer.byteLength(uploadName) <= 255, "Use a shorter file-safe title.");
  return { displayName, uploadName };
}

// Persist the chosen title alongside operation identifiers and verified media facts. Never store the original upload receipt.
export async function delivery(project, action, data = {}) {
  const plan = JSON.parse(await readFile(project, "utf8"));
  const output = resolve(dirname(project), plan.output);
  const target = plan.delivery;
  check(target && target !== "local", "Local-only edit. Do not upload or change a Canvas.");
  const workspaceId = id(target.workspaceId);
  const canvasId = id(target.canvasId);
  const sourceReferences = sources(target.sourceReferences);
  const names = deliveryNames(output, target.displayName);
  const path = output + ".delivery.json";
  check((await stat(output)).size <= maxBytes, "Output exceeds the workspace upload limit. Keep the local copy.");
  const sha256 = await digest(output);
  const lock = path + ".lock";
  await writeFile(lock, "", { flag: "wx" });
  const temp = path + "." + randomUUID();
  try {
    let state;
    if (action === "begin") {
      check(sha256 === data.sha256, "Use the verified render fingerprint.");
      state = { workspaceId, canvasId, sha256, ...names, stage: "allocating" };
      if (sourceReferences.length) state.sourceReferences = sourceReferences;
      await writeFile(path, JSON.stringify(state), { mode: 0o600, flag: "wx" });
      return state;
    }
    state = JSON.parse(await readFile(path, "utf8"));
    check(state.workspaceId === workspaceId && state.canvasId === canvasId && state.sha256 === sha256,
      "The file or original target changed. Do not reuse this delivery.");
    check(JSON.stringify(state.sourceReferences ?? []) === JSON.stringify(sourceReferences),
      "The original Canvas sources changed. Check the delivery record.");
    check(state.displayName === names.displayName && state.uploadName === names.uploadName,
      "The delivery title changed. Resume with the original title.");
    if (action === "status") return state;
    if (action === "allocated" && state.stage === "allocating") {
      check(data.workspaceId === workspaceId, "Wrong upload workspace.");
      state.assetId = id(data.assetId);
      state.stage = "uploading";
    } else if (action === "ready" && state.stage === "uploading") {
      check(data.workspaceId === workspaceId && data.assetId === state.assetId, "Wrong completed asset.");
      state.stage = "ready";
    } else if (action === "replace" && state.stage === "uploading") {
      check(data.confirmedFailed === true && data.assetId === state.assetId && data.workspaceId === workspaceId,
        "Confirm the original upload failed before starting another.");
      state.stage = "allocating";
      delete state.assetId;
    } else if ((action === "place" && state.stage === "ready") || (action === "conflict" && state.stage === "placing")) {
      check(data.workspaceId === workspaceId && data.canvasId === canvasId && Number.isSafeInteger(data.revision)
        && data.revision >= 0 && Number.isFinite(data.x) && Number.isFinite(data.y), "Check Canvas identity, revision and position.");
      if (action === "conflict") check(data.confirmedAbsent === true && data.revision > state.edit.expectedRevision,
        "Read the changed Canvas and confirm the previous node is absent.");
      state.nodeId ??= randomUUID();
      state.edit = { workspaceId, canvasId, operationId: randomUUID(), expectedRevision: data.revision,
        operations: [{ op: "create_asset", id: state.nodeId, name: state.displayName ?? basename(output), assetId: state.assetId,
          ...(sourceReferences.length ? { sourceReferences } : {}), x: data.x, y: data.y }] };
      state.stage = "placing";
    } else if (action === "verify" && state.stage === "placing") {
      check(data.workspaceId === workspaceId && data.canvasId === canvasId
        && data.nodeId === state.nodeId && data.assetId === state.assetId, "The Canvas node does not match this delivery.");
      check(JSON.stringify(sources(data.sourceReferences)) === JSON.stringify(sourceReferences),
        "Read back the original Canvas sources before confirming delivery.");
      state.stage = "verified";
    } else {
      check(false, "Check delivery status before retrying this step.");
    }
    await writeFile(temp, JSON.stringify(state), { flag: "wx", mode: 0o600 });
    await rename(temp, path);
    return state;
  } finally {
    await rm(temp, { force: true });
    await rm(lock, { force: true });
  }
}

if (import.meta.main) await cli(async () => {
  const [project, action, json = "{}"] = process.argv.slice(2);
  return delivery(project, action, JSON.parse(json));
});
