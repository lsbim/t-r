import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePresetDocument } from '../src/utils/presetDocument.js';

const fixture = () => ({
    listUpdatedAt: '2026-12-30T00:00:00Z',
    listCount: 3,
    privateRanks: [2],
    spellIds: [31001, 31002],
    cheerIds: [41001],
    rows: [
        [1, [10011], [[10011, 1, [21001, 21001]]], [2, null], 51001, [1]],
        [3, [10016], [[10016, 2, []]], null, null, null]
    ]
});

test('공개 및 비공개 순위와 미기록 값, 중복 장수를 보존한다', () => {
    const data = fixture();
    assert.equal(validatePresetDocument(data), data);
    assert.equal(data.rows[0][2][0][2].length, 2);
    assert.equal(data.rows[0][3][1], null);
});

test('순위 중복과 누락을 거부한다', () => {
    const duplicate = fixture();
    duplicate.privateRanks = [1];
    assert.throws(() => validatePresetDocument(duplicate));
    const missing = fixture();
    missing.rows.pop();
    assert.throws(() => validatePresetDocument(missing));
});

test('카드 배열 길이와 음수 수량을 검증한다', () => {
    const length = fixture();
    length.rows[0][3] = [1];
    assert.throws(() => validatePresetDocument(length));
    const negative = fixture();
    negative.rows[0][5] = [-1];
    assert.throws(() => validatePresetDocument(negative));
});
