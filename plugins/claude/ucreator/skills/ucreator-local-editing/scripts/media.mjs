import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { createReadStream } from "node:fs";
import { constants, copyFile, link, stat, unlink } from "node:fs/promises";
import { promisify } from "node:util";

export class EditError extends Error {}
export function check(condition, message) {
  if (!condition) throw new EditError(message);
}

export async function cli(command) {
  try {
    console.log(JSON.stringify(await command()));
  } catch (error) {
    const io = {
      ENOSPC: "Free disk space and resume the edit.",
      EEXIST: "Output already exists. Keep it and choose a new name.",
      EACCES: "Check file access and execution permissions.",
      ENOENT: "A selected file or directory is missing.",
    };
    console.error(error instanceof EditError ? error.message : io[error.code] ?? "Check the edit plan and selected files.");
    process.exitCode = 1;
  }
}

export async function digest(file) {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest("hex");
}

// Publish a completed file without replacing an existing file, even on a concurrent retry.
export async function publish(temp, target) {
  try {
    await link(temp, target);
  } catch (error) {
    if (!["EPERM", "ENOTSUP", "EXDEV", "ENOSYS"].includes(error.code)) throw error;
    await copyFile(temp, target, constants.COPYFILE_EXCL);
  }
  await unlink(temp);
}

export async function run(program, args, cwd) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  process.once("SIGINT", cancel);
  process.once("SIGTERM", cancel);
  try {
    const { stdout } = await promisify(execFile)(program, args, {
      cwd, signal: controller.signal, windowsHide: true, maxBuffer: 2 * 1024 * 1024,
    });
    return stdout;
  } catch (error) {
    if (controller.signal.aborted) throw new EditError("Editing cancelled. Do not upload.");
    if (error.code === "ENOENT") throw new EditError(program + " unavailable. Check PATH or offer installation.");
    if (error.stderr?.includes("No space left")) throw new EditError("Free disk space and resume the edit.");
    throw new EditError(program + " failed. Check input streams, codecs and required filters.");
  } finally {
    process.off("SIGINT", cancel);
    process.off("SIGTERM", cancel);
  }
}

// Exclude playlists and network protocols. A fetched media file cannot supply another input.
export const localInput = ["-protocol_whitelist", "file", "-format_whitelist",
  "mov,mp4,m4a,3gp,3g2,mj2,matroska,webm,avi,mp3,wav,ogg,flac,aac,png_pipe,jpeg_pipe,webp_pipe,image2"];

export async function inspect(file, { countFrames = false } = {}) {
  const facts = await stat(file);
  check(facts.isFile() && facts.size > 0, "Choose a non-empty regular file.");
  const { streams, format } = JSON.parse(await run("ffprobe", ["-v", "error", ...localInput,
    ...(countFrames ? ["-count_frames"] : []), "-show_streams", "-show_format",
    "-of", "json", "-i", file]));
  const video = streams.find(s => s.codec_type === "video" && !s.disposition?.attached_pic);
  const audio = streams.find(s => s.codec_type === "audio");
  check(video || audio, "No usable audio or video stream.");
  const ms = value => Number.isFinite(Number(value)) ? Math.round(Number(value) * 1000) : null;
  const timing = stream => ({ durationMs: ms(stream.duration), startMs: ms(stream.start_time) });
  const duration = Number(format.duration ?? video?.duration ?? audio?.duration);
  return { sizeBytes: facts.size, durationMs: duration > 0 ? Math.round(duration * 1000) : null,
    video: video && { ...timing(video), frames: Number(video.nb_read_frames) || null,
      codec: video.codec_name, width: video.width, height: video.height, fps: video.avg_frame_rate,
      rotation: Number(video.side_data_list?.find(s => s.rotation != null)?.rotation ?? video.tags?.rotate ?? 0) },
    audio: audio && { ...timing(audio), codec: audio.codec_name, rate: Number(audio.sample_rate), channels: audio.channels } };
}
