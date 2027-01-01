import type { CompactPresetData, PresetKind, PresetRowTuple } from '@/types/presetCompactTypes';
import type { PresetCatalog } from '@/types/presetTypes';
import { parseResonanceBaseName } from '@/utils/resonanceFunction';

export interface PresetRange { start: number; end: number }
export interface PresetItemStat {
    id: number;
    ranks: number[];
    total: number;
    observed: number;
    quantities: Map<number, number>;
    heroes: Map<number, number>;
}

export interface PresetStats {
    rows: PresetRowTuple[];
    range: PresetRange;
    sample: Record<PresetKind, number>;
    items: Record<PresetKind, Map<number, PresetItemStat>>;
    authorities: Map<number, number>;
    authoritySample: number;
    heroCombos: Map<number, Map<string, number>>;
    heroSamples: Map<number, number>;
}

const newItems = () => new Map<number, PresetItemStat>();

export function buildPresetStats(data: CompactPresetData, range: PresetRange, allowedRanks?: ReadonlySet<number>): PresetStats {
    const start = range.start > 0 ? range.start : 1;
    const end = range.end > 0 ? range.end : data.listCount;
    const rows = data.rows.filter(([rank]) => rank >= start && rank <= end && (!allowedRanks || allowedRanks.has(rank)));
    const sample = { artifact: rows.length, spell: 0, cheer: 0 };
    const items = { artifact: newItems(), spell: newItems(), cheer: newItems() };
    const authorities = new Map<number, number>();
    const heroCombos = new Map<number, Map<string, number>>();
    const heroSamples = new Map<number, number>();
    let authoritySample = 0;
    const add = (kind: PresetKind, id: number, value: number, rank: number, heroes: number[] = []) => {
        let stat = items[kind].get(id);
        if (!stat) {
            stat = { id, ranks: [], total: 0, observed: 0, quantities: new Map(), heroes: new Map() };
            items[kind].set(id, stat);
        }
        stat.ranks.push(rank);
        stat.total += value;
        stat.quantities.set(value, (stat.quantities.get(value) ?? 0) + 1);
        for (const hero of new Set(heroes)) stat.heroes.set(hero, (stat.heroes.get(hero) ?? 0) + 1);
    };
    const observations = { spell: new Map<number, number>(), cheer: new Map<number, number>() };
    for (const [rank, , heroes, spells, authority, cheers] of rows) {
        const artifacts = new Map<number, number[]>();
        for (const [hero, , ids] of heroes) {
            heroSamples.set(hero, (heroSamples.get(hero) ?? 0) + 1);
            const key = [...ids].sort((a, b) => a - b).join(',');
            const combos = heroCombos.get(hero) ?? new Map<string, number>();
            combos.set(key, (combos.get(key) ?? 0) + 1);
            heroCombos.set(hero, combos);
            for (const id of ids) artifacts.set(id, [...(artifacts.get(id) ?? []), hero]);
        }
        for (const [id, usedBy] of artifacts) add('artifact', id, usedBy.length, rank, usedBy);
        for (const [kind, ids, values] of [
            ['spell', data.spellIds, spells], ['cheer', data.cheerIds, cheers]
        ] as const) {
            if (values === null) continue;
            sample[kind]++;
            values.forEach((value, i) => {
                if (value === null || ids[i] === undefined) return;
                const id = ids[i];
                observations[kind].set(id, (observations[kind].get(id) ?? 0) + 1);
                if (value > 0) add(kind, id, value, rank);
            });
        }
        if (authority !== null) {
            authoritySample++;
            authorities.set(authority, (authorities.get(authority) ?? 0) + 1);
        }
    }
    for (const stat of items.artifact.values()) stat.observed = rows.length;
    for (const kind of ['spell', 'cheer'] as const)
        for (const stat of items[kind].values()) stat.observed = observations[kind].get(stat.id) ?? 0;
    return { rows, range: { start, end }, sample, items, authorities, authoritySample, heroCombos, heroSamples };
}

export function presetHeroId(name: string, catalog: PresetCatalog): number | undefined {
    const base = parseResonanceBaseName(name)?.baseName ?? name;
    const entry = Object.entries(catalog.heroes).find(([, value]) => value === name)
        ?? Object.entries(catalog.heroes).find(([, value]) => value === base);
    return entry ? Number(entry[0]) : undefined;
}

export function popularHeroCombos(stats: PresetStats, hero: number): { ids: number[]; count: number }[] {
    return [...(stats.heroCombos.get(hero) ?? [])]
        .filter(([key]) => key.length > 0)
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([key, count]) => ({ ids: key.split(',').map(Number), count }));
}

export function presetHeroComboKey(name: string, catalog: PresetCatalog, stats: PresetStats): string | undefined {
    const id = presetHeroId(name, catalog);
    if (id === undefined) return undefined;
    const combo = popularHeroCombos(stats, id)[0];
    return combo ? combo.ids.join(',') : undefined;
}

export function presetRankBuckets(ranks: number[], range: PresetRange) {
    const buckets = Array.from({ length: Math.ceil((range.end - range.start + 1) / 10) }, (_, i) => {
        const startRank = range.start + i * 10;
        return { startRank, label: `${startRank}~${Math.min(startRank + 9, range.end)}`, count: 0 };
    });
    for (const rank of ranks) {
        const bucket = buckets[Math.floor((rank - range.start) / 10)];
        if (bucket) bucket.count++;
    }
    return buckets;
}
