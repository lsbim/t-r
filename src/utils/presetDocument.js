// Shared by the browser and the preset registration script.
export function validatePresetDocument(doc) {
    const fail = message => { throw new Error(message); };
    const int = value => Number.isSafeInteger(value);
    const id = value => int(value) && value > 0;
    const array = value => Array.isArray(value);
    if (!doc || !Number.isFinite(Date.parse(doc.listUpdatedAt)) || !int(doc.listCount) || doc.listCount < 0)
        fail('프리셋 목록 메타데이터가 올바르지 않습니다.');
    if (!array(doc.privateRanks) || !array(doc.spellIds) || !array(doc.cheerIds) || !array(doc.rows))
        fail('프리셋 배열이 올바르지 않습니다.');
    for (const ids of [doc.spellIds, doc.cheerIds])
        if (!ids.every(id) || new Set(ids).size !== ids.length) fail('카드 ID가 잘못되었거나 중복됩니다.');
    const ranks = new Set();
    const rank = value => {
        if (!id(value) || ranks.has(value)) fail('순위가 잘못되었거나 중복됩니다.');
        ranks.add(value);
    };
    doc.privateRanks.forEach(rank);
    for (const row of doc.rows) {
        if (!array(row) || row.length !== 6) fail('순위 튜플 길이가 올바르지 않습니다.');
        const [r, members, heroes, spells, authority, cheers] = row;
        rank(r);
        if (!array(members) || !members.every(id) || !array(heroes)) fail('사도 편성 정보가 올바르지 않습니다.');
        for (const hero of heroes)
            if (!array(hero) || hero.length !== 3 || !id(hero[0]) || !int(hero[1])
                || !array(hero[2]) || !hero[2].every(id)) fail('사도 튜플이 올바르지 않습니다.');
        for (const [values, ids] of [[spells, doc.spellIds], [cheers, doc.cheerIds]]) {
            if (values !== null && (!array(values) || values.length !== ids.length
                || !values.every(v => v === null || (int(v) && v >= 0)))) fail('카드 값 배열이 올바르지 않습니다.');
        }
        if (authority !== null && !id(authority)) fail('권능 ID가 올바르지 않습니다.');
    }
    if (ranks.size !== doc.listCount) fail('공개·비공개 인원과 전체 인원이 일치하지 않습니다.');
    return doc;
}
