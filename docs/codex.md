# Install or update UCreator in Codex

For the agent helping with installation. Use the user's language. Follow these steps in the current user's Codex profile. Keep the normal approvals. The user signs in and approves access in their own browser. Do not upload files, edit a canvas, start a job, spend credits, change permissions or overwrite unrelated configuration during setup.

## 1. Identify the official source

Check Git and the installed Codex CLI. Use the same profile as the current app. If the CLI is not on PATH, locate the installed executable or guide the user to the plugin marketplace UI. Never install a second copy of Codex to resolve a PATH issue.

```sh
codex plugin marketplace list --json
```

Check the **ucreator** marketplace and any existing UCreator plugin or manual creation server. Only use the official HTTPS repository on main. If the name is already bound to a different source or branch, or an unrelated server conflicts, stop and explain. Never remove the other connection automatically. If GitHub is inaccessible, explain the network issue and link to the [official README](../README.md). Do not switch to an unofficial mirror.

## 2. Install or update

If the marketplace is missing, add it once.

```sh
codex plugin marketplace add https://github.com/ucreator-ai/marketplace.git --ref main
```

If this official marketplace is already present, refresh it instead.

```sh
codex plugin marketplace upgrade ucreator
```

Check the installed plugin. For a missing or older copy, install from the refreshed marketplace and check again.

```sh
codex plugin add ucreator@ucreator
codex plugin list -m ucreator --json
```

Report the installed version and enabled status. Compare with the [published manifest](../plugins/ucreator/plugin.json). If the client still shows an older build, use its supported update action and check again. Respect an intentionally disabled plugin. Never claim that refreshing a marketplace alone updated a loaded session.

## 3. Connect once

Verify the installed [creation server](../plugins/ucreator/mcp.json) points to `https://creative-forge-core.ucreator.ai/mcp` before sign-in. Stop on a mismatch. Follow the installed [connection skill](../plugins/ucreator/skills/ucreator-connection/SKILL.md) when available. Try to discover `list_creation_workspaces` first. A missing tool may mean the current chat has not loaded the plugin.

If already connected, skip sign-in. Reuse any pending authorization. When authentication is required, use **Codex Settings → Plugins → MCP → creation → Authenticate**. If Codex supplies a live sign-in link, share it only in this private conversation. Never invent links, assume a browser opened, ask for a token or put a callback URL in chat. Stop if the user cancels.

If localhost times out, end the previous attempt. In a normal terminal on the same computer and profile, privately check `codex mcp get creation` against the expected URL. If confirmed, run `codex mcp login creation` and keep it open. If that fails, follow the installed connection skill's supported manual callback procedure only in the matching CLI prompt. Do not alter proxy or firewall settings.

## 4. Verify and hand over

After approval, try the read-only `list_creation_workspaces` tool in this conversation. If the tools have not loaded, ask the user to open a new chat and send **Use UCreator to list my workspaces.** Explain that verification is pending. Never report a working connection until the tool succeeds.

Tell the user which workspace is the default and whether they can start creating. If there is no usable workspace, explain how to obtain access. Distinguish a workspace denial from a network or sign-in failure.

After verification, follow the installed [setup skill](../plugins/ucreator/skills/ucreator-setup/SKILL.md) once if onboarding has not already run. Keep it optional. Never change personal instructions without explicit consent, and never treat a preference as permission to spend credits.
