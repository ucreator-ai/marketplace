# Changelog

This changelog tracks the UCreator plugin distributed through this GitHub marketplace. For setup and update instructions, see the [README](README.md).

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
