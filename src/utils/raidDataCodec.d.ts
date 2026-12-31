import type { CompactRaidData, RaidTextCatalog } from '../types/raidCompactTypes';

export class UnknownRaidTextError extends Error {}
export function isCompactRaidData(value: unknown): value is CompactRaidData;
export function createRaidCodec(catalog: RaidTextCatalog): {
    encode(data: unknown): CompactRaidData;
    decode(data: unknown): unknown;
    collect(data: unknown): void;
};
