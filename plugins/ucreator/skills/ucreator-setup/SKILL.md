---
name: ucreator-setup
description: Run UCreator setup after installation and sign-in, or when the user asks to set, change or remove a default workspace or media creation preference.
---

# Set up UCreator

Run setup in the user's language. Skip sign-in only to remove the local media tool preference. Otherwise follow `ucreator-connection` and verify `list_creation_workspaces` in the installed environment. If authorization is incomplete, resume setup after verification. Never run a generation to test setup.

After sign-in follow the workspace setup in ucreator-connection. The server workspace default is independent of the media tool preference. For a workspace-only request, including clearing the default, verify sign-in and use only the MCP preference tool. Then stop without offering or modifying the separate media preference.

On installation, report the connection status and stop after workspace setup. Do not offer to change default tools. Only if the user explicitly asks to manage their media preference, explain the scope of the change to personal Codex instructions and show the proposed edit. Wait for explicit consent. Silence, sign-in, installation and skipped prompts do not authorize a file change or spending.

## Apply or remove a preference

Use the active profile only (`CODEX_HOME`, otherwise `~/.codex`). Check the global `AGENTS.override.md` first. If non-empty it takes precedence. Explain any override or conflicting instruction and ask before changing it. Otherwise use global `AGENTS.md`. Never modify a project file, follow a symlink, or replace unrelated text. Respect file permissions and request normal approval when required.

On consent append the following block once. Replace USER_PREFERENCE with the user's approved wording and exact media scope. Never broaden the scope or add a preference on their behalf. For changes or removal edit only that marked block after checking it still matches the previous preference. If it is missing on removal, do nothing. If ambiguous or manually changed, show the proposed difference and wait. Preserve surrounding content. Read back the change and report success only when verified.

```markdown
<!-- ucreator-media-preference:start -->
USER_PREFERENCE
Honor explicit tool choices and higher-priority instructions. For questions or planning only, do not generate. Check estimates and respect consent and budgets. This preference does not grant permission to spend credits. If unavailable, explain before substituting a service.
<!-- ucreator-media-preference:end -->
```

Tell the user to check in a new chat. They can ask to remove this preference at any time, including before uninstalling. Removing the plugin does not itself edit their instructions.
