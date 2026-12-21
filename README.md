# UCreator for Codex

Turn a product photo into a video, compare models on a [UCreator](https://www.ucreator.ai/) canvas, or cut existing footage on your computer. Work directly in Codex or hand a brief to UCreator Agent.

[Install with a prompt](#install-with-a-prompt) · [Try a project](#try-a-project) · [Update](#update) · [Troubleshooting](#troubleshooting) · [Changelog](CHANGELOG.md)

## Install with a prompt

Copy this prompt into Codex.

```text
Install the official UCreator plugin (ucreator@ucreator) from https://github.com/ucreator-ai/marketplace.git on main using HTTPS.
Help me sign in to UCreator and authorize the plugin in my browser.
```

You'll need a UCreator account, Git, and a version of Codex that supports plugin marketplaces. No GitHub account or SSH key is required.

<details>
<summary>Install manually from a terminal</summary>

Run these commands with the same Codex profile you use for chat.

```sh
codex plugin marketplace add https://github.com/ucreator-ai/marketplace.git --ref main
codex plugin add ucreator@ucreator
codex plugin list -m ucreator --json
```

If prompted, open **Settings > Plugins > MCP > creation > Authenticate** in Codex and approve access in your browser.

</details>

### Optional setup

To check the connection, ask Codex to list your UCreator workspaces. If you want UCreator to be your default for images, video, and audio, ask Codex to run UCreator setup.

- **Prefer UCreator** saves the preference in your personal Codex instructions for new chats across projects. You still control spending.
- **Keep current settings** leaves your instructions unchanged.

Codex asks before saving a preference. To undo it, ask Codex to remove the UCreator media preference from your personal instructions. Uninstalling the plugin leaves that preference in place.

## Try a project

New chats start in direct generation mode. When you select a canvas, follow-up requests stay on that canvas until you switch back by saying “Generate directly.” You can delegate a brief to UCreator Agent without changing modes.

### Turn a photo into a product video

Attach a product photo. Generation can use workspace credits, so this prompt asks for an estimate first.

```text
Use UCreator to turn my attached product photo into a 5-second vertical video. Keep the packaging still while the camera slowly moves closer. Compare estimated credits for two suitable models and wait for my approval before generating.
```

### Compare two models on a new canvas

```text
Create a UCreator canvas called Coffee Launch. Use my attached espresso cup photo as the reference and suggest two video models to compare. Show me the plan first. After I approve, use the same photo and prompt on two separate nodes.
```

### Edit clips locally and return the cut to a canvas

Use the name or link of a canvas that contains your clips. Local editing needs access to the files and editing tools on your computer. Codex can check for FFmpeg and ffprobe before it starts.

```text
Open my Coffee Launch canvas in UCreator. Join the three clips labeled Wide, Pour, and Close-up in that order on my computer. Keep the original audio. Check the finished video, save a local MP4, and add it to the same canvas as a new node.
```

For a private local edit, say “Save the result on my computer only. Do not upload it.”

### Keep the generated video and restore the original sound

If you used a reference clip to guide a remake, you can reuse just its soundtrack. In the same chat, try this after you receive the generated video.

```text
Keep every frame of the generated video. Replace only its audio with the soundtrack from my reference clip. If the lengths differ, ask me how to handle the mismatch. Save the final MP4 locally and share the file link.
```

### Delegate a brief to UCreator Agent

```text
Ask UCreator Agent to plan a 15-second ad for a neighborhood bakery. Start with a three-shot storyboard. Bring its questions back here and wait for my feedback before making the video.
```

## References and creative skills

- **Local files.** Attach the original file and tell Codex how to use it. The upload skill sends the selected file to your UCreator workspace. You can also reuse an asset already in that workspace.
- **Reference clips.** Tell Codex which clips guide the look or motion and which belong in the final edit. For example, “Use this clip only for camera movement. Leave its footage and audio out of the cut.”
- **Creative guidance.** Codex can combine relevant UCreator skills for different stages of a project. Ask for a personal or workspace skill by name, or say “Use my prompt verbatim and skip specialist skills.”
- **Revisions.** Tell Codex what to change and what to keep. For example, “Keep the approved voiceover and product shots. Replace only the music.”
- **Results.** Ask for progress or the final credit charge in the same chat. Codex can show image previews and play finished videos in chat when supported. It keeps a link to the original file. For inline playback, Codex may download the final video to your computer if allowed. Say “Links only” to skip the preview and playback download.

## Update

If you installed from this marketplace, run these commands in the same Codex profile.

```sh
codex plugin marketplace upgrade ucreator
codex plugin add ucreator@ucreator
codex plugin list -m ucreator --json
```

Check the installed version against the [changelog](CHANGELOG.md).

## Troubleshooting

| What happened | What to try |
| --- | --- |
| The plugin is enabled but no tools appear. | Start a new chat. If sign-in is required, open **Settings > Plugins > MCP > creation > Authenticate**. |
| The sign-in link expired. | Start sign-in again from Codex. Only enter credentials in your browser. |
| The wrong workspace appears. | Ask Codex to list your workspaces. Choose one by name before uploading or generating. Existing jobs stay in their original workspace. |
| An attachment won't upload. | Choose a nonempty original file. Convert AVIF images to PNG or JPEG. If the upload destination fails validation, ask Codex to request a new upload session. |
| Codex can't run the local helpers. | Check file access and [Node.js 24.2 or later](https://nodejs.org/en/download). For editing, ask Codex to check the local editing tools and explain any missing dependencies. |
| A video does not play in chat. | Open the final file link. You can ask Codex to retry playback without generating another video. |
| A generation request timed out. | Ask Codex to check the original job before submitting again to avoid a duplicate charge. |

### Browser callback timed out on Windows

If the browser cannot reach `localhost` or `127.0.0.1` after you approve access, stop the previous sign-in attempt.

1. Open Windows PowerShell on your computer using the same Codex profile. If `codex` is missing from PATH, use the full path to your installed Codex executable.
2. Run `codex mcp get creation` and check that the URL is `https://creative-forge-core.ucreator.ai/mcp`. If it differs, stop and check the installed marketplace.
3. Run `codex mcp login creation` and keep PowerShell open while you sign in.
4. If the callback still fails, stop that attempt. If `codex mcp login --help` lists `--no-browser`, run `codex mcp login creation --no-browser`. Open the new link and paste the callback address only into the hidden prompt from that same command.

Never share callback addresses or tokens in chat. To verify access, ask Codex to list your UCreator workspaces.

## Plugin details

| Component | Value |
| --- | --- |
| Publisher | xiaosuai |
| [Marketplace](.agents/plugins/marketplace.json) | `ucreator` |
| [Codex plugin](plugins/ucreator/plugin.json) | `ucreator@ucreator` |
| [Remote MCP connection](plugins/ucreator/mcp.json) | `creation` · `https://creative-forge-core.ucreator.ai/mcp` |
| [Bundled skills](plugins/ucreator/skills/) | Setup, connection, media creation, creative workflow, local editing, skill selection, and attachment upload |
