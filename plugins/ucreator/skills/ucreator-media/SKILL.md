---
name: ucreator-media
description: Generate UCreator images, videos, or audio in Codex, create or edit a Canvas, switch between direct and Canvas generation, or explicitly delegate to UCreator Agent.
---

# Generate with UCreator

For editing existing media (including joining clips on a Canvas), use `ucreator-local-editing` before considering generation. Keep explicit cloud timeline edits and exports on the existing timeline tools.

Default to direct generation in a new conversation. Switch when the user requests Canvas work or asks to generate directly. Keep the current mode and target for later media requests. Lookups, status checks and cloud Agent delegation leave the mode intact.

Use `list_creation_workspaces` for the selected workspace or account default. Track existing jobs in their original workspace. Find requested workspace assets with `search_creation_assets`. Metadata alone cannot verify appearance or sound.

Apply `ucreator-creation-workflow` before drafting prompts or writing nodes for each direct or Canvas stage, even when specialist Skills are skipped or unavailable. Skipping specialists does not delegate creative decisions. Use `ucreator-skill-selection` for the `list_platform_skills` catalog or a requested Skill unless the user opts out. Preserve verbatim prompts.

## Choose a model and check costs

Use `list_canvas_media_models` in the current workspace, following `nextOffset` as needed. Honor a specified model. Otherwise choose a compatible, non-deprecated model for the creative goal and budget. Check the exact inputs, ports and settings with `get_canvas_media_ability`. Explain meaningful trade-offs and uncertainty.

When recent changes matter, consult public sources as useful and permitted. Prefer version-specific provider docs. Search only public model terms, keep private inputs out of queries and cite material findings. Workspace capabilities and quotes govern submission.

Show the chosen model and available estimate before starting. Report missing estimates. For a capped project, check the entire plan before the first charge, including dependencies. Keep projections distinct from tool quotes. Count settled and outstanding costs once against the shared cap. Pause if compliance is unknown or impossible. Prepare again after input or pricing changes.

## Direct generation

1. Use `ucreator-upload` for selected local files. Pass ordered ready asset IDs in `references` with the model's `port` names where needed. Resolve ambiguous roles.
2. Call `prepare_media_generation`. For a user cap, set `maxCredits` within the remaining allowance for this job.
3. Call `start_media_generation` with the same inputs and returned `submissionToken`, `inputFingerprint` and `quoteFingerprint`. Include `estimatedCredits` and `pricingRevisionId` when present. Track with `get_media_generation` using the original workspace, token and quote fingerprint.

## Canvas generation

When the user asks for a new Canvas, call `create_canvas` in the selected workspace even if another Canvas is active. Use the requested name or derive a short title from the brief. Omit projectId unless a project is requested. Resolve a named project with `list_projects` and clarify ambiguous matches. Use a fresh operationId per new Canvas. On an uncertain outcome, retry with the same operationId and identical inputs. For a confirmed name conflict, distinguish an inferred title with a suffix or clarify an explicit name. Never substitute a namesake. If the tool is missing, check Canvas access and the plugin connection. Do not ask for an empty Canvas link or cloud delegation.

Keep the returned canvasId as the active target and share canvasUrl. Stop after creation when only an empty Canvas was requested. For a combined request, continue on that same canvasId. Read the current revision with `read_canvas`. For example, for a 5-second video from a photo, use `ucreator-upload` for the attachment, select a compatible ability, and use `edit_canvas` to place the ready asset, create the generator with the requested duration and connect the reference. Verify the saved inputs. Show the estimate from `prepare_canvas_generation`, respect credit limits, then use `start_canvas_generation` and track the same submission with `get_canvas_generation`. Report the finished media link and settled credits when available. If a later step fails, keep the Canvas and its link for recovery.

Resolve an existing Canvas in the selected workspace from context, name or link. Ask for the target if unclear and resolve it again after a workspace switch.

Use `read_canvas` before authorized edits. Recheck the target on conflicts. For an uncertain `edit_canvas` retry, reuse the same `operationId` and inputs. Verify saved settings and connections. Never create nodes just to recommend a model. Call `prepare_canvas_generation` on the saved node and check its quote against the budget yourself. Use the returned receipt for `start_canvas_generation` and track the same node with `get_canvas_generation`.

## Follow direct and Canvas jobs

Query uncertain submissions first. Retry only with the same receipt and inputs. Recover missing identifiers before resubmitting. Unless asked to submit only, follow each job through transfer, spacing out checks. Return ready media links and the Canvas link when applicable. Report actual charges only when `SETTLED`. Keep receipts and report the last confirmed state for pending items.

## Explicit delegation

Call `start_creation` only when the user explicitly asks to delegate to UCreator cloud Agent. Use its original chat and turn identifiers when the user asks to continue that Agent's work. Return its chat link and carry its substantive questions back to the user. A direct generation or Canvas failure stays in the requested mode. If the direct tools are unavailable, explain which UCreator connection or server capability is missing, and wait for the user's direction.

## References and delivery

Apply these checks before direct and Canvas generation, including quotes. Describe only user-confirmed or visually verified product details. An asset ID, filename, label in a catalog, or upload receipt is not visual evidence. Never invent packaging text, labels, logos, ingredients, colors or claims from a Skill example. Preserve unknown details by referring to the supplied asset. If a missing fact matters, ask. Distinguish requested creative additions from observations.

Return the original ready link separately from any preview. Use "Download image" when the file format is unverified. Never infer a format from a URL, extension, media category or requested output. For a file already downloaded with the user's permission, run `node inspect-format.mjs <file>` from this Skill directory to check image signatures. Do not download just to identify a format. If unknown, omit the format. Renaming a file does not convert it.

## Canvas reliability

Before edit_canvas, validate operationId and all node and edge IDs as UUIDs. Supply x and y on creation and both sourcePort and targetPort for each connection. Use the selected ability's exact ports. Keep the original references and branch when correcting an error. Never split a failed batch or switch abilities without checking the cause. Read the node's saved prompt, parameters and incomingEdges before changing it. Preserve unrelated fields and never fill unknown saved values from defaults. If a setting cannot be changed in place, explain the limitation before creating a replacement.

For an unavailable quote, explain quoteReason and nextAction. Never count an unknown price as zero. Do not start when the user only requested a quote. For timeline edits read [timeline.md](timeline.md) before saving. After a 502, 503 or 504 on a read, retry the same read at most twice with backoff unless asked to stop. Recheck revisions after reconnecting. Never replay a write based on a read retry or assume that a recovered read confirms a write.
