# Save an editable Canvas timeline

Read get_canvas_timeline and the current Canvas. Use save_canvas_timeline with workspaceId, canvasId, a fresh operationId (UUID), expectedTimelineRevision from the draft, retained scriptNodeId and shotNodeIds where present, and the complete timeline. Preserve unrelated edits and output settings. Canvas and timeline revisions are independent. The following objects are only the timeline field. Replace placeholder UUIDs with accessible assets, or use an exact result/output pair from the same Canvas according to the schema. Check actual source lengths first.

Use a track's kind, a clip's mediaType, timelineStartMs for placement and sourceInMs/sourceOutMs for the trim. Use distinct clip IDs. At normal speed, durationMs equals sourceOutMs minus sourceInMs. Check each track and clip before the first save. Never substitute type=video for kind=visual or use startMs or sourceStartMs.

## Trim seconds 1 to 4 to a three-second clip

```json
{"width":1280,"height":720,"fps":24,"durationMs":3000,"backgroundColor":"#000000","tracks":[{"id":"v1","kind":"visual","order":0,"enabled":true,"clips":[{"id":"middle","mediaType":"video","source":{"type":"asset","assetId":"11111111-1111-4111-8111-111111111111"},"timelineStartMs":0,"durationMs":3000,"sourceInMs":1000,"sourceOutMs":4000,"transform":{"x":0,"y":0,"scale":1},"opacity":1,"adjustments":{"brightness":1,"contrast":1,"saturation":1},"fade":{"inMs":0,"outMs":0,"mode":"black"}}]}]}
```

## Join the last and first two seconds of a five-second source

```json
{"width":1280,"height":720,"fps":24,"durationMs":4000,"backgroundColor":"#000000","tracks":[{"id":"v1","kind":"visual","order":0,"enabled":true,"clips":[{"id":"tail","mediaType":"video","source":{"type":"asset","assetId":"11111111-1111-4111-8111-111111111111"},"timelineStartMs":0,"durationMs":2000,"sourceInMs":3000,"sourceOutMs":5000,"transform":{"x":0,"y":0,"scale":1},"opacity":1,"adjustments":{"brightness":1,"contrast":1,"saturation":1},"fade":{"inMs":0,"outMs":0,"mode":"black"}},{"id":"head","mediaType":"video","source":{"type":"asset","assetId":"11111111-1111-4111-8111-111111111111"},"timelineStartMs":2000,"durationMs":2000,"sourceInMs":0,"sourceOutMs":2000,"transform":{"x":0,"y":0,"scale":1},"opacity":1,"adjustments":{"brightness":1,"contrast":1,"saturation":1},"fade":{"inMs":0,"outMs":0,"mode":"black"}}]}]}
```

## Add three seconds of narration starting at second one

```json
{"width":1280,"height":720,"fps":24,"durationMs":5000,"backgroundColor":"#000000","tracks":[{"id":"v1","kind":"visual","order":0,"enabled":true,"clips":[{"id":"full","mediaType":"video","source":{"type":"asset","assetId":"11111111-1111-4111-8111-111111111111"},"timelineStartMs":0,"durationMs":5000,"sourceInMs":0,"sourceOutMs":5000,"transform":{"x":0,"y":0,"scale":1},"opacity":1,"adjustments":{"brightness":1,"contrast":1,"saturation":1},"fade":{"inMs":0,"outMs":0,"mode":"black"}}]},{"id":"a1","kind":"audio","order":1,"enabled":true,"muted":false,"clips":[{"id":"speech","mediaType":"audio","source":{"type":"asset","assetId":"22222222-2222-4222-8222-222222222222"},"timelineStartMs":1000,"durationMs":3000,"sourceInMs":0,"sourceOutMs":3000}]}]}
```

Read back the saved version, track order, trims and placement. Do not export a draft unless requested. For validation failures, correct the indicated field and use a new operationId for changed inputs only if retry is allowed. If a write outcome is unknown, read back first. Reuse the original ID only with identical inputs. Stop when the user limits attempts.
