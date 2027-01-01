import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
after(() => server.close());
const { buildPresetStats, popularHeroCombos, presetRankBuckets } = await server.ssrLoadModule('/src/utils/presetStats.ts');

const data = {
    listUpdatedAt: '2026-12-30T00:00:00Z',
    listCount: 4,
    privateRanks: [2],
    spellIds: [31, 32],
    cheerIds: [41],
    rows: [
        [1, [], [[11, 1, [21, 21]], [12, 2, [21, 22]]], [2, null], 51, [1]],
        [3, [], [[11, 1, [22, 21]]], [0, 1], null, null],
        [4, [], [[11, 1, [21, 22]]], null, 52, [0]]
    ]
};

test('픽 인원과 중복 사용량을 구분한다', () => {
    const stats = buildPresetStats(data, { start: 0, end: 0 });
    const artifact = stats.items.artifact.get(21);
    assert.equal(artifact.ranks.length, 3);
    assert.equal(artifact.total, 5);
    assert.equal(artifact.quantities.get(3), 1);
    assert.equal(artifact.heroes.get(11), 3);
    assert.equal(stats.sample.spell, 2);
    assert.equal(stats.items.spell.get(32).observed, 1);
    assert.equal(stats.authoritySample, 2);
    assert.equal(popularHeroCombos(stats, 11)[0].count, 2);
});

test('순위 범위와 제외 필터 및 10위 구간을 적용한다', () => {
    const stats = buildPresetStats(data, { start: 2, end: 4 }, new Set([3]));
    assert.equal(stats.rows.length, 1);
    assert.equal(stats.items.artifact.get(21).total, 1);
    assert.deepEqual(presetRankBuckets([1, 10, 11, 24], { start: 1, end: 24 }).map(b => b.count), [2, 1, 1]);
});
