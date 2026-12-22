# UCreator for Codex and Claude Code

Create images, videos and audio, work on a [UCreator](https://www.ucreator.ai/) canvas, or edit local footage. Install the plugin for your current app. Both use the same UCreator account and workspace permissions.

## Install with a prompt

Paste one line into your assistant. It will check the marketplace, install or update the plugin, and guide you through browser sign-in.

**Codex**

```text
Read https://github.com/ucreator-ai/marketplace/blob/main/docs/codex.md and install UCreator for me.
```

**Claude Code**

```text
Read https://github.com/ucreator-ai/marketplace/blob/main/docs/claude.md and install UCreator for me.
```

You'll need Git, a UCreator account, and a client with plugin support. No GitHub account or SSH key is required. For manual installation or updates, follow the [Codex guide](docs/codex.md) or [Claude Code guide](docs/claude.md).

## Connect and verify

Approve only a connection you initiated. Check the account and requested access in your browser. To verify access without spending credits, ask **Use UCreator to list my workspaces.** If you use both clients, connect each separately.

Codex can offer to save a media preference with your permission. In Claude Code, the preference lasts only for the current conversation. Neither choice authorizes spending.

## Try a project

- “Show my canvases in the current workspace and summarize the newest one without editing it.”
- “Use this product photo to plan a five-second vertical ad. Show me the cost before generating anything.”
- “Trim this local clip to eight seconds and save a new copy. Keep the original unchanged.”

Select a workspace before uploading or generating. Existing jobs stay in their original workspace. For local helpers, use [Node.js 24.2 or later](https://nodejs.org/en/download). Local video editing also needs FFmpeg and ffprobe.

## Troubleshooting

| Symptom | What to do |
| --- | --- |
| The plugin is missing | Confirm it is enabled in the current profile. Start a new Codex chat or run `/reload-plugins` in Claude Code. |
| Sign-in is required | In Codex, use Settings → Plugins → MCP → creation → Authenticate. In Claude Code, use `/mcp` and select `plugin:ucreator:creation`. |
| The browser cannot return to the app | Stop the previous attempt. Use the same computer and profile as the terminal, then follow the callback steps in your client's guide. Never paste a callback URL or token into chat. |
| A file will not upload | Choose a nonempty original. Convert AVIF to PNG or JPEG. For an invalid destination, request a new upload session. |
| A request timed out | Check the original job before submitting again to avoid a duplicate charge. |

Published by **xiaosuai**. The official service is `https://creative-forge-core.ucreator.ai/mcp`. See the [Codex manifest](plugins/ucreator/plugin.json) and [Claude Code manifest](plugins/claude/ucreator/.claude-plugin/plugin.json).
