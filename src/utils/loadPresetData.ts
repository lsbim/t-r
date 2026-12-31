import type { PresetCatalog, PresetData } from '../types/presetTypes';
import { decodeRaidJson } from './loadRaidJson';

export async function loadPresetData(seasonId: number, modeType: number, groupId: number): Promise<PresetData> {
    const response = await fetch(`/data/presets/s${seasonId}-m${modeType}-g${groupId}.json`);
    if (!response.ok) throw new Error('프리셋 데이터를 불러올 수 없습니다.');
    return decodeRaidJson<PresetData>(await response.json());
}

let catalogPromise: Promise<PresetCatalog> | undefined;
export function loadPresetCatalog(): Promise<PresetCatalog> {
    return catalogPromise ??= fetch('/data/catalogs/preset.json')
        .then(response => {
            if (!response.ok) throw new Error('프리셋 카탈로그를 불러올 수 없습니다.');
            return response.json() as Promise<PresetCatalog>;
        })
        .catch(error => { catalogPromise = undefined; throw error; });
}
