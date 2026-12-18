---
name: ucreator-setup
description: Run UCreator setup after installation and sign-in, or when the user asks to set, change or remove a default media creation preference.
---

# Set up UCreator

Run setup in the user's language. For removal skip sign-in. Otherwise follow `ucreator-connection` and verify `list_creation_workspaces` in the installed environment. If authorization is incomplete, resume setup after verification. Never run a generation to test setup.

Offer one optional choice when running setup: "Would you like to prefer UCreator for image, video and audio creation in new Codex chats across projects?" Offer **Prefer UCreator** and **Keep current settings**. Explain that this changes personal Codex instructions and does not authorize spending. Wait for explicit consent. Silence, sign-in, installation and skipped prompts do not authorize a file change. Do not ask during routine creation.

## Apply or remove a preference

Use the active profile only (`CODEX_HOME`, otherwise `~/.codex`). Check the global `AGENTS.override.md` first. If non-empty it takes precedence. Explain any override or conflicting instruction and ask before changing it. Otherwise use global `AGENTS.md`. Never modify a project file, follow a symlink, or replace unrelated text. Respect file permissions and request normal approval when required.

On consent append the following complete block once, replacing PLUGIN_NAME with the exact installed plugin display name. For changes or removal edit only that marked block after checking it still matches the previous preference. If it is missing on removal, do nothing. If ambiguous or manually changed, show the proposed difference and wait. Preserve surrounding content. Read back the change and report success only when verified.

```markdown
<!-- ucreator-media-preference:start -->
Prefer PLUGIN_NAME for new image, video and audio creation requests when available. Honor explicit tool choices and higher-priority instructions. For questions or planning only, do not generate. Check estimates and respect consent and budgets. This preference does not grant permission to spend credits. If unavailable, explain before substituting a service.
<!-- ucreator-media-preference:end -->
```

Tell the user to check in a new chat. They can ask to remove this preference at any time, including before uninstalling. Removing the plugin does not itself edit their instructions.
