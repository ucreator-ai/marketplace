# Local tools

Confirm that command execution runs on the user's computer with access to the chosen files and writable output directory. If not available, explain what is blocked. Do not transfer local material to another environment to work around restrictions.

Use the runtime discovery steps in [ucreator-upload](../../ucreator-upload/SKILL.md) for Node.js 24.2+ (CODEX_MCP_NODE_PATH first, then PATH). In these instructions "node" means the verified executable and all scripts are relative to this editing Skill. Keep the project outside the plugin cache.

Run `node scripts/inspect.mjs --check`. Check both ffmpeg and ffprobe. The missing list is advisory. Only address capabilities required by this edit. Use an available equivalent when it satisfies the brief and verification is possible. If missing, offer to install the missing dependency proactively. Explain what it does, which source will be used and whether administrator consent may be needed. Ask before installing or upgrading, and allow an existing binary directory or declining. No password in chat.

- Windows with WinGet: check `winget show --id Gyan.FFmpeg --exact`, then with consent use `winget install --id Gyan.FFmpeg --exact`.
- macOS with Homebrew: `brew install ffmpeg`.
- Debian or Ubuntu with APT: `sudo apt install ffmpeg`. Use the verified distribution package for other Linux systems.
- If a package manager is missing, do not install it silently. Offer [FFmpeg's download page](https://ffmpeg.org/download.html) or an approved existing installation. For missing Node.js use [Node.js](https://nodejs.org/en/download) with consent.

Refresh command discovery for this session, putting any user-approved binary directories on the process PATH. Repeat the check. After installation encode a short synthetic sample and inspect it before resuming the same edit. If blocked or declined keep the plan and explain the missing step. Check free space for downloads, temporary outputs and the result. Work on a local disk. Do not change system security settings.
