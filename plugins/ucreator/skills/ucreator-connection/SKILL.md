---
name: ucreator-connection
description: Use for UCreator workspace, canvas, asset and creation requests, including tool discovery, sign-in and recovery.
---

# Connect UCreator in Codex

Resolve workspace names with `list_creation_workspaces` before dependent calls. Reuse the verified UUID as `workspaceId` until switching workspaces for tools that accept that field. For `get_workspace_credits`, always use `{"workspaceIds":["<uuid>"]}`, even for one workspace.

## Workspace setup and switches

After sign-in during setup, list accessible workspaces and check balances in batches of up to five. Show the verified default and balance. With multiple choices and no saved preferredWorkspaceId, offer a short list with balances and ask which to save for future chats, or skip. Show a single usable space without forcing a choice. If setup never ran, combine this offer with the first creation notice or shortfall question, never delay adequately funded work for optional setup. Don't prompt again in this chat after a skip.

For a shortfall switch, recheck destination access, credits, model availability and applicable prices before saving. If the destination cannot cover the work, stop and ask again. When offering a funded alternative, distinguish saving it as the default for future chats across plugin clients from switching only this time and keeping the current default. Also offer to stay for free planning. If the scope of a shortfall switch is unclear, clarify before saving. For a confirmed lasting switch or default choice, save the verified UUID with set_creation_workspace_preference for future chats across plugin clients. Only clear on explicit request with clear=true alone. Check the receipt before claiming success. If unavailable or unsuccessful report the limitation, verify before retrying. Never save temporary / one-off targets, suggestions, existing Canvas visits or an implicit default. A switch never moves prior work, transfers files or grants spending permission. No preference writes just for installation or sign-in.

## First creation in this chat

Before the first UCreator creation in each chat, even after unrelated conversation or earlier lookups, verify the target with `list_creation_workspaces`. Keep existing jobs and Canvases in their original workspace. For new work prefer the user's explicit choice, then this chat's verified selection, then defaultWorkspaceId (saved preference or fallback). If preferenceUnavailable is true explain the lost access and confirm another space before using it. Resolve conflicts, duplicate names across pages or a missing default with the user before proceeding.

For the first quote-only request in this chat or after switching workspaces, verify the target and include its name and available credits alongside the estimate. A quote alone does not replace the first creation notice.

Call `get_workspace_credits` with only the target UUID in `workspaceIds`. Before uploading, writing or submitting, send a short progress message in the user's language naming the workspace and available credits. Keep decimals and real zero. If the tool is absent or the balance is UNAVAILABLE, give the verified name and say the balance is unavailable. Continue the original workflow with quote and budget checks if the target and access are verified. This notice needs no approval. Never guess the workspace or balance.

Use the visible chat history. Repeat after switching, reauthorization or lost context, not on each follow-up or mode change in the same workspace. Discard stale choices on account change. Keep earlier receipts pinned to their original space. A switch alone does not authorize generation. General non-creative advice, old job lookups and local-only edits need no balance check.

At the first creative request, check and announce the balance before Skill discovery, research or drafting. A request to skip specialist Skills skips only those Skills. If zero or negative, pause and ask whether to switch to an eligible workspace or stay for free planning, even for an explicitly text-only storyboard. Follow the alternatives rule in ucreator-media. Ask even without alternatives. Wait for the user's answer. End the turn without a draft. In the final reply, including a question that ends the turn, state the facts and choices directly in the user's language. Do not justify them with internal Skill, plugin or workflow rules. An initial text-only instruction is not that answer. After an explicit stay, continue free work without nagging. Recheck on paid scope, workspace or account change. With a positive balance assess the entire remaining brief in ucreator-media before drafting, even without a user cap. If short, check alternatives and ask first. An unavailable balance is not a confirmed shortfall.

## Verify tool access

Check the current UCreator connection for the requested environment. Use Codex tool discovery when available to check the exact name. Never probe with a write. If still missing, report the tool as unavailable in this session, preserve the requested mode and suggest **Codex Settings → Plugins → MCP → creation**. Missing tools alone do not indicate denied access or expired authorization.

Handle approvals normally. Correct invalid arguments. Distinguish permission errors from network failures. A slow query, timeout, network failure or missing receipt alone does not justify reauthorization. Retry the same read with backoff up to twice. For direct jobs recover by receipt, submissionId or list_media_generations in the original workspace. Never substitute a browser login for job recovery. Check uncertain submissions before retrying. Start sign-in immediately on an authentication challenge or explicit login request only.

## Sign in

If a login is already in progress, use its live link when Codex supplies it. Keep one login attempt active at a time.

Prefer **Codex Settings → Plugins → MCP → creation → Authenticate** in the requested environment. Use the host's active sign-in link when available. If the browser did not open, point to that link before waiting for the callback. Do not claim a browser opened without confirmation. Never put callback URLs, codes, credentials or tokens in chat or logs.

If the browser times out on 127.0.0.1 or localhost, stop the previous attempt. A sandbox listener may be unreachable from the host browser. Do not restart a listener inside a sandbox. Guide the user to open a normal host terminal (Windows PowerShell on Windows) with the same Codex profile. Use `codex mcp get creation` privately to verify the intended UCreator endpoint. If the CLI is missing from PATH, use the installed Codex executable's verified full path. Run `codex mcp login creation` there and keep that terminal open.

If loopback still fails and the installed CLI supports it, start one fresh `codex mcp login creation --no-browser` in that terminal. Open its own link. Paste the current browser callback only into the matching CLI's hidden input. Never reuse another attempt's link. If cancelled, stop. Do not change proxy or firewall settings.

After the OAuth callback completes or the user returns from authorization, verify the connection in the current conversation with the read-only `list_creation_workspaces` tool. Report a successful connection only after the tool succeeds, then resume the original request. If a write may have been submitted earlier, check its outcome before retrying.
