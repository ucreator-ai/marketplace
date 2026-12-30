---
name: ucreator-local-editing
description: Edit existing UCreator or local footage and audio in Claude Code. Trim or join clips, extract frames, change speed, mix audio, add captions or a logo, and deliver a finished cut to the active Canvas or locally.
---

# Edit existing media

Use this plugin's creation server only. Discover the exact tool by suffix under `plugin:<installed-plugin-name>:creation`. For tool discovery or sign-in use [connection](../ucreator-connection/SKILL.md). Resolve local Skills in this plugin under `${CLAUDE_PLUGIN_ROOT}/skills/`. Resolve scripts from `${CLAUDE_SKILL_DIR}`. Use absolute paths for the user's files, respect approvals and keep outputs outside the plugin cache.

Use this flow for cuts from existing media, including "join these clips" during Canvas work. Keep the current generation mode. For an editable draft, keep the work editable locally. If the user needs an existing cloud editing project, explain that the plugin can only edit the available media locally. Never silently generate missing footage, delegate to cloud Agent or switch to paid rendering.

Check picture and sound separately. Use the selected footage for requested trims, joins, mixed cuts, captions or soundtrack changes without extra confirmation. Keep original sound when requested. For a remake, permission to reuse audio alone never includes the reference visuals. Respect any limits on clips or time ranges.

For planning only, use authorized read-only lookups to identify exact originals, workspace and source IDs. Resolve missing or duplicate names. Distinguish verified metadata from proposed settings and mark unknown dimensions or duration. No downloads, edits, uploads or Canvas mutations for advice. State both delivery destinations when applicable. If the original or required tools cannot be verified, explain what remains unverified before proceeding.

Requested edits (including a join, soundtrack change or voice correction), technical fixes and verification do not require a comparison. By default deliver just the requested result, omitting inputs and intermediate attempts. Only try extra creative changes within scope, locally and without extra credits. Respect no-edit and original-only limits. Preserve the requested cut and verify the alternative separately. Follow "Optional local alternatives" in `ucreator-media` for both versions.

1. Honor explicit delivery instructions. While working on an identified Canvas, default to local editing plus returning only the finished file as a new asset node on that original Canvas. Retain a local copy. For local-only requests or no active Canvas, use local delivery without uploading, creating a Canvas or changing one. Merely looking up a link does not activate Canvas mode. Ask only about material ambiguity, including conflicting destinations.
   For Canvas delivery, return the requested cut as usual. Keep optional alternatives local unless the user requests their return or delegates the choice for Canvas return. Never add a node just for comparison.
2. State the selected sources, order, target duration, framing and delivery in the user's language. For Canvas work pin the original workspace and Canvas UUIDs before editing. Use [setup](references/setup.md) to check local execution and tools, proactively offer installation if missing and resume after verification.
3. Keep a private per-edit folder outside the plugin cache. Preserve originals and use new output filenames. Keep source IDs, hashes and progress for recovery, never signed URLs, credentials or service receipts. When resuming a Canvas return check [delivery status](references/delivery.md) before repeating work.
4. Write and run your own local editing commands or temporary script tailored to the request and available tools. Follow [editing and verification](references/plan.md) to check the cut against the brief, correct errors and verify again before upload. No plugin editing project or preset is required. Respect cancellation throughout.
5. For every verified export, including revisions in the same chat, use the **Final reply** format below. For Canvas return follow [delivery](references/delivery.md) first. Distinguish local completion, pending transfer and confirmed placement. Include the verified Canvas link and new node name when applicable. Local editing does not submit a UCreator render. Report separate generation or storage costs only when known.

## Select originals

For delivery without editing, follow `ucreator-media` and use `node scripts/download.mjs --delivery <file-stem>` for an image or MP4. This saves the original without probing streams. For editing, use the command below without `--delivery` and verify all inputs, including previously delivered files.

For numbered choices verify each label against the exact original and revision in this chat before editing. Ask if ambiguous. Keep the requested order. For multiple cuts label each Final reply block V1, V2 or by brief (A-V1, B-V1), preserving existing labels.

- Resolve names to workspace UUIDs with `list_creation_workspaces`. Use `read_canvas` and `read_canvas_node` to identify selected versions. For generated clips call `get_canvas_output` with the original workspaceId, canvasId, nodeId, resultId and outputId. Require ready content.
- For asset nodes or `search_creation_assets` results call `get_creation_asset` with workspaceId and assetId. If absent, explain that original lookup requires the updated media connection. Use a selected local copy when offered.
- For direct jobs use `get_media_generation` with the original receipt. For delivered Agent media use `get_creation` with the original identifiers. Select only the requested output, resolving its assetId if needed. Never use previews, substitute a newer version or skip a missing clip.
- For remote media pipe a minimal JSON object with `contentUrl` (the original URL), optional positive `sizeBytes` and known `sha256` as one compact JSON line via stdin to `node scripts/download.mjs <new-local-path>`. The downloader creates missing parent folders. Prefer a private pipe. For a terminal wait for the private input prompt first. Keep signed URLs out of command arguments, files, user replies and logs. Use unique filenames. On expiry re-read that exact original once. Stop if access remains denied.
- For local files use the original directly. An explicit local-only request permits reading the selected cloud sources but never uploading the user's inputs or finished file.

Before rendering, honor the user's title. Otherwise name the file in the user's language with the operation and actual subject, e.g. "Trimmed · Vertical Product Demo", "Merged · Coffee Ad", "Subtitled · Product Overview", "New Soundtrack · Shoe Ad" or "Edited · Product Demo V2". Derive the subject from the brief or verified source titles. Avoid stacked prefixes, use an operation alone only if the subject is unknown. Use a new safe filename with the real extension and never overwrite an existing file. For Canvas returns put the title without extension in delivery.displayName.

For local returns including retouched images, preserve actual source nodes in delivery.sourceReferences. Verify the returned asset and its sourceReferences on the original Canvas. Do not create execution edges.

## Final reply

For each finished MP4 in Claude Desktop, prefer SendUserFile (display=render) with the verified session-relative file before replying, unless links only were requested. Keep the separate file link. If a copy is needed and allowed, create outputs/ucreator/ if missing and copy the exact final cut there without overwriting. If native delivery is unavailable and inline Markdown is supported, include **both** the inline preview and a separate file link in the reply. "Local only" means no upload. Still show the local preview unless the user asks for links only. Write the following Markdown directly in the reply, outside a code block, with labels in the user's language.

```markdown
![Finished video](C:/Projects/outputs/final.mp4)

[Open the finished video](C:/Projects/outputs/final.mp4)
```

Before sending, check that both paths point to this turn's verified final file. Use its actual absolute path with forward slashes in a persistent folder. Never show a reference or earlier cut in its place. If playback is unavailable, keep the link. Do not download, upload or render again for a preview. For other formats provide the file link. Report actual duration, dimensions and sound as applicable.
