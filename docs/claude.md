# Install or update UCreator in Claude Code

For Claude Code in a local terminal. Respond in the user's language. Respect approvals and the user's current profile. Use the official GitHub HTTPS marketplace. Do not configure a separate MCP server, copy credentials, edit personal instructions, upload files, edit a canvas or spend credits during installation.

## 1. Check the client and source

Confirm Git, `claude --version` and plugin support. If unavailable, explain the prerequisite and use the [Claude Code installation guide](https://code.claude.com/docs/en/plugins/install). For a network error, point to the [official README](../README.md). Do not switch to a mirror or SSH.

```sh
claude plugin marketplace list
claude plugin list
```

Look for the **ucreator** marketplace on the official main branch and the user-scoped **ucreator@ucreator** plugin. Stop and explain if the source differs, an unrelated server conflicts or a managed policy prevents the requested action. Preserve other plugins, installations and scopes.

## 2. Choose one installation path

For a new installation, add the marketplace if missing, then install the plugin.

```sh
claude plugin marketplace add https://github.com/ucreator-ai/marketplace.git
claude plugin install ucreator@ucreator --scope user
```

On Claude Code v2.1.292 or later the following shell command can replace both commands for a first install. Do not run both paths.

```sh
claude plugin install ucreator --marketplace https://github.com/ucreator-ai/marketplace.git
```

For an existing user installation, refresh the official marketplace and update the plugin if needed.

```sh
claude plugin marketplace update ucreator
claude plugin update ucreator@ucreator --scope user
```

Run `claude plugin list` again. Report version and enabled status, comparing with the [published plugin](../plugins/claude/ucreator/.claude-plugin/plugin.json). If disabled, ask before enabling. Use `/reload-plugins` or a new session when required. A refreshed catalog alone does not establish a successful update.

## 3. Connect the bundled service

Check the installed [.mcp.json](../plugins/claude/ucreator/.mcp.json) against `https://creative-forge-core.ucreator.ai/mcp`. Stop on a mismatch. In `/mcp` select the creation server bundled with UCreator (`plugin:ucreator:creation`). Do not use a namesake or register another server.

Follow the installed [connection skill](../plugins/claude/ucreator/skills/ucreator-connection/SKILL.md) when available. If already connected, skip login. If asked to authenticate, guide the user to the server's Authenticate action in `/mcp`. Reuse a pending sign-in. Let the user check the service and permissions and authorize in their own browser. Stop if the client shown is unexpected or the user cancels. Never ask for codes, callbacks or tokens in chat. If a callback times out, stop that attempt and retry once from the same local profile with a reachable browser.

## 4. Verify access

Find the plugin tool ending in `list_creation_workspaces` and call it read-only. Check deferred tool discovery before treating it as missing. If necessary, ask the user to reload plugins or open a new session and send **Use UCreator to list my workspaces.** Report verification as pending until the check succeeds. Do not start a creation to test the connection.

Report the default workspace if available. Distinguish no usable workspace, authentication, permissions and network failures. Once verified, use the [setup skill](../plugins/claude/ucreator/skills/ucreator-setup/SKILL.md) once. A media preference applies only to this conversation, never grants spending authority and does not change any settings.
