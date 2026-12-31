# Install UCreator in Grok Bot

```text
/goal Read https://github.com/ucreator-ai/marketplace/blob/main/docs/grok-bot.md and install UCreator for me.
```

If `/goal` is unavailable, send the same request without it. Use Grok Bot's own plugin manager. Do not install on a desktop, copy files to the Bot computer, or create a separate MCP connector.

**Compatibility preview.** UCreator currently accepts a single loopback OAuth redirect. Grok Bot versions that require hosted callbacks or register multiple redirects cannot finish sign-in. Do not report a working connection until a workspace read succeeds.

## Add the full plugin

Check for [ucreator-grok-bot](../plugins/ucreator-grok-bot/.cursor-plugin/plugin.json) from **ucreator-ai/marketplace**, release 0.8.4. If already enabled, skip installation. Update an older official version through the same manager. Stop on conflicts or a different environment. Never remove other plugins.

Use the native install action for this exact source if available. If only the user can issue commands, ask them to send this line directly in Grok Bot and wait for the result.

```text
/add-plugin ucreator-grok-bot@ucreator-ai/marketplace
```

If unavailable, check Marketplace for **UCreator for Grok Bot** and verify the same publisher, ID and repository. If not listed or blocked by policy, report the blocker. Do not install the Cursor desktop variant. Printing the command is not installation.

## Connect and verify

1. Confirm this plugin's **creation** server is `https://creative-forge-core.ucreator.ai/mcp`. Start the host's OAuth flow when needed. If no browser opens, use the Connect card or **Connect apps → UCreator for Grok Bot → Authenticate / Authorize**. The user reviews the service, account and permissions in their browser. Never ask for passwords, tokens, codes or callback URLs. Stop on cancellation.
2. If registration or redirect is rejected, report that authorization is incomplete and the non-sensitive error category. Do not retry in a loop, use a desktop callback, or switch servers.
3. Start a new Bot conversation if needed to load Skills and tools. Follow `ucreator-setup` and `ucreator-connection`. Verify `list_creation_workspaces` on this plugin and call `get_workspace_credits` with verified workspace UUIDs in `workspaceIds`. Report confirmed access and balances or the remaining step. Do not change defaults, upload, generate or spend credits. Installation and browser approval alone do not prove access.

To resume in a new conversation, ask **Use the installed UCreator plugin to verify my workspaces and credits without creating anything.**
