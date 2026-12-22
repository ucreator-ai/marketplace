# Return a verified cut

Only continue if Canvas return is intended and the user has not cancelled or switched to local-only. Check the original workspace, Canvas, write access and upload limits. Transfer only the finished output. Reuse the same output and delivery record for retries.

Create a small UTF-8 delivery.json only for Canvas return, next to the verified output. Set output to its filename and delivery to the original workspaceId and canvasId. For example (replace both placeholders)

```json
{"output":"cut.mp4","delivery":{"workspaceId":"<workspace UUID>","canvasId":"<canvas UUID>"}}
```

For a local edit of Canvas media (including images), set delivery.sourceReferences to the actual same-Canvas inputs before begin. Include each nodeId and, for a specific generated output, its resultId and outputId together. Use the original node IDs, never asset IDs. Omit sources for unrelated uploads. Do not invent links or send connect for these display lines.

Run `node scripts/delivery.mjs <delivery.json> <action> '<JSON>'` with a single JSON argument, omitting JSON for status. Use only the fields below. The sidecar next to the output records progress. Check status first when resuming. Do not delete or bypass an existing state or lock to restart.

1. After verification, run begin with {"sha256":"<verified digest>"} from verify.mjs. For a still frame, inspect the image and compute its SHA-256 first. Use the [upload Skill](../../ucreator-upload/SKILL.md) to describe the output and call begin_attachment_upload in the pinned workspace once. If allocating with unknown outcome, stop and reconcile, never automatically allocate twice.
2. Run allocated with workspaceId and assetId from this receipt. Transfer with transfer.mjs put via stdin per the upload Skill. Call complete_attachment_upload for that same workspaceId and assetId. If uncertain retry completion for the same ID. If uploading and a fresh session is needed, first establish whether the stored asset is ready. Only after confirmed failure and an unusable session, run replace with workspaceId, the failed assetId and confirmedFailed true before a new allocation. Do not render again or blindly start a second upload.
3. After confirming readiness run ready with the confirmed workspaceId and assetId. Read the original Canvas again. Pick unoccupied x and y. Run place with workspaceId, canvasId, revision, x and y. Pass the returned edit object unchanged to edit_canvas. This creates a separate asset node without modifying the original nodes.
4. If placing or the response is lost, use read_canvas_node for the stored nodeId and verify the assetId. If absent and the request is known not to have applied, retry the identical saved edit. On a confirmed revision conflict reread the original Canvas and check for the node. Only if absent and safe, run conflict with the updated placement fields and confirmedAbsent true. Use the new edit once. Stop on unexpected changes or denied access.
5. After reading the correct node run verify with the observed workspaceId, canvasId, nodeId, assetId and observed sourceReferences from read_canvas_node. Do not copy expected sources into the readback. Only then report successful Canvas placement. For verified state return the existing result. On cancellation stop new writes, preserve the file and explain pending stages.
