---
name: ucreator-media
description: Generate UCreator images, videos, or audio in Codex, switch between direct and Canvas generation, or explicitly delegate to UCreator Agent.
---

# Generate with UCreator

Use the user's current Codex conversation to choose a generation mode. A new conversation starts with direct generation. Keep the current mode and target for later media requests, including requests for a new asset. Switch when the user asks to work on a Canvas or asks to generate directly. A read-only lookup, a status check, and a cloud Agent delegation leave the current mode intact. Use chat context and tool receipts to retain the mode, workspace, Canvas target and outstanding submissions. If a required Canvas or receipt is unclear, ask before writing or resubmitting.

Resolve the workspace first. Use `ucreator-skill-selection` before designing new media, preparing Canvas nodes, or handling a requested Skill. For automatic choices, compare the complete `list_platform_skills` catalog with the brief and apply compatible guidance for this work item and stage. Respect opt-outs and verbatim prompts. Private and workspace Skills require explicit selection. Keep the current mode and target.

## Direct generation

1. Resolve the workspace using `list_creation_workspaces`. Use the workspace selected in this conversation or the account default. For an existing submission, keep the workspace in its receipt.
2. Read `list_canvas_media_models` and `get_canvas_media_ability` for the selected workspace. Use a model the user specified. If omitted, select an available, non-deprecated model with an ability that supports the requested output and inputs. Preserve user-stated settings. When a required choice is unclear, ask rather than changing the brief or model silently.
3. Pass ordered ready asset IDs in `references`, with the model's `port` names where needed. Use the UCreator upload skill for selected local files. Clarify ambiguous reference roles. Pass the maximum credits explicitly set by the user as `maxCredits`.
4. Call `prepare_media_generation`. Tell the user the selected model and estimated credits where available. If the estimate is unavailable, say so. Respect a stated maximum and seek confirmation when the quote cannot satisfy it.
5. Call `start_media_generation` with the same inputs and returned `submissionToken`, `inputFingerprint` and `quoteFingerprint`. Include `estimatedCredits` and `pricingRevisionId` when present. For an uncertain submission, call `get_media_generation` with the original workspace, token and quote fingerprint. Only retry with the same receipt.
6. Follow the same job through generation and transfer, unless the user asks to submit only. Space out status checks. Return ready media links, and actual credits only when the tool reports `SETTLED`. When still pending, report the latest confirmed state and keep the receipt for the next turn.

## Canvas and cloud Agent

For Canvas work, resolve the named or linked Canvas in the selected workspace and use its node tools. The active Canvas is the target for later generations in this chat until the user switches modes. If the workspace changes while Canvas mode is active, resolve a target in the new workspace before any new generation. Continue tracking prior submissions in their original workspace.

Call `start_creation` only when the user explicitly asks to delegate to UCreator cloud Agent. Use its original chat and turn identifiers when the user asks to continue that Agent's work. Return its chat link and carry its substantive questions back to the user. A direct generation or Canvas failure stays in the requested mode. If the direct tools are unavailable, explain which UCreator connection or server capability is missing, and wait for the user's direction.
