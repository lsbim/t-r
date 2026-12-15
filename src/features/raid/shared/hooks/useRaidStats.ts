import { charInfo } from "@/data/trickcalChar";
import { useRaidData } from "@/hooks/useRaidData";
import { useMemo } from "react";
import { CompositionKey, RaidStatsFile, RaidStatsView, RankCutRatios, RecordMetric, StatsRaidType } from "../types/statTypes";
import { STAT_CONFIG } from "../utils/raidStatConfig";
import { calcAchievementRanks, calcComboDiversity, calcComposition, calcCostumeWear, calcEldainFloor, calcEldainPoolShare, calcEldainShare, calcEssentialChars, calcMetaChange, calcNewCharRates, calcNicheChars, calcRankCutRatio, calcUnusedChars, calcUsageRanks, diffTop1Comp, selectSeasonWindow } from "../utils/raidStats";

const COMPOSITION_KEYS: CompositionKey[] = ["attackType", "role", "race"];

export const useRaidStats = (type: StatsRaidType): RaidStatsView => {
    const { data } = useRaidData<RaidStatsFile>(type, "stats");

    return useMemo(() => {
        const all = data.seasons;
        const seasons = selectSeasonWindow(all);
        // 조회 구간 바로 앞의 비교 기준 시즌 (저장된 시즌이 구간뿐이면 없음)
        const baseline = all.length > seasons.length ? all[all.length - seasons.length - 1] : undefined;

        const compositions = {} as Record<CompositionKey, Record<string, number>[]>;
        COMPOSITION_KEYS.forEach(key => {
            compositions[key] = seasons.map(season => calcComposition(season, charInfo, key));
        });

        const rankCutRatios: Partial<Record<RecordMetric, RankCutRatios[]>> = {};
        STAT_CONFIG[type].metrics.forEach(metric => {
            if (metric === "coin") return;
            rankCutRatios[metric] = seasons.map(season => calcRankCutRatio(season.cuts[metric], metric));
        });

        return {
            seasons,
            metaChanges: selectSeasonWindow(all.map((season, i) => (i === 0 ? null : calcMetaChange(all[i - 1], season)))), essentials: seasons.map(season => calcEssentialChars(season)),
            newChars: calcNewCharRates(seasons, charInfo),
            compositions,
            diversities: seasons.map(season => calcComboDiversity(season)),
            rankCutRatios,
            top1Diffs: selectSeasonWindow(all.map((season, i) => (i === 0 ? null : diffTop1Comp(all[i - 1], season)))),
            unusedChars: seasons.map(season => calcUnusedChars(season, charInfo)),
            eldainShares: seasons.map(season => calcEldainShare(season, charInfo)),
            eldainPoolShare: calcEldainPoolShare(charInfo),
            leastUsedEldain: calcUsageRanks(seasons, charInfo, true, "asc"),
            mostUsedNormal: calcUsageRanks(seasons, charInfo, false, "desc"),
            totalTeams: seasons.reduce((sum, season) => sum + season.userTotalCount, 0),
            achievements: calcAchievementRanks(seasons, charInfo),
            eldainFloors: seasons.map(season => calcEldainFloor(season)),
            nicheChars: calcNicheChars(seasons, charInfo),
            costumeWears: seasons.map(season => calcCostumeWear(season)),
        };
    }, [data, type]);
};