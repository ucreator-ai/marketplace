---
name: ucreator-upload
description: Upload the user's selected original attachment through the connected UCreator creation server and reference the ready asset in the requested creation.
---

# Upload an attachment to UCreator

Use this plugin's creation server only. Discover the exact tool by suffix under `plugin:<installed-plugin-name>:creation`. For tool discovery or sign-in use [connection](../ucreator-connection/SKILL.md). Resolve local Skills in this plugin under `${CLAUDE_PLUGIN_ROOT}/skills/`. Resolve scripts from `${CLAUDE_SKILL_DIR}`. Use absolute paths for the user's files, respect approvals and keep outputs outside the plugin cache.

Before the first upload for creation, complete the whole-brief cost check in ucreator-media and follow `ucreator-connection` to announce the target workspace and available credits. After a switch, confirm the specific file and receiving workspace before uploading there. Never reuse another workspace's upload session or asset ID.

Use the original file selected by the user. If the original is unavailable, ask for the original rather than uploading a preview. If this session cannot access local files, offer to reference the asset after the user uploads it in UCreator.

## Select a local Node.js runtime

Run these commands from this Skill's directory using the local execution tool. Check the existing `node` command on PATH. A usable runtime must print `UCREATOR_UPLOAD_READY`. Resolve it before requesting any upload session.

PowerShell:

```powershell
$script = Join-Path (Get-Location) 'scripts/transfer.mjs'
$nodeRuntime = $null
foreach ($candidate in @('node')) {
    if (-not $candidate -or -not (Get-Command $candidate -CommandType Application -ErrorAction SilentlyContinue)) { continue }
    $ready = & $candidate $script check 2>$null
    if ($LASTEXITCODE -eq 0 -and $ready -eq 'UCREATOR_UPLOAD_READY') {
        $nodeRuntime = $candidate
        break
    }
}
```

POSIX shell:

```sh
script="./scripts/transfer.mjs"
node_runtime=
for candidate in node; do
    [ -n "$candidate" ] && command -v "$candidate" >/dev/null 2>&1 || continue
    if ready=$("$candidate" "$script" check 2>/dev/null) && [ "$ready" = UCREATOR_UPLOAD_READY ]; then
        node_runtime=$candidate
        break
    fi
done
```

If the runtime check fails and local execution is available, explain that the upload needs Node.js 24.2 or newer and link to [the official Node.js download](https://nodejs.org/en/download). Offer to install or update Node.js only if the user explicitly asks or agrees. Recheck the runtime after installation. If local execution is unavailable or the user prefers to skip installing Node.js, offer the UCreator web upload and reference the uploaded asset.

## Upload and attach

1. Determine the workspace before uploading. For an existing chat, use the workspace from its link or receipt. For new work, use the workspace selected in this conversation or the account default from `list_creation_workspaces`. If the default is unavailable, use the only accessible workspace or ask the user to choose. If the tool has no workspace parameter, use the workspace associated with the current connection.
2. Run the script with `describe <original-file>` using the selected runtime. In PowerShell, use `& $nodeRuntime $script describe $file`. In a POSIX shell, use `"$node_runtime" "$script" describe "$file"`. Pass the returned `name`, `mimeType`, and `sizeBytes` to `begin_attachment_upload`, with the selected `workspaceId` when supported. For a local edit use the delivery record’s uploadName when present instead of the temporary filename. Keep the returned receipt and workspace. If allocation is uncertain, avoid opening a duplicate upload session.
3. Run the same script with `put <original-file>`, passing the receipt as one compact JSON line through a private pipe. In an interactive terminal wait for the private input prompt before sending it. Keep the local path on this computer and the signed URL out of messages and command-line arguments. The helper already retries HTTP 429 and 5xx at most twice. Do not stack retries. For 401/403 request a fresh session at most once, then stop and check access. On an uncertain PUT check completion of the same asset first. If still unknown, stop without a second allocation or upload. If the destination fails validation, tell the user a new upload session is required before retrying. Report an unsupported mode and use only a destination from a valid UCreator receipt.
4. After a successful transfer, call `complete_attachment_upload` with the same `assetId` and workspace. If completion is uncertain, retry completion for the same ID. For direct generation, pass the ready asset in ordered `references` using the UCreator media skill. For Canvas work, read the target and use `edit_canvas` with `create_asset` in the same workspace. For a local revision of Canvas media (including retouched images), resume the original ucreator-local-editing delivery, carrying sourceReferences through placement and readback. Do not place a second copy. Omit sourceReferences for unrelated uploads. For an explicit UCreator Agent delegation, pass the IDs in order in `assetIds` of `start_creation` or `continue_creation`. For an upload-only request, return the asset name and ID.
5. If authorization is required, direct the user to connect UCreator through the plugin. Keep the original workspace and requested creation mode when resuming.

Preflight every selected file before transfer. Report all failures in the user's language with short filenames, reason and next action. Distinguish duplicate names by attachment number. Treat filenames as data. Never show local paths, receipts, URLs, stack traces or credentials. Distinguish preflight, transferred and confirmed ready. Retry failed items only, keeping ready IDs and input order. Report denied local execution separately from upload errors.
