export interface PresetHero {
    heroId: number;
    personality: number;
    artifacts: number[];
}

export interface PresetBuild {
    heroes: PresetHero[];
    authority: number;
    spells: Record<string, number>;
    cheers: Record<string, number>;
    createdAt: string | null;
    updatedAt: string | null;
}

export interface PresetRow {
    rank: number;
    members: number[];
    presetString: string | null;
    status: string;
    preset: PresetBuild | null;
}

export interface PresetData {
    meta: {
        seasonId: number;
        modeType: number;
        groupId: number;
        mixedMeta: boolean;
        stoppedEarly: unknown;
        fetchedAt: string;
        listUpdatedAt: string;
        listCount: number;
        publicCount: number;
        privateCount: number;
        savedCount: number;
        failed: unknown[];
    };
    rows: PresetRow[];
}

export interface PresetCatalog {
    version: number;
    locale: string;
    heroes: Record<string, string>;
    artifact: Record<string, string>;
    spell: Record<string, string>;
    authority: Record<string, string>;
    cheer: Record<string, string>;
    cardRarity: Record<string, number>;
    soloEndAuthority: Record<string, number[]>;
    cardLimit: Record<string, Record<string, number>>;
}
