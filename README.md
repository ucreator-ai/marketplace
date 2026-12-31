# UCreator for Codex and Claude Code

Create images, videos and audio, work on a [UCreator](https://www.ucreator.ai/) canvas, or edit local footage. Use the plugin for your app or [connect another client over MCP](#connect-other-clients-over-mcp). Sign in with your UCreator account to access your workspaces.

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

## Connect other clients over MCP

If your app supports remote MCP over Streamable HTTP, OAuth dynamic client registration and a local browser callback, you can connect without installing a plugin.

If your app can add a server from chat, paste this prompt.

```text
Connect UCreator at https://creative-forge-core.ucreator.ai/mcp using Streamable HTTP. Guide me through OAuth sign-in, then list my workspaces without starting a generation.
```

For manual setup, open your app’s MCP settings and add a remote server named **UCreator**. Choose **Streamable HTTP**, enter `https://creative-forge-core.ucreator.ai/mcp` and select **OAuth**. Reuse an existing connection if you already have one.

Direct connections provide the tools your client discovers. File transfers and inline previews depend on the app. For the bundled upload and local editing tools, use the Codex or Claude Code plugin.

## Connect and verify

Approve only a connection you initiated. Check the account and requested access in your browser. To verify access without spending credits, ask **Use UCreator to list my workspaces.** If you use both clients, connect each separately.

## Choose a workspace

Ask **Which workspace am I using, and how many credits are available?** If you belong to several workspaces, you can switch for one request or save a default across both apps.

- “Use Studio for this request only.”
- “Make Studio my default workspace for future chats.”
- “Clear my saved workspace preference.”

Replace *Studio* with your workspace name. Switching leaves existing jobs, files and canvases in their original workspace.

Your preferred media tool is a separate choice. Codex can remember it with your permission. Claude Code keeps it for the current conversation. Neither preference authorizes spending.

## Try a project

- “Estimate the credits for three product photos and a five-second video. Flag anything you can’t price and wait for my approval.”
- “Show the coffee shots as group A and the tea shots as group B. Number the images in each group so I can pick one.”
- “Use B2 as the first frame of a five-second video. Show me the estimated cost before you start.”
- “Open my Coffee Launch canvas and summarize the shots by scene. Leave the canvas unchanged.”
- “Trim the first version of this clip to eight seconds. Save the requested cut as ‘Morning cut’ on the same canvas and keep the original intact.”

## Find and save your results

When you request several images or videos, use the labels in the reply to pick a result. Labels stay with their original items even if another item finishes later. Clients that support inline previews can show images in a grid. Other clients can show a numbered list of links.

The plugins try to save final images and videos locally when your app allows it. Ask for **links only** to skip downloads. If a download fails, ask UCreator to retrieve the same result again without generating a new one.

If you receive an optional local edit, the reply identifies the requested result and the alternative separately. The alternative stays on your computer unless you ask to send it back to the canvas or let the assistant choose which version to return. Ask for **the original only** to skip alternatives.

For local file helpers, use [Node.js 24.2 or later](https://nodejs.org/en/download). Saving an original image or video no longer requires ffprobe. Local video editing still needs FFmpeg and ffprobe.

## Use desktop Skills

When you switch products, change the deliverable or move from planning to production, the plugin checks which Skills are available in your workspace. For a small revision, it can keep using the same Skill.

Compatible clients can use their own web tools for public research. If a Skill needs local files, the plugin requests them separately and checks the version and file contents before use. Local execution requires a sandbox. You can save the finished work, but you cannot export a platform Skill.

## Troubleshooting

| Symptom | What to do |
| --- | --- |
| The plugin is missing | Confirm it is enabled in the current profile. Start a new Codex chat or run `/reload-plugins` in Claude Code. |
| Sign-in is required | In Codex, use Settings → Plugins → MCP → creation → Authenticate. In Claude Code, use `/mcp` and select `plugin:ucreator:creation`. |
| The browser cannot return to the app | Stop the previous attempt. Use the same computer and profile as the terminal, then follow the callback steps in your client's guide. Never paste a callback URL or token into chat. |
| A file will not upload | Choose a nonempty original. Convert AVIF to PNG or JPEG. For an invalid destination, request a new upload session. |
| The upload is unconfirmed | Check the original transfer before starting another upload. If only the final confirmation timed out, retry that step with the same file ID. |
| A request timed out | Check the original job before submitting again to avoid a duplicate charge. |

Published by **xiaosuai**. The official service is `https://creative-forge-core.ucreator.ai/mcp`. See the [Codex manifest](plugins/ucreator/plugin.json) and [Claude Code manifest](plugins/claude/ucreator/.claude-plugin/plugin.json).
