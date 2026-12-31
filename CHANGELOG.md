# Changelog

This changelog tracks the UCreator plugin distributed through this GitHub marketplace. For setup and update instructions, see the [README](README.md).

## 0.8.7 — 2026-12-31

### Changed

- Codex and Claude Code check the workspace Skill catalog again when you change the product, deliverable or creative stage, even in the same chat or canvas.
- Desktop Skills can use the client's web tools for public research. When local execution needs attachments, the plugin fetches them without downloading a second copy of the Skill instructions.
- If a request includes both a creative task and a request to export a platform Skill, the assistant can still complete the creative task while keeping the Skill private.

### Fixed

- The upload workflow now waits for a successful transfer and a matching asset ID before confirming each file. If only confirmation times out, the assistant retries that step with the same ID. This also applies to local edits sent back to a canvas.

## 0.8.4 — 2026-12-30

### Added

- Pick a result by label, such as A2 or B1, and reuse it in a follow-up request. Labels stay stable when jobs finish out of order.
- Fetch desktop Skills on demand for direct creation and canvas work in compatible clients. Each transfer is tied to the local request and checks the workspace, Skill version and files.
- Compare a requested result with a separately saved local edit when an alternative is available. The requested version stays intact.

### Changed

- Codex and Claude Code now try to save final images and videos locally by default. Ask for links only to skip downloads. Saving originals works without ffprobe.
- Image comparisons use a grid where supported, with numbered links when inline previews are unavailable.

### Fixed

- The download helper checks the actual media format and rejects incomplete files and error pages. It keeps the original image bytes and uses the matching file extension.

## 0.7.12 — 2026-12-28

### Added

- Reuse a specific image or clip from a completed direct generation in the same workspace. For example, use a generated image as the first frame of a video without downloading and uploading it again.
- The [MCP setup guide](README.md#connect-other-clients-over-mcp) explains how to connect other compatible apps and verify access without spending credits.

### Changed

- In Claude Desktop, the plugin now uses the app’s built-in viewer for images and finished videos when available. You can still ask for links only.

### Fixed

- Media downloads now create missing output folders in both plugins. Existing files stay intact.

## 0.7.10 — 2026-12-23

### Added

- Save a default workspace for future chats in Codex and Claude Code, switch for a single request, or clear the saved choice.
- Estimate credits for multiple generations before uploading files or starting a job. Incomplete estimates show a subtotal and identify missing prices.

### Changed

- When credits run low, review the balance and estimated cost in another workspace before deciding whether to switch.
- Large canvas edits run in smaller batches. The plugin checks each save and skips edits already confirmed when resuming.

### Fixed

- Local edits retain the exact source version when you use an earlier canvas result.
- A custom title for a finished edit keeps the file extension and leaves the local file path unchanged.

## 0.7.2 — 2026-12-22

### Added

- UCreator now supports Claude Code alongside Codex. Install the plugin for each app from this marketplace and authorize each connection separately.
- The [Codex guide](docs/codex.md) and [Claude Code guide](docs/claude.md) cover installation, updates, sign-in, and a read-only workspace check.
- Check available credits before generating. If the selected workspace lacks credits, you can choose another workspace before starting a new job.

### Changed

- UCreator now loads creative and model selection guidance on demand. Update the plugin to use the new workflow.
- Use local editing to trim and combine clips. You can keep the finished file on your computer or return it to the original canvas.
- Claude Code keeps your media preference in the current conversation. Codex can save it across projects with your permission.

### Fixed

- When a submission is interrupted, the plugin checks the original job in its workspace before retrying.
- Local edits keep track of multiple source clips through retries and use the finished cut for playback when supported.

## 0.6.10 — 2026-12-21

Changes since 0.6.8.

### Added

- Codex can show finished videos in chat alongside the original file link when playback is supported. Ask for links only to skip playback.

### Changed

- For remakes, Codex checks the subject and action at key moments when it can inspect the footage. It flags visible mismatches and tells you what it could not verify.
- Editing instructions now distinguish clips used for visual guidance from footage approved for the final cut. You can restore the audio from a reference clip while keeping the generated visuals.

### Fixed

- Canvas generation now uses the latest quote for the selected node and keeps its submission details together. If submission status is unclear, Codex checks the original request before retrying.

## 0.6.8 — 2026-12-18

### Added

- Choose whether Codex should prefer UCreator for new media requests across projects. Setup asks before changing your personal instructions. You can remove the preference at any time.
- Compare estimated credits for compatible models before generating. A quote alone never starts a job.
- View image previews in chat when Codex supports them. The original download link stays available if the preview fails.

### Changed

- Model suggestions now account for the requested operation, available references, and budget. If you name a specific model, Codex checks that choice first.
- Codex reassesses relevant creative skills for each new request and keeps approved details through revisions.
- UCreator can distinguish similarly named assets using their creation dates, sizes, and file types. If the choice is still unclear, Codex asks which one to use.

### Fixed

- Improved recovery instructions when a browser cannot complete sign-in on Windows.
- Made uploads, original downloads, and previews more reliable when a terminal keeps the input stream open.
- Aligned credit estimates for supported Kling video and Mureka music requests with the generation settings.

## 0.6.2 — 2026-12-16

### Added

- Create a UCreator canvas from Codex and use it for the rest of the project.
- Edit local footage or original media from UCreator. Trim and join clips, mix audio, add captions, and check the finished cut.
- Keep a local copy and return the finished file to the active canvas as a new node. Ask for local delivery only to skip the upload.

### Changed

- Carry approved wording, settings, and references through revisions. Creative checks also apply when you skip specialist skills.
- Use connected audio as a reference on supported video models.
- Check the finished video's duration independently of its audio track.

### Fixed

- Identify which attachments failed in a batch and distinguish rejected uploads from temporary failures and transfers that need verification.
- Check the original delivery before retrying an interrupted canvas upload to avoid duplicate nodes.

## 0.5.1 — 2026-12-15

First release in this marketplace. The changes below are relative to UCreator for Codex 0.4.0.

### Added

- Generate images, videos, and audio directly in Codex using models available in your UCreator workspace.
- Check estimated credits before generation and see the actual charge once it settles.
- Apply compatible platform Skills at different stages of a project. You can request a personal or workspace Skill by name or ask to skip Skills entirely.

### Changed

- New chats start with direct generation. Once you select a canvas, follow-up requests use that canvas until you switch modes.
- Ask explicitly to delegate a brief to UCreator Agent. Its questions and results come back to the same Codex conversation.
- Use uploaded references in direct generation, on a canvas, or in a brief sent to UCreator Agent.

### Fixed

- Expired access tokens now give Codex a clear signal to refresh the connection. If you need to sign in again, the plugin guides you to a live authorization link when available or to the connection in Codex settings.
- Empty files, unsupported AVIF images, and invalid upload destinations now have distinct recovery instructions. Upload errors omit local file paths and signed URLs.
