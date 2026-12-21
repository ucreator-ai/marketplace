---
name: ucreator-local-editing
description: Edit existing UCreator or local footage and audio in Codex. Trim or join clips, extract frames, change speed, mix audio, add captions or a logo, and deliver a finished cut to the active Canvas or locally.
---

# Edit existing media

Use this flow for cuts from existing media, including "join these clips" during Canvas work. Keep the current generation mode. If the user specifically wants an editable cloud timeline or to export an existing timeline version, use the existing cloud timeline tools instead. Never silently generate missing footage, delegate to cloud Agent or switch to paid rendering.

Check picture and sound separately. Use the selected footage for requested trims, joins, mixed cuts, captions or soundtrack changes without extra confirmation. Keep original sound when requested. For a remake, permission to reuse audio alone never includes the reference visuals. Respect any limits on clips or time ranges.

For planning only, use authorized read-only lookups to identify exact originals, workspace and source IDs. Resolve missing or duplicate names. Distinguish verified metadata from proposed settings and mark unknown dimensions or duration. No downloads, edits, uploads or Canvas mutations for advice. State both delivery destinations when applicable. If the original or required tools cannot be verified, explain what remains unverified before proceeding.

1. Honor explicit delivery instructions. While working on an identified Canvas, default to local editing plus returning only the finished file as a new asset node on that original Canvas. Retain a local copy. For local-only requests or no active Canvas, use local delivery with no uploads, new Canvas, timeline or Canvas writes. Merely looking up a link does not activate Canvas mode. Ask only about material ambiguity, including conflicting destinations.
2. State the selected sources, order, target duration, framing and delivery in the user's language. For Canvas work pin the original workspace and Canvas UUIDs before editing. Use [setup](references/setup.md) to check local execution and tools, proactively offer installation if missing and resume after verification.
3. Keep a private per-edit folder outside the plugin cache. Preserve originals and use new output filenames. Keep source IDs, hashes and progress for recovery, never signed URLs, credentials or service receipts. When resuming a Canvas return check [delivery status](references/delivery.md) before repeating work.
4. Write and run your own local editing commands or temporary script tailored to the request and available tools. Follow [editing and verification](references/plan.md) to check the cut against the brief, correct errors and verify again before upload. No plugin editing project or preset is required. Respect cancellation throughout.
5. For Canvas return follow [delivery](references/delivery.md). Report the local file link, actual duration, dimensions and sound, plus verified Canvas link and new node name when applicable. Distinguish local completion, pending transfer and confirmed placement. Local editing does not submit a UCreator render. Report any separate generation or storage costs only when known.
6. Unless asked for links only, embed the verified final MP4 alongside its file link, e.g. `![Finished cut](C:/Projects/outputs/ucreator/cut.mp4)`. Use the actual absolute path with forward slashes in a persistent output folder. Reuse the local cut without downloading it again. Never embed the reference or a pre-edit version. Keep the file link if playback fails.

## Select originals

- Resolve names to workspace UUIDs with `list_creation_workspaces`. Use `read_canvas` and `read_canvas_node` to identify selected versions. For generated clips call `get_canvas_output` with the original workspaceId, canvasId, nodeId, resultId and outputId. Require ready content.
- For asset nodes or `search_creation_assets` results call `get_creation_asset` with workspaceId and assetId. If absent, explain that original lookup requires the updated media connection. Use a selected local copy when offered.
- For direct jobs use `get_media_generation` with the original receipt. For delivered Agent media use `get_creation` with the original identifiers. Select only the requested output, resolving its assetId if needed. Never use previews, substitute a newer version or skip a missing clip.
- For remote media pipe a minimal JSON object with `contentUrl` (the original URL), optional positive `sizeBytes` and known `sha256` as one compact JSON line via stdin to `node scripts/download.mjs <new-local-path>`. Prefer a private pipe. For a terminal wait for the private input prompt first. Keep signed URLs out of command arguments, files, user replies and logs. Use unique filenames. On expiry re-read that exact original once. Stop if access remains denied.
- For local files use the original directly. An explicit local-only request permits reading the selected cloud sources but never uploading the user's inputs or finished file.
