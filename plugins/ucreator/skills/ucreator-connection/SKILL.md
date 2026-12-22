---
name: ucreator-connection
description: Use for UCreator workspace, canvas, asset and creation requests, including tool discovery, sign-in and recovery.
---

# Connect UCreator in Codex

Resolve workspace names with `list_creation_workspaces` before dependent calls. Reuse the verified UUID as `workspaceId` until switching workspaces for tools that accept that field. For `get_workspace_credits`, always use `{"workspaceIds":["<uuid>"]}`, even for one workspace.

## First creation in this chat

Before the first UCreator creation in each chat, even after unrelated conversation or earlier lookups, verify the target with `list_creation_workspaces`. Use an explicit choice, then this chat's verified selection, otherwise the returned default. Check the actual workspace of an existing Canvas or work item. Resolve conflicts, duplicate names across pages or a missing default with the user before proceeding.

For the first quote-only request in this chat or after switching workspaces, verify the target and include its name and available credits alongside the estimate. A quote alone does not replace the first creation notice.

Call `get_workspace_credits` with only the target UUID in `workspaceIds`. Before uploading, writing or submitting, send a short progress message in the user's language naming the workspace and available credits. Keep decimals and real zero. If the tool is absent or the balance is UNAVAILABLE, give the verified name and say the balance is unavailable. Continue the original workflow with quote and budget checks if the target and access are verified. This notice needs no approval. Never guess the workspace or balance.

Use the visible chat history. Repeat after switching, reauthorization or lost context, not on each follow-up or mode change in the same workspace. Discard stale choices on account change. Switching affects only new work in this chat. A switch alone does not authorize generation. Advice, old job lookups and local-only edits need no balance check.

## Verify tool access

Check the current UCreator connection for the requested environment. Use Codex tool discovery when available to check the exact name. Never probe with a write. If still missing, report the tool as unavailable in this session, preserve the requested mode and suggest **Codex Settings → Plugins → MCP → creation**. Missing tools alone do not indicate denied access or expired authorization.

Handle approvals normally. Correct invalid arguments. Distinguish permission errors from network failures. A slow query, timeout, network failure or missing receipt alone does not justify reauthorization. Retry the same read with backoff up to twice. For direct jobs recover by receipt, submissionId or list_media_generations in the original workspace. Never substitute a browser login for job recovery. Check uncertain submissions before retrying. Start sign-in immediately on an authentication challenge or explicit login request only.

## Sign in

If a login is already in progress, use its live link when Codex supplies it. Keep one login attempt active at a time.

Prefer **Codex Settings → Plugins → MCP → creation → Authenticate** in the requested environment. Use the host's active sign-in link when available. If the browser did not open, point to that link before waiting for the callback. Do not claim a browser opened without confirmation. Never put callback URLs, codes, credentials or tokens in chat or logs.

If the browser times out on 127.0.0.1 or localhost, stop the previous attempt. A sandbox listener may be unreachable from the host browser. Do not restart a listener inside a sandbox. Guide the user to open a normal host terminal (Windows PowerShell on Windows) with the same Codex profile. Use `codex mcp get creation` privately to verify the intended UCreator endpoint. If the CLI is missing from PATH, use the installed Codex executable's verified full path. Run `codex mcp login creation` there and keep that terminal open.

If loopback still fails and the installed CLI supports it, start one fresh `codex mcp login creation --no-browser` in that terminal. Open its own link. Paste the current browser callback only into the matching CLI's hidden input. Never reuse another attempt's link. If cancelled, stop. Do not change proxy or firewall settings.

After the OAuth callback completes or the user returns from authorization, verify the connection in the current conversation with the read-only `list_creation_workspaces` tool. Report a successful connection only after the tool succeeds, then resume the original request. If a write may have been submitted earlier, check its outcome before retrying.
