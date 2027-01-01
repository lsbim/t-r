import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { CompactPresetData, PresetContent, PresetIndex } from '@/types/presetCompactTypes';
import { validatePresetDocument } from '@/utils/presetDocument.js';
import { loadPresetCatalog } from '@/utils/loadPresetData';
import { buildPresetStats, type PresetRange } from '@/utils/presetStats';

async function fetchJson(url: string) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('프리셋 데이터를 불러올 수 없습니다.');
    return response.json();
}

export function usePresetPopularGroups(data: CompactPresetData | undefined, range: PresetRange, records: readonly { rank: number }[], useSourceRanks = false) {
    return useMemo(() => {
        if (!data) return [];
        const sourceRecords = useSourceRanks ? data.rows.map(([rank]) => ({ rank })) : records;
        const ranks = new Set(sourceRecords.map(r => r.rank));
        if (range.start > 0 && range.end > 0 && !(range.start === 1 && range.end === 300))
            return sourceRecords.length ? [buildPresetStats(data, range, ranks)] : [];
        return [1, 101, 201].filter(start => sourceRecords.some(r => r.rank >= start && r.rank <= start + 99))
            .map(start => buildPresetStats(data, { start, end: start + 99 }, ranks));
    }, [data, range.start, range.end, records, useSourceRanks]);
}

export function useRaidPresets(content: PresetContent, season: string | undefined, range: PresetRange, records?: readonly { rank: number }[]) {
    const [selection, setSelection] = useState<{ scope: string; group: number } | null>(null);
    const scope = `${content}-${season}`;
    const index = useQuery<PresetIndex>({
        queryKey: ['preset-index'],
        queryFn: () => fetchJson('/data/presets/index.json'),
        staleTime: Infinity,
        retry: false
    });
    const groups = season && /^\d+$/.test(season) ? index.data?.[content]?.[season] ?? [] : [];
    const group = selection?.scope === scope && groups.includes(selection.group) ? selection.group : groups[0];
    const sources = useQuery<Record<string, { season: number | null; mode: number | null; group: number }>>({
        queryKey: ['preset-sources'],
        queryFn: () => fetchJson('/data/presets/source-seasons.json'),
        staleTime: Infinity,
        retry: false
    });
    const source = sources.data?.[`${content}/${season}-g${group}`];
    const sourceMismatch = source?.season != null && source.season !== Number(season);
    const query = useQuery({
        queryKey: ['raid-presets', content, season, group],
        queryFn: async () => validatePresetDocument(await fetchJson(
            `/data/presets/${content}/${season}${group ? `-g${group}` : ''}.json`
        )),
        enabled: group !== undefined && sources.isSuccess,
        staleTime: Infinity,
        retry: false
    });
    const catalog = useQuery({
        queryKey: ['preset-catalog', 'rarity'],
        queryFn: loadPresetCatalog,
        enabled: !!query.data,
        staleTime: Infinity,
        retry: false
    });
    const stats = useMemo(() => query.data
        ? buildPresetStats(query.data, range, records && !sourceMismatch ? new Set(records.map(r => r.rank)) : undefined) : undefined,
    [query.data, range.start, range.end, records, sourceMismatch]);
    return {
        data: query.data,
        catalog: catalog.data,
        stats,
        groups,
        group,
        sourceMismatch,
        source,
        setGroup: (value: number) => setSelection({ scope, group: value }),
        error: season ? index.error ?? sources.error ?? query.error ?? catalog.error : null,
        loading: group !== undefined && (query.isLoading || (!!query.data && catalog.isLoading))
    };
}
