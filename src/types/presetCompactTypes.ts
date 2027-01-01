export type HeroPresetTuple = [heroId: number, personality: number, artifactIds: number[]];
export type PresetValues = (number | null)[] | null;
export type PresetRowTuple = [
    rank: number,
    members: number[],
    heroes: HeroPresetTuple[],
    spellValues: PresetValues,
    authorityId: number | null,
    cheerValues: PresetValues
];

// The collector exports this document without a raid codec envelope.
export interface CompactPresetData {
    listUpdatedAt: string;
    listCount: number;
    privateRanks: number[];
    spellIds: number[];
    cheerIds: number[];
    rows: PresetRowTuple[];
}

export type PresetContent = 'clash' | 'clashV2' | 'frontier' | 'deepClash';
export type PresetKind = 'artifact' | 'spell' | 'cheer';
export type PresetIndex = Partial<Record<PresetContent, Record<string, number[]>>>;
