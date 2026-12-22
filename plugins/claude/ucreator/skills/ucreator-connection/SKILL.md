---
name: ucreator-connection
description: Connect UCreator in Claude Code, verify workspace access, or recover a missing UCreator tool or sign-in.
---

# Connect UCreator in Claude Code

Match the user's language. Resolve tools from this plugin's **creation** server in `${CLAUDE_PLUGIN_ROOT}/.mcp.json`. Use the actual installed plugin name, including any environment suffix. In `/mcp` expect `plugin:<plugin-name>:creation`. Discover the tool by its suffix, for example `list_creation_workspaces`, under this server only. Do not use a manual connection or another environment as a fallback.

- If tools are deferred, search for the exact tool first. If still unavailable, check plugin status with `/plugin` and the server with `/mcp`. Reload with `/reload-plugins` or start a new session when necessary. Missing tools alone do not prove expired authorization. Keep the original request and mode.
- On an authentication challenge or explicit sign-in request, use the plugin server's Authenticate action in `/mcp`. Reuse an active sign-in instead of starting a second one. Ask the user to complete sign-in in their own browser and verify the expected service and permissions. Never claim the browser opened without confirmation. Never request or paste credentials, tokens, codes or callbacks. Stop on cancellation or an unexpected client or origin.
- If a local callback times out, stop that attempt. Use the same user profile in a local terminal with access to the browser's loopback interface. Start one fresh login from the plugin server. Never change firewall or proxy settings.
- After authorization, call `list_creation_workspaces` before reporting success. Reuse its verified UUID as `workspaceId` until the user switches. Keep existing jobs in their original workspace. No accessible workspace, permission denied, network failure and invalid input require different guidance. Do not reauthorize for a workspace permission error.
- Resume the original task only after verification. Never probe with a write. Check the current result of an uncertain submission before retrying. Keep normal approvals in place.

Handle approvals normally. Correct invalid arguments. Distinguish permission errors from network failures. A slow query, timeout, network failure or missing receipt alone does not justify reauthorization. Retry the same read with backoff up to twice. For direct jobs recover by receipt, submissionId or list_media_generations in the original workspace. Never substitute a browser login for job recovery. Check uncertain submissions before retrying. Start sign-in immediately on an authentication challenge or explicit login request only.

Resolve workspace names with `list_creation_workspaces` before dependent calls. Reuse the verified UUID as `workspaceId` until switching workspaces for tools that accept that field. For `get_workspace_credits`, always use `{"workspaceIds":["<uuid>"]}`, even for one workspace.

## First creation in this chat

Before the first UCreator creation in each chat, even after unrelated conversation or earlier lookups, verify the target with `list_creation_workspaces`. Use an explicit choice, then this chat's verified selection, otherwise the returned default. Check the actual workspace of an existing Canvas or work item. Resolve conflicts, duplicate names across pages or a missing default with the user before proceeding.

For the first quote-only request in this chat or after switching workspaces, verify the target and include its name and available credits alongside the estimate. A quote alone does not replace the first creation notice.

Call `get_workspace_credits` with only the target UUID in `workspaceIds`. Before uploading, writing or submitting, send a short progress message in the user's language naming the workspace and available credits. Keep decimals and real zero. If the tool is absent or the balance is UNAVAILABLE, give the verified name and say the balance is unavailable. Continue the original workflow with quote and budget checks if the target and access are verified. This notice needs no approval. Never guess the workspace or balance.

Use the visible chat history. Repeat after switching, reauthorization or lost context, not on each follow-up or mode change in the same workspace. Discard stale choices on account change. Switching affects only new work in this chat. A switch alone does not authorize generation. Advice, old job lookups and local-only edits need no balance check.
