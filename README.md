# UCreator for Codex

Turn a product photo into a short video, compare two models on a canvas, or ask UCreator Agent to develop a storyboard from your brief. Start in Codex and open the results in [UCreator](https://www.ucreator.ai/).

[Install with a prompt](#install-with-a-prompt) · [Try a project](#try-a-project) · [Update](#update) · [Troubleshooting](#troubleshooting) · [Changelog](CHANGELOG.md)

## Install with a prompt

You'll need a UCreator account, Git, and a version of Codex that supports plugin marketplaces. Codex needs to be able to run its CLI and reach GitHub over HTTPS. You can download the plugin without a GitHub account or SSH key.

**Copy this entire block into a private Codex chat.** Review any commands Codex asks you to approve.

```text
Install or update the official UCreator plugin for Codex. I want to create images, videos, and audio and edit my UCreator canvases.

Check my configured marketplaces with codex plugin marketplace list --json.
If ucreator is missing, run
codex plugin marketplace add https://github.com/ucreator-ai/marketplace.git --ref main

If ucreator already points to that repository on main, run
codex plugin marketplace upgrade ucreator

If the same name points somewhere else, stop and tell me before changing it.

Then run
codex plugin add ucreator@ucreator
codex plugin list -m ucreator --json

Tell me the installed version and whether the plugin is enabled. Verify that the creation connection points to https://creative-forge-core.ucreator.ai/mcp before signing in. If it points elsewhere, stop.

If I need to sign in, start UCreator authorization and share the live sign-in link in this private chat if available. I'll sign in and approve access in my browser. If you can't start sign-in here, show me how to use Codex Settings > Plugins > MCP > creation > Authenticate.

Once connected, use UCreator to list my workspaces. If the tools haven't loaded yet, tell me how to check in a new chat. Don't upload files, edit a canvas, or start a generation during setup.
```

### Check your connection

Sign in with your own UCreator account in the browser. Keep the Codex session open until authorization finishes. You never need to paste a password, API key, or access token into chat.

If Codex hasn't listed your workspaces yet, open a **new chat** and send this message.

```text
Use UCreator to list my workspaces and tell me which one is the default for new projects.
```

Once you see your workspaces, you're ready to create. To use a different one, say “Use my Studio workspace for this chat” and replace *Studio* with its name.

<details>
<summary>Install manually from a terminal</summary>

Run these commands with the same Codex profile you use for chat. If you already added this marketplace, follow the [update instructions](#update).

```sh
codex plugin marketplace add https://github.com/ucreator-ai/marketplace.git --ref main
codex plugin add ucreator@ucreator
codex plugin list -m ucreator --json
```

Look for `ucreator@ucreator` with `enabled` set to `true`. In Codex, open **Settings > Plugins > MCP > creation** and select **Authenticate** if prompted. Then [check your connection](#check-your-connection).

</details>

## Try a project

New chats start in **direct generation** mode. Ask to work on a specific canvas to switch modes. Later requests stay on that canvas until you switch back by saying “Generate directly.” You can also delegate a brief to UCreator Agent without changing the current mode.

### Turn a photo into a product video

Attach a product photo and try the following prompt. Generation can use workspace credits. Ask for an estimate before you approve a job.

```text
Use UCreator to turn my attached product photo into a 5-second vertical video. Keep the packaging still while the camera slowly moves closer. Show me the model and estimated credits first. Wait for my approval before generating.
```

### Compare two models on a canvas

Replace *Coffee Launch* with a canvas name or paste a link to your canvas.

```text
Open my Coffee Launch canvas in UCreator. Find the espresso cup photo and suggest two video models to compare. Show me the plan first. After I approve, use the same photo and prompt on two new nodes. Leave the existing nodes unchanged.
```

### Delegate a brief to UCreator Agent

```text
Ask UCreator Agent to plan a 15-second ad for a neighborhood bakery. Start with a three-shot storyboard. Bring its questions back here and wait for my feedback before making the video.
```

## References and creative skills

- **Local files.** Attach the original file and tell Codex how to use it. The upload skill sends the selected file to your UCreator workspace. You can also reuse an asset already in that workspace.
- **Creative guidance.** Codex can combine relevant UCreator platform Skills for different stages of a project. Ask for a personal or workspace Skill by name to use it, or say “Use my prompt verbatim and skip Skills.”
- **Results.** Ask for a progress update in the same chat. Codex can return links to finished media and report the final credit charge once it settles.

## Update

If you installed from this marketplace, paste the [installation prompt](#install-with-a-prompt) again or run the following commands.

```sh
codex plugin marketplace upgrade ucreator
codex plugin add ucreator@ucreator
codex plugin list -m ucreator --json
```

Open a new chat after updating. Check the installed version against the [changelog](CHANGELOG.md).

## Troubleshooting

| What happened | What to try |
| --- | --- |
| The plugin is enabled but no tools appear. | Start a new chat and ask UCreator to list your workspaces. If sign-in is required, open **Settings > Plugins > MCP > creation > Authenticate**. |
| The sign-in link expired. | Start a new sign-in from Codex. Complete it in your browser, then return to the chat and retry the workspace query. |
| The wrong workspace appears. | Ask Codex to list your workspaces. Choose one by name before uploading or generating. Existing jobs stay in their original workspace. |
| An attachment won't upload. | Choose a nonempty original file. Convert AVIF images to PNG or JPEG. If the upload destination fails validation, ask Codex to request a new upload session. |
| Codex can't run the upload helper. | Local uploads require file access and a compatible Node.js runtime. If Codex can't provide one, use [Node.js 24.2 or later](https://nodejs.org/en/download) or upload the file in UCreator and reference it by name. |
| A generation request timed out. | Ask Codex to check the original job before submitting again to avoid a duplicate charge. |

## Plugin details

| Component | Value |
| --- | --- |
| Publisher | xiaosuai |
| [Marketplace](.agents/plugins/marketplace.json) | `ucreator` |
| [Codex plugin](plugins/ucreator/plugin.json) | `ucreator@ucreator` |
| [Remote MCP connection](plugins/ucreator/mcp.json) | `creation` · `https://creative-forge-core.ucreator.ai/mcp` |
| [Bundled skills](plugins/ucreator/skills/) | Connection, media creation, creative skill selection, and attachment upload |
