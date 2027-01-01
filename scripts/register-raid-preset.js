import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validatePresetDocument } from '../src/utils/presetDocument.js';

const root = fileURLToPath(new URL('../public/data/presets/', import.meta.url));
const contents = ['clash', 'clashV2', 'frontier', 'deepClash'];
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = (file, value) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(value));
};
const target = (content, season, group) => path.join(root, content, `${season}${group ? `-g${group}` : ''}.json`);

function compact(source, content) {
    const m = source.meta;
    if (!m || m.mixedMeta || m.stoppedEarly || m.failed?.length || !Array.isArray(source.rows)
        || source.rows.length !== m.listCount) throw new Error('완료된 단일 수집본만 변환할 수 있습니다.');
    const rows = source.rows.filter(row => row.status !== 'private');
    if (rows.some(row => row.status !== 'ok' || !row.preset)) throw new Error('미완료 행이 있습니다.');
    const ids = field => [...new Set(rows.flatMap(row => Object.keys(row.preset[field] ?? {}).map(Number)))].sort((a, b) => a - b);
    const spellIds = ids('spells');
    const cheerIds = content === 'frontier' ? ids('cheers') : [];
    const values = (map, keys) => map == null ? null : keys.map(id => map[id] ?? null);
    return validatePresetDocument({
        listUpdatedAt: m.listUpdatedAt,
        listCount: m.listCount,
        privateRanks: source.rows.filter(row => row.status === 'private').map(row => row.rank).sort((a, b) => a - b),
        spellIds, cheerIds,
        rows: rows.sort((a, b) => a.rank - b.rank).map(({ rank, members, preset: p }) => [
            rank, members, p.heroes.map(h => [h.heroId, h.personality, h.artifacts]),
            values(p.spells, spellIds), content === 'frontier' ? p.authority ?? null : null,
            content === 'frontier' ? values(p.cheers, cheerIds) : null
        ])
    });
}

fs.mkdirSync(root, { recursive: true });
const [arg, input, contentArg, seasonArg] = process.argv.slice(2);
const sourceFile = path.join(root, 'source-seasons.json');
const sources = fs.existsSync(sourceFile) ? read(sourceFile) : {};
if (arg === '--raw') {
    if (!input || !contents.includes(contentArg) || !/^[1-9]\d*$/.test(seasonArg ?? '') || Number(seasonArg) >= 10000)
        throw new Error('--raw 파일 콘텐츠 정규시즌 형식으로 실행하세요.');
    const source = read(input);
    const group = source.meta?.groupId;
    if (!Number.isSafeInteger(group) || group < 0) throw new Error('그룹 ID가 올바르지 않습니다.');
    const doc = compact(source, contentArg);
    write(target(contentArg, seasonArg, group), doc);
    sources[`${contentArg}/${seasonArg}-g${group}`] = {
        season: source.meta.seasonId, mode: source.meta.modeType, group
    };
    write(sourceFile, sources);
} else if (arg && arg !== '--index') {
    const match = path.basename(arg).match(/^presets-(clash|clashV2|frontier|deepClash)-([1-9]\d*)-g(0|[1-9]\d*)\.json$/);
    if (!match || Number(match[2]) >= 10000) throw new Error('정규 시즌 프리셋 파일명을 확인하세요.');
    write(target(match[1], match[2], Number(match[3])), validatePresetDocument(read(arg)));
    delete sources[`${match[1]}/${match[2]}-g${Number(match[3])}`];
    write(sourceFile, sources);
}

const index = {};
for (const content of contents) {
    const dir = path.join(root, content);
    if (!fs.existsSync(dir)) continue;
    for (const filename of fs.readdirSync(dir).sort()) {
        const match = filename.match(/^([1-9]\d*)(?:-g([1-9]\d*))?\.json$/);
        if (!match) continue;
        if (Number(match[1]) >= 10000) throw new Error('베타 시즌은 등록할 수 없습니다.');
        validatePresetDocument(read(path.join(dir, filename)));
        const seasons = index[content] ??= {};
        (seasons[match[1]] ??= []).push(Number(match[2] ?? 0));
    }
    if (index[content]) for (const groups of Object.values(index[content])) groups.sort((a, b) => a - b);
}
write(path.join(root, 'index.json'), index);
console.log('프리셋 목록을 갱신했습니다.');
