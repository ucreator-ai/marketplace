import { execFileSync } from "node:child_process";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { lstat, mkdir, mkdtemp, open, readFile, readdir, rm, rmdir, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";

const limit = 100 * 1024 * 1024;
const lifetime = 120_000;
const prefix = "ucreator-request-";
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
function check(condition) {
  if (!condition) throw new Error("Invalid or incomplete desktop Skill transfer");
}

async function endpoint() {
  for (const name of ["mcp.json", ".mcp.json"]) {
    try {
      const config = JSON.parse(await readFile(new URL("../../../" + name, import.meta.url), "utf8"));
      const url = new URL(config.mcpServers.creation.url);
      check(url.protocol === "https:" && url.href === url.origin + "/mcp");
      return url.href + "/skill-files";
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
  throw new Error("Missing plugin configuration");
}

function safePath(path) {
  check(typeof path === "string" && path.length <= 512);
  for (const part of path.split("/")) {
    check(part && !/[. ]$|[\\:*?"<>|%\x00-\x1f]/.test(part));
    check(!/^(?:\.platform$|(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$))/i.test(part));
  }
  return path.normalize("NFC").toLowerCase();
}

// Keep the verifier outside the project and the downloaded Skill. Never accept a caller-supplied path.
function requestDirectory(parent, id) {
  check(uuid.test(id));
  return join(parent, prefix + id);
}

async function discard(directory) {
  await unlink(join(directory, "state.json")).catch(error => { if (error.code !== "ENOENT") throw error; });
  await rmdir(directory);
}

async function checkDirectory(directory) {
  const info = await lstat(directory);
  check(info.isDirectory() && (process.platform === "win32" ||
    (info.uid === process.getuid() && (info.mode & 0o077) === 0)));
  return info;
}

function restrictWindowsAccess(directory) {
  // Node mode bits do not restrict Windows ACLs. Only touch this newly created empty directory.
  const system = join(process.env.SystemRoot, "System32");
  const options = { windowsHide: true, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] };
  const user = execFileSync(join(system, "whoami.exe"), ["/user", "/fo", "csv", "/nh"], options);
  const sid = user.match(/"(S-1-[0-9-]+)"\s*$/)?.[1];
  check(sid);
  execFileSync(join(system, "icacls.exe"), [directory, "/inheritance:r", "/grant:r", "*" + sid + ":(OI)(CI)F"], options);
}

export async function init(workspaceId, skillId, version, parent = tmpdir()) {
  check(uuid.test(workspaceId) && uuid.test(skillId) && Number.isSafeInteger(version) && version > 0);
  const downloadUrl = await endpoint();
  // Reap abandoned handoffs on the next init, never walk or recursively remove shared temp contents.
  for (const name of await readdir(parent)) {
    if (!name.startsWith(prefix) || !uuid.test(name.slice(prefix.length))) continue;
    const dir = join(parent, name);
    try {
      if ((await checkDirectory(dir)).mtimeMs + lifetime < Date.now()) await discard(dir);
    } catch { /* Another request may already have claimed it. */ }
  }
  const requestId = randomUUID();
  const directory = requestDirectory(parent, requestId);
  await mkdir(directory, { mode: 0o700 });
  try {
    if (process.platform === "win32") restrictWindowsAccess(directory);
    await checkDirectory(directory);
    const verifier = randomBytes(32).toString("base64url");
    const state = { workspaceId, skillId, version, downloadUrl, verifier, expires: Date.now() + lifetime };
    await writeFile(join(directory, "state.json"), JSON.stringify(state), { flag: "wx", mode: 0o600 });
    return { requestId, downloadChallenge: createHash("sha256").update("v3." + verifier).digest("base64url") };
  } catch (error) {
    await discard(directory);
    throw error;
  }
}

export async function claim(id, transferId, request = fetch, parent = tmpdir()) {
  const directory = requestDirectory(parent, id);
  await checkDirectory(directory);
  const path = join(directory, "state.json");
  const info = await lstat(path);
  check(info.isFile() && info.size < 4096);
  const raw = await readFile(path, "utf8");
  // Only the command that removes the state may redeem it, even if two fetches race.
  await discard(directory);
  const { verifier, expires, ...receipt } = JSON.parse(raw);
  check(expires > Date.now() && /^[\w-]{43}$/.test(verifier) && /^[\w-]{43}$/.test(transferId));
  return prepare({ ...receipt, ticket: "v3." + transferId + "." + verifier }, request, parent);
}

// Never run or import downloaded code. Only a complete, verified directory is returned.
export async function prepare(receipt, request = fetch, parent = tmpdir()) {
  const url = await endpoint();
  const { workspaceId, skillId, version, ticket } = receipt;
  check(receipt.downloadUrl === url && uuid.test(workspaceId) && uuid.test(skillId));
  check(Number.isSafeInteger(version) && version > 0 && /^(?:v3\.[\w-]{43}\.)?[\w-]{43}$/.test(ticket));
  const attachmentsOnly = ticket.startsWith("v3.");
  const response = await request(url, {
    method: "POST", redirect: "error", credentials: "omit", signal: AbortSignal.timeout(300_000),
    headers: { "X-UCreator-Skill-Ticket": ticket },
  });
  check(response.ok && response.body);
  const directory = await mkdtemp(join(parent, "ucreator-skill-"));
  const paths = new Set();
  let file, remaining, digest, expected, total = 0, complete = false;
  const input = Readable.fromWeb(response.body);
  try {
    for await (const line of createInterface({ input, crlfDelay: Infinity })) {
      check(!complete && line.length <= 1050000);
      const data = JSON.parse(line);
      if (file) {
        check(typeof data === "string" && data.length > 0);
        const bytes = Buffer.from(data, "base64");
        check(bytes.toString("base64") === data && bytes.length <= remaining);
        await file.writeFile(bytes);
        digest.update(bytes);
        remaining -= bytes.length;
      } else if (data.complete === true) {
        check(data.workspaceId === workspaceId && data.skillId === skillId && data.version === version);
        check(paths.size > 0 && data.fileCount === paths.size);
        complete = true;
        continue;
      } else {
        const key = safePath(data.path);
        check(paths.size < 1000 && !paths.has(key));
        if (attachmentsOnly) check(key !== "skill.md");
        else if (!paths.size) check(data.path === "SKILL.md");
        paths.add(key);
        remaining = data.sizeBytes;
        check(Number.isSafeInteger(remaining) && remaining >= 0 && (total += remaining) <= limit);
        if (!attachmentsOnly && paths.size === 1) check(remaining > 0 && remaining <= 512 * 1024);
        digest = createHash("sha256");
        expected = data.sha256;
        const location = join(directory, data.path);
        await mkdir(dirname(location), { recursive: true, mode: 0o700 });
        file = await open(location, "wx", 0o600);
      }
      if (remaining === 0) {
        await file.close();
        file = undefined;
        check(digest.digest("hex") === expected);
      }
    }
    check(complete);
    return { directory, workspaceId, skillId, version, fileCount: paths.size };
  } catch (error) {
    await file?.close();
    await rm(directory, { recursive: true, force: true });
    throw error;
  } finally {
    input.destroy();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [action, ...args] = process.argv.slice(2);
    if (action === "init" && args.length === 3) {
      console.log(JSON.stringify(await init(args[0], args[1], Number(args[2]))));
    } else if (action === "fetch" && args.length === 2) {
      console.log(JSON.stringify(await claim(...args)));
    } else if (action === "cancel" && args.length === 1) {
      const directory = requestDirectory(tmpdir(), args[0]);
      await checkDirectory(directory);
      await discard(directory);
    } else {
      check(!process.stdin.isTTY && process.argv.length === 2);
      let text = "";
      for await (const part of process.stdin.setEncoding("utf8")) {
        text += part;
        check(text.length <= 4096);
      }
      const receipt = JSON.parse(text);
      check(/^[\w-]{43}$/.test(receipt.ticket));
      console.log(JSON.stringify(await prepare(receipt)));
    }
  } catch {
    console.error("Could not prepare this Skill. Check access, version and server support for v3 attachment transfers before retrying.");
    process.exitCode = 1;
  }
}
