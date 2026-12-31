export type RaidJsonValue = string | number | boolean | null | RaidJsonValue[] | { [key: string]: RaidJsonValue };

export interface RaidTextCatalog {
    version: 1;
    texts: string[];
}

export interface CompactRaidData {
    format: 'raid-tuples';
    version: 1;
    payload: RaidJsonValue;
}
