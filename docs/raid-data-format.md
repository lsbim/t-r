# Raid data format

Raid JSON uses the `raid-tuples` version 1 envelope. Objects in repeated arrays are stored as tuples with a shared field list (`$keys`) or a schema list (`$schemas`). Repeated name and line values use IDs into `public/data/catalogs/raid.json`. Existing uncompressed JSON remains readable.

The shared codec lives in `src/utils/raidDataCodec.js`. Browser loading uses `loadRaidJson.ts` and the build scripts use `scripts/raid-data-io.js`. Both restore the original domain objects before using existing aggregation logic.

## Updating data

1. Add or update the season JSON in its existing raid directory.
2. Run `npm run data:compact` to compact seasons and generated data and append new catalog entries.
3. Run `npm run build` to regenerate summaries, statistics and the production build.
4. Run `npx tsc --noEmit` to check TypeScript.

Catalog IDs are array indices. Never reorder or remove existing entries. The compaction command checks the round trip before writing. `npm run data:compact:check` performs a dry run.

## Presets

Run `npm run data:import-preset -- <leaderboard.json> <catalog.ko-KR.json>`. The importer preserves the complete source rows and merges catalog entries. The preset loader and types are in `src/utils/loadPresetData.ts` and `src/types/presetTypes.ts`.

HTTP gzip or Brotli can additionally be provided by the hosting platform. The JSON format itself does not require either.
