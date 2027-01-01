import fs from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { getRaidCodec, writeCompactRaidJson } from './raid-data-io.js';

// Usage: node scripts/import-preset-data.js <leaderboard.json> <catalog.ko-KR.json>
const [sourcePath, catalogPath] = process.argv.slice(2);
if (!sourcePath || !catalogPath) throw new Error('Provide the leaderboard and preset catalog paths.');
const source = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const codec = getRaidCodec();
if (!Array.isArray(source.rows) || !source.meta || !catalog.heroes) throw new Error('Invalid preset input');
for (const row of source.rows) {
    const preset = row.preset;
    if (!preset) continue;
    const references = [
        ...preset.heroes.map(hero => ['heroes', hero.heroId]),
        ...preset.heroes.flatMap(hero => hero.artifacts.map(id => ['artifact', id])),
        ...Object.keys(preset.spells).map(id => ['spell', id]),
        ...Object.keys(preset.cheers).map(id => ['cheer', id]),
        ['authority', preset.authority],
    ];
    for (const [category, id] of references) {
        if (!catalog[category]?.[id]) throw new Error(`Missing ${category} ID ${id}`);
    }
}
if (!isDeepStrictEqual(codec.decode(codec.encode(source)), source)) throw new Error('Preset round trip failed');
const root = new URL('../public/data/', import.meta.url);
const { seasonId, modeType, groupId } = source.meta;
if (![seasonId, modeType, groupId].every(Number.isSafeInteger)) throw new Error('Invalid preset IDs');
fs.mkdirSync(new URL('catalogs/', root), { recursive: true });
const targetCatalog = new URL('catalogs/preset.json', root);
const previous = fs.existsSync(targetCatalog) ? JSON.parse(fs.readFileSync(targetCatalog, 'utf8')) : {};
const merged = { ...previous, ...catalog };
for (const key of ['heroes', 'artifact', 'spell', 'authority', 'cheer', 'cardRarity', 'soloEndAuthority', 'cardLimit']) {
    merged[key] = { ...previous[key], ...catalog[key] };
}
// Older exports store hero names alongside their base personality.
merged.heroes = Object.fromEntries(Object.entries(merged.heroes).map(([id, hero]) => {
    const name = typeof hero === 'string' ? hero : hero?.name;
    if (typeof name !== 'string') throw new Error(`Invalid hero name for ID ${id}`);
    return [id, name];
}));
for (const [mode, limits] of Object.entries(catalog.cardLimit ?? {})) {
    merged.cardLimit[mode] = { ...previous.cardLimit?.[mode], ...limits };
}
fs.writeFileSync(targetCatalog, JSON.stringify(merged));
writeCompactRaidJson(new URL(`presets/s${seasonId}-m${modeType}-g${groupId}.json`, root), source);
