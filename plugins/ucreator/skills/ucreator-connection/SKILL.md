---
name: ucreator-connection
description: Use for UCreator workspace, canvas, asset, and creation requests in Codex, including first-time connection and recovery when UCreator requires sign-in.
---

# Connect UCreator in Codex

Use the installed UCreator tools when available. If Codex reports that UCreator needs authentication, start the connection flow during the current request. If a login is already in progress, use its live link when Codex supplies it. Keep one login attempt active at a time.

If Codex supplies a live authorization URL for this connection, use it. Otherwise, when the local shell can run the Codex CLI with this same profile, use `codex mcp get creation --json` to verify that `creation` is the installed UCreator connection for the requested environment. Run `codex mcp login creation` in a shell session that can return output while the command is still running and wait for the authorization URL printed by Codex. Use the normal browser mode and keep the callback listener running. A shell without access to the current Codex profile or without live output cannot provide this flow.

As soon as the URL is available, post a clickable Markdown link labeled **Open UCreator sign-in and authorization**, translated to the user's language, in a user-visible chat update before waiting for the callback. Use the exact HTTPS authorization URL from the active login, on the API origin of the installed UCreator connection and at `/mcp/oauth/authorize`. The same link opens sign-in first for signed-out users and the authorization page for signed-in users. Share it only in the current private conversation. Keep the browser callback, authorization code, tokens, and credentials out of chat. If the attempt ends before authorization, start a new attempt when needed and use its new link.

If the live URL is unavailable, the CLI cannot run in the current session, or the conversation is shared, guide the user to **Codex Settings → Plugins → MCP → creation → Authenticate** in their language. Use the installed connection for the requested environment. When the tools are missing and the reason is unclear, say the connection is unavailable and direct the user to check it there. Report known network and workspace permission errors as such.

After the OAuth callback completes or the user returns from authorization, verify the connection in the current conversation with the read-only `list_creation_workspaces` tool. Report a successful connection only after the tool succeeds, then resume the original request. If a write may have been submitted earlier, check its outcome before retrying.
