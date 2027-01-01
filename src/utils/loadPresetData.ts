import type { PresetCatalog, PresetData } from '../types/presetTypes';
import { decodeRaidJson } from './loadRaidJson';

export async function loadPresetData(seasonId: number, modeType: number, groupId: number): Promise<PresetData> {
    const response = await fetch(`/data/presets/s${seasonId}-m${modeType}-g${groupId}.json`);
    if (!response.ok) throw new Error('프리셋 데이터를 불러올 수 없습니다.');
    return decodeRaidJson<PresetData>(await response.json());
}

let catalogPromise: Promise<PresetCatalog> | undefined;
export function loadPresetCatalog(): Promise<PresetCatalog> {
    return catalogPromise ??= fetch('/data/catalogs/preset.json?fields=rarity')
        .then(response => {
            if (!response.ok) throw new Error('프리셋 카탈로그를 불러올 수 없습니다.');
            return response.json() as Promise<PresetCatalog>;
        })
        .then(catalog => {
            if (!catalog.cardRarity) throw new Error('카탈로그에 카드 등급 정보가 없습니다.');
            return catalog;
        })
        .catch(error => { catalogPromise = undefined; throw error; });
}
