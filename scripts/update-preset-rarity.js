import fs from 'node:fs';

const input = process.argv[2];
if (!input) throw new Error('원본 트릭컬 데이터 경로를 입력하세요.');
const source = JSON.parse(fs.readFileSync(input, 'utf8').replace(/^\uFEFF/, '')).data.data.cardInfo;
const catalogFile = new URL('../public/data/catalogs/preset.json', import.meta.url);
const catalog = JSON.parse(fs.readFileSync(catalogFile, 'utf8'));
const rarity = { ...catalog.cardRarity };
for (const kind of ['artifact', 'spell', 'authority', 'cheer']) {
    for (const id of Object.keys(catalog[kind])) {
        const value = source[kind]?.[id]?.rarity;
        if (!Number.isSafeInteger(value) || value < 1 || value > 5)
            throw new Error(`${kind} ${id} 등급을 확인할 수 없습니다.`);
        rarity[id] = value;
    }
}
catalog.cardRarity = rarity;
fs.writeFileSync(catalogFile, JSON.stringify(catalog));
console.log(`카드 등급 ${Object.keys(rarity).length}개를 저장했습니다.`);
