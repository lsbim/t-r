import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRaidCodec, isCompactRaidData } from '../src/utils/raidDataCodec.js';

export const catalogPath = fileURLToPath(new URL('../public/data/catalogs/raid.json', import.meta.url));
let codec;
export function getRaidCodec() {
    return codec ??= createRaidCodec(JSON.parse(fs.readFileSync(catalogPath, 'utf8')));
}
export function readRaidJson(filename) {
    const data = JSON.parse(fs.readFileSync(filename, 'utf8'));
    return isCompactRaidData(data) ? getRaidCodec().decode(data) : data;
}
export function writeCompactRaidJson(filename, data) {
    if (filename instanceof URL) filename = fileURLToPath(filename);
    fs.mkdirSync(path.dirname(filename), { recursive: true });
    // Match normal JSON serialization before turning object fields into tuple slots.
    const jsonData = JSON.parse(JSON.stringify(data));
    const text = JSON.stringify(getRaidCodec().encode(jsonData));
    fs.writeFileSync(filename, text);
    return Buffer.byteLength(text);
}
