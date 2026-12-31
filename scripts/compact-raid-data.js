import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { createRaidCodec, isCompactRaidData } from '../src/utils/raidDataCodec.js';
import { catalogPath } from './raid-data-io.js';

// Append new IDs and compact numeric seasons and generated summaries.
// Run with --write to persist. Existing IDs are never renumbered.
const root = new URL('../public/data/', import.meta.url);
const catalog = fs.existsSync(catalogPath)
    ? JSON.parse(fs.readFileSync(catalogPath, 'utf8'))
    : { version: 1, texts: [] };
const codec = createRaidCodec(catalog);
const entries = [];
for (const dir of ['clash', 'clash_v2', 'frontier', 'deepClash']) {
    const folder = new URL(`${dir}/`, root);
    for (const name of fs.readdirSync(folder)) {
        if (!/^(\d+|summaries|stats)\.json$/.test(name)) continue;
        entries.push(new URL(name, folder));
    }
}
entries.push(new URL('latest.json', root));
const source = entries.map(url => {
    const data = JSON.parse(fs.readFileSync(url, 'utf8'));
    return { url, data: isCompactRaidData(data) ? codec.decode(data) : data };
});
for (const { data } of source) codec.collect(data);
let before = 0, after = 0;
const output = source.map(({ url, data }) => {
    const external = data.type === 'external';
    const encoded = external ? data : codec.encode(data);
    const restored = external ? encoded : codec.decode(encoded);
    if (!isDeepStrictEqual(data, restored)) throw new Error(`Round trip failed: ${url}`);
    const text = JSON.stringify(encoded);
    before += fs.statSync(url).size;
    after += Buffer.byteLength(text);
    return { url, text };
});
if (process.argv.includes('--write')) {
    fs.mkdirSync(path.dirname(catalogPath), { recursive: true });
    fs.writeFileSync(catalogPath, JSON.stringify(catalog));
    for (const { url, text } of output) fs.writeFileSync(url, text);
}
console.log(`${output.length} files, ${before} -> ${after} bytes (catalog ${Buffer.byteLength(JSON.stringify(catalog))} bytes)${process.argv.includes('--write') ? ' written' : ' dry run'}`);
