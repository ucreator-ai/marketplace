import { resolve } from "node:path";
import { check, cli, digest, inspect, localInput, run } from "./media.mjs";

function frameRate(value) {
  const [n, d = "1", ...rest] = String(value).split("/");
  const fps = Number(n) / Number(d);
  check(!rest.length && Number(n) > 0 && Number(d) > 0 && Number.isFinite(fps) && fps > 0,
    "Specify the intended frame rate, vfr or audio.");
  return fps;
}

export function validateOutput(facts, durationMs, rate, sound) {
  check(Number.isSafeInteger(durationMs) && durationMs > 0, "Specify the intended duration in milliseconds.");
  check(sound === "sound" || sound === "silent", "Specify sound or silent.");
  const { video, audio } = facts;
  check(Boolean(audio) === (sound === "sound"), "Unexpected audio track layout.");
  check(rate === "audio" ? !video && audio : video, "Unexpected video track layout.");
  let tolerance = 0;
  if (video) {
    check(video.frames > 0, "No decoded video frames.");
    const actual = frameRate(video.fps);
    if (rate === "vfr") {
      tolerance = Math.ceil(1000 / actual) + 1;
    } else {
      const fps = frameRate(rate);
      const expected = Math.round(durationMs * fps / 1000);
      check(video.frames === expected,
        "Expected " + expected + " video frames, decoded " + video.frames + ". Check cut points and transitions.");
      check(Math.abs(actual - fps) < 0.001, "Unexpected frame rate.");
      tolerance = Math.ceil(500 / fps) + 1;
    }
    check(video.durationMs > 0 && Math.abs(video.durationMs - durationMs) <= tolerance
      && Math.abs(video.startMs ?? 0) <= tolerance, "Unexpected video stream timing.");
  }
  // Allow for audio codec framing, independently of the video track.
  if (audio) {
    check(audio.durationMs > 0 && Math.abs(audio.durationMs - durationMs) <= 50
      && Math.abs(audio.startMs ?? 0) <= 50, "Unexpected audio stream timing.");
  }
  check(facts.durationMs > 0 && Math.abs(facts.durationMs - durationMs) <= Math.max(tolerance, audio ? 50 : 0),
    "Unexpected container duration.");
}

export async function verify(file, durationMs, rate, sound) {
  const input = resolve(file);
  const facts = await inspect(input, { countFrames: true });
  validateOutput(facts, durationMs, rate, sound);
  await run("ffmpeg", ["-v", "error", "-nostdin", "-xerror", ...localInput, "-i", input,
    "-map", "0:V:0?", "-map", "0:a:0?", "-f", "null", "-"]);
  return { ...facts, sha256: await digest(input) };
}

if (import.meta.main) await cli(async () => {
  check(process.argv.length === 6, "Pass file, expected milliseconds, fps|vfr|audio and sound|silent.");
  const [file, duration, rate, sound] = process.argv.slice(2);
  return verify(file, Number(duration), rate, sound);
});
