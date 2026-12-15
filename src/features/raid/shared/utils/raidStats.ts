import { costumes } from "@/data/costumes";
import { CharInfoType } from "../../../../data/trickcalChar";
import { BaseLine, lineList } from "../../../../types/trickcalTypes";
import { parseResonanceBaseName } from "../../../../utils/resonanceFunction";
import { ComboDiversity, CompositionKey, CostumeWear, EssentialChar, MetaChange, NewCharRate, NicheChars, RaidStatRate, RaidStatSeason, RankCutRatios, RankCuts, RecordMetric, Top1CompDiff, UnusedChars, UsageRank } from "../types/statTypes";
import { METRIC_META, RANK_CUT_RANKS, STAT_SEASON_WINDOW } from "./raidStatConfig";

// 필수 사도로 보는 사용률 기준 %
const ESSENTIAL_THRESHOLD = 90;
// 순위로 보여주는 최대 순위 (사용 횟수, 위업)
const USAGE_RANK_LIMIT = 5;
const ACHIEVEMENT_RANK_LIMIT = 3;
const NICHE_RANK_LIMIT = 3;
// 엘다인 인원 하한으로 보는 랭커 비율 %
const ELDAIN_FLOOR_SHARE = 95;
// 비주류 사도로 보는 통계 기간 합산 편성률 % 미만
const NICHE_TEAM_RATE = 5;

// 사도별 전체 사용 팀 수 (모든 열 합)
const getNameTotals = (rates: RaidStatRate[]): Map<string, number> => {
    const totals = new Map<string, number>();
    for (const { name, count } of rates) {
        totals.set(name, (totals.get(name) ?? 0) + count);
    }
    return totals;
};

// 한 열의 사도별 점유율: 사용 횟수 / 그 열의 사용 횟수 합계
const getLineShares = (rates: RaidStatRate[], line: BaseLine): Map<string, number> => {
    const lineRates = rates.filter(rate => rate.line === line);
    const total = lineRates.reduce((sum, rate) => sum + rate.count, 0);

    const shares = new Map<string, number>();
    if (total === 0) return shares;

    for (const { name, count } of lineRates) {
        shares.set(name, count / total);
    }
    return shares;
};

// 한 열에서 다른 사도로 바뀐 자리의 비율 (%)
// 두 시즌의 사도별 점유율 차이의 절댓값 합을 2로 나눈 값 (0 = 똑같음, 100 = 바뀜)
const calcLineChange = (prevRates: RaidStatRate[], currRates: RaidStatRate[], line: BaseLine): number => {
    const prev = getLineShares(prevRates, line);
    const curr = getLineShares(currRates, line);
    if (prev.size === 0 || curr.size === 0) return 0;

    const names = new Set<string>(Array.from(prev.keys()).concat(Array.from(curr.keys())));
    let diff = 0;
    names.forEach(name => {
        diff += Math.abs((curr.get(name) ?? 0) - (prev.get(name) ?? 0));
    });

    return (diff / 2) * 100;
};

// 메타 변화량: 직전 시즌 대비 사도 자리 교체율 (열별, 전체는 세 열의 평균)
export const calcMetaChange = (prev: RaidStatSeason, curr: RaidStatSeason): MetaChange => {
    const lines = { 전열: 0, 중열: 0, 후열: 0 } as Record<BaseLine, number>;
    lineList.forEach(line => {
        lines[line] = calcLineChange(prev.rates, curr.rates, line);
    });

    const total = lineList.reduce((sum, line) => sum + lines[line], 0) / lineList.length;

    return { total, lines };
};

// 필수 사도: 전체 팀 중 기준 이상(기본 90%) 사용된 사도
export const calcEssentialChars = (season: RaidStatSeason, threshold: number = ESSENTIAL_THRESHOLD): EssentialChar[] => {
    if (season.userTotalCount === 0) return [];

    const result: EssentialChar[] = [];
    getNameTotals(season.rates).forEach((count, name) => {
        const rate = (count / season.userTotalCount) * 100;
        if (rate >= threshold) result.push({ name, rate });
    });

    return result.sort((a, b) => b.rate - a.rate || (a.name < b.name ? -1 : 1));
};

const MS_PER_DAY = 86400000;
const DEFAULT_SEASON_GAP_DAYS = 42;

// 시즌 시작일 간격(일)의 중앙값. 시즌이 1개뿐이면 기본값
const getTypicalSeasonGap = (seasons: RaidStatSeason[]) => {
    const gaps = seasons.slice(1)
        .map((season, i) => Math.round((Date.parse(season.startDate) - Date.parse(seasons[i].startDate)) / MS_PER_DAY))
        .sort((a, b) => a - b);

    return gaps.length === 0 ? DEFAULT_SEASON_GAP_DAYS : gaps[Math.floor(gaps.length / 2)];
};

// YYYY-MM-DD에서 days일 전 날짜 (문자열 비교용)
const subtractDays = (date: string, days: number) =>
    new Date(Date.parse(date) - days * MS_PER_DAY).toISOString().slice(0, 10);


// 신캐 출전율: 구간 첫 시즌 시작일보다 한 시즌 주기 앞까지 출시된 사도의 시즌별 사용률(%)
export const calcNewCharRates = (seasons: RaidStatSeason[], info: CharInfoType): NewCharRate[] => {
    if (seasons.length === 0) return [];

    const newSince = subtractDays(seasons[0].startDate, getTypicalSeasonGap(seasons));
    // 이하 nameTotals, result, forEach, sort는 기존 그대로
    const nameTotals = seasons.map(season => getNameTotals(season.rates));
    const result: NewCharRate[] = [];

    Object.keys(info).forEach(name => {
        if (parseResonanceBaseName(name)) return; // 공명 사도의 성격 변형은 본체와 별개 행으로 만들지 않음

        const { birthdate } = info[name];
        if (birthdate <= newSince) return;

        // 시즌별 사용 팀 수 (시즌 시작 뒤에 출시됐으면 null)
        const counts = seasons.map((season, i) =>
            birthdate > season.startDate ? null : (nameTotals[i].get(name) ?? 0)
        );
        const rates = counts.map((count, i) => {
            if (count === null) return null;

            return seasons[i].userTotalCount === 0 ? 0 : (count / seasons[i].userTotalCount) * 100;
        });

        if (rates.some(rate => rate !== null)) {
            result.push({ name, birthdate, rates, counts });
        }
    });

    return result.sort((a, b) =>
        a.birthdate < b.birthdate ? -1 : a.birthdate > b.birthdate ? 1 : a.name < b.name ? -1 : 1
    );
};

// 사용되지 않은 사도: 시즌 시작 전까지 출시된 사도 중 해당 시즌 팀 편성에 한 번도 나오지 않은 사도의 수와 비율
export const calcUnusedChars = (season: RaidStatSeason, info: CharInfoType): UnusedChars => {
    const usedNames = new Set<string>();
    season.rates.forEach(({ name, count }) => {
        if (count > 0) usedNames.add(name);
    });

    let total = 0;
    let unused = 0;
    Object.keys(info).forEach(name => {
        if (parseResonanceBaseName(name)) return; // 공명 사도 파생 성격 제외
        if (info[name].birthdate > season.startDate) return;

        total++;
        if (!usedNames.has(name)) unused++;
    });

    return { unused, total, rate: total === 0 ? 0 : (unused / total) * 100 };
};

// 엘다인 점유(%): 모든 팀의 사도 자리 중 엘다인 사도가 차지한 비율
// 사도 정보가 없는 이름은 제외
export const calcEldainShare = (season: RaidStatSeason, info: CharInfoType): number => {
    let total = 0;
    let eldain = 0;

    for (const { name, count } of season.rates) {
        if (!info[name]) continue;

        total += count;
        if (info[name].eldain) eldain += count;
    }

    return total === 0 ? 0 : (eldain / total) * 100;
};

// 전체 사도 중 엘다인 사도의 비율(%)
export const calcEldainPoolShare = (info: CharInfoType): number => {
    const names = Object.keys(info).filter(name => !parseResonanceBaseName(name));
    if (names.length === 0) return 0;

    return (names.filter(name => info[name].eldain).length / names.length) * 100;
};

// 횟수가 같으면 공동 순위로 이름을 모두 담고, 다음 순위는 공동 인원만큼 건너뛰며 RANK_LIMIT위까지 담음
// sorted: 횟수 순으로 정렬된 목록
const toRanks = (sorted: { name: string; count: number }[], limit: number): UsageRank[] => {
    const ranks: UsageRank[] = [];
    let index = 0;
    while (index < sorted.length && index < limit) {
        const { count } = sorted[index];
        const names = sorted.filter(item => item.count === count).map(item => item.name);

        ranks.push({ rank: index + 1, names, count });
        index += names.length;
    }

    return ranks;
};

// 통계 기간 동안 팀 편성 횟수 순위 (엘다인 여부별, asc: 적게 쓰인 순 / desc: 많이 쓰인 순)
// 같은 횟수는 공동 순위로 이름을 모두 담고, 다음 순위는 공동 인원만큼 건너뜀
// 통계 기간 첫 시즌 시작 전에 출시된 사도만 대상 (중간에 출시된 사도는 편성될 기회가 적어 제외)
export const calcUsageRanks = (seasons: RaidStatSeason[], info: CharInfoType, eldain: boolean, order: "asc" | "desc"): UsageRank[] => {
    const counts = new Map<string, number>();
    seasons.forEach(season => {
        season.rates.forEach(({ name, count }) => {
            counts.set(name, (counts.get(name) ?? 0) + count);
        });
    });

    const targets = Object.keys(info)
        .filter(name => !parseResonanceBaseName(name))
        .filter(name => info[name].birthdate <= seasons[0].startDate)
        .filter(name => (info[name].eldain ?? false) === eldain)
        .map(name => ({ name, count: counts.get(name) ?? 0 }))
        .sort((a, b) => (order === "asc" ? a.count - b.count : b.count - a.count));

    return toRanks(targets, USAGE_RANK_LIMIT);
};

// 통계 기간 내 위업 횟수 순위
// 위업이 같으면 공동 순위, 위업 0개 사도는 제외
export const calcAchievementRanks = (seasons: RaidStatSeason[], info: CharInfoType): Record<BaseLine, UsageRank[]> => {
    // 사도별 위업 수와 마지막으로 위업을 한 시즌의 순서(통계 기간 안에서의 인덱스)
    const achievements: Record<BaseLine, Map<string, { count: number; last: number }>> = {
        전열: new Map(),
        중열: new Map(),
        후열: new Map(),
    };

    seasons.forEach((season, index) => {
        const totals = getNameTotals(season.rates);

        lineList.forEach(line => {
            // 열 그룹의 편성 횟수: 고유 열 사도는 전체 편성 횟수, 모든열 사도는 그 열에 배치된 횟수
            const group: { name: string; count: number }[] = [];
            totals.forEach((total, name) => {
                if (info[name]?.line === line) {
                    group.push({ name, count: total });
                } else if (info[name]?.line === "모든열") {
                    const placed = season.rates
                        .filter(rate => rate.name === name && rate.line === line)
                        .reduce((sum, rate) => sum + rate.count, 0);
                    if (placed > 0) group.push({ name, count: placed });
                }
            });
            if (group.length === 0) return;

            const top = Math.max(...group.map(item => item.count));
            group.filter(item => item.count === top).forEach(({ name }) => {
                achievements[line].set(name, { count: (achievements[line].get(name)?.count ?? 0) + 1, last: index });
            });
        });
    });

    const ranks = { 전열: [], 중열: [], 후열: [] } as Record<BaseLine, UsageRank[]>;
    lineList.forEach(line => {
        const sorted = Array.from(achievements[line], ([name, { count, last }]) => ({ name, count, last }))
            .sort((a, b) => b.count - a.count || b.last - a.last || a.name.localeCompare(b.name, "ko"));
        ranks[line] = toRanks(sorted, ACHIEVEMENT_RANK_LIMIT);
    });

    return ranks;
};

// 사도 구성 비율(%): 모든 팀의 사도 중 속성(공격 타입/역할/종족)별 비율. 합계는 100
// 사도 정보가 없는 이름은 제외
export const calcComposition = (
    season: RaidStatSeason,
    info: CharInfoType,
    key: CompositionKey
): Record<string, number> => {
    const counts = new Map<string, number>();
    let total = 0;

    for (const { name, count } of season.rates) {
        const value = info[name]?.[key];
        if (!value) continue;

        counts.set(value, (counts.get(value) ?? 0) + count);
        total += count;
    }

    const result: Record<string, number> = {};
    if (total === 0) return result;

    counts.forEach((count, value) => {
        result[value] = (count / total) * 100;
    });

    return result;
};

// 조합 다양성: 조합별 사용 팀 수(comboCounts)로 고유 조합 수, 1위 조합 점유율 계산
export const calcComboDiversity = (season: RaidStatSeason): ComboDiversity => {
    const total = season.comboCounts.reduce((sum, count) => sum + count, 0);
    if (total === 0) return { uniqueCount: 0, top1Share: 0 };

    return {
        uniqueCount: season.comboCounts.length,
        top1Share: (Math.max(...season.comboCounts) / total) * 100,
    };
};

// 순위 컷별 1위 대비 비율
export const calcRankCutRatio = (cuts: RankCuts | undefined, metric: RecordMetric): RankCutRatios => {
    const base = cuts?.[1];
    const multiplier = METRIC_META[metric].ratioUnit === "%" ? 100 : 1;

    const ratios: RankCutRatios = {};
    RANK_CUT_RANKS.forEach(rank => {
        if (rank === 1) return;

        const value = cuts?.[rank] ?? null;
        ratios[rank] = base && value !== null ? (value / base) * multiplier : null;
    });

    return ratios;
};

// 1위 조합의 직전 시즌 대비 변화 (새로 들어온/빠진/유지된 사도)
export const diffTop1Comp = (prev: RaidStatSeason, curr: RaidStatSeason): Top1CompDiff | null => {
    if (!Array.isArray(prev.top1Arr) || !Array.isArray(curr.top1Arr)) return null;

    const prevSet = new Set(prev.top1Arr);
    const currSet = new Set(curr.top1Arr);

    return {
        added: curr.top1Arr.filter(name => !prevSet.has(name)),
        removed: prev.top1Arr.filter(name => !currSet.has(name)),
        kept: curr.top1Arr.filter(name => prevSet.has(name)),
    };
};

// 팀당 엘다인 인원 하한: in300의 95%가 이 인원 이상 편성함
export const calcEldainFloor = (season: RaidStatSeason): number => {
    const total = season.eldainDist.reduce((sum, teams) => sum + teams, 0);
    if (total === 0) return 0;

    let floor = 0;
    let below = 0; // 해당 인원 미만인 팀 수
    season.eldainDist.forEach((teams, count) => {
        if (below <= total * (1 - ELDAIN_FLOOR_SHARE / 100)) floor = count;
        below += teams;
    });

    return floor;
};

// 사복 착용 현황
export const calcCostumeWear = (season: RaidStatSeason): CostumeWear | null => {
    if (!season.skinCounts) return null;

    const slots = season.rates.reduce((sum, { count }) => sum + count, 0);
    if (slots === 0) return null;

    const costumeMap = new Map(costumes.map(costume => [costume.cosName, costume]));

    let prettyWorn = 0;
    let normalWorn = 0;
    Object.keys(season.skinCounts).forEach(skin => {
        const count = season.skinCounts?.[skin] ?? 0;
        const cosName = skin === "아이돌" ? "[아이돌: N.Y.A.N.Y.A]" : skin;

        if (costumeMap.get(cosName)?.lvl === "pretty") prettyWorn += count;
        else normalWorn += count;
    });

    // 시즌 시작 전까지 꼬까옷이 출시된 사도가 편성된 자리
    const prettyOwners = new Set(costumes
        .filter(costume => costume.lvl === "pretty" && costume.launchDate <= season.startDate)
        .map(costume => costume.charName));
    const ownerSlots = season.rates
        .filter(({ name }) => prettyOwners.has(name))
        .reduce((sum, { count }) => sum + count, 0);

    return {
        pretty: (prettyWorn / slots) * 100,
        normal: (normalWorn / slots) * 100,
        none: ((slots - prettyWorn - normalWorn) / slots) * 100,
        prettyOwnerRate: ownerSlots === 0 ? null : (prettyWorn / ownerSlots) * 100,
    };
};

// 꾸준히 선택받는 열별 비주류 사도
// 통계 기간 첫 시즌 시작 전에 출시된 사도만 대상이고, 한 시즌에 한 팀만 써도 편성된 시즌으로 셈
export const calcNicheChars = (seasons: RaidStatSeason[], info: CharInfoType): NicheChars => {
    const totalTeams = seasons.reduce((sum, season) => sum + season.userTotalCount, 0);

    const teams = new Map<string, number>(); // 통계 기간 합산 편성 팀 수
    const appeared: Record<BaseLine, Map<string, number>> = { // 열별로 편성된 시즌 수
        전열: new Map(),
        중열: new Map(),
        후열: new Map(),
    };
    seasons.forEach(season => {
        getNameTotals(season.rates).forEach((count, name) => {
            teams.set(name, (teams.get(name) ?? 0) + count);
        });

        lineList.forEach(line => {
            const names = new Set(season.rates
                .filter(rate => rate.line === line && rate.count > 0)
                .map(rate => rate.name));
            names.forEach(name => appeared[line].set(name, (appeared[line].get(name) ?? 0) + 1));
        });
    });

    const niches = new Set(Object.keys(info)
        .filter(name => !parseResonanceBaseName(name))
        .filter(name => info[name].birthdate <= seasons[0].startDate)
        .filter(name => {
            const used = teams.get(name) ?? 0;
            return used > 0 && (used / totalTeams) * 100 < NICHE_TEAM_RATE;
        }));

    const ranks = {} as Record<BaseLine, UsageRank[]>;
    lineList.forEach(line => {
        const targets = Array.from(appeared[line], ([name, count]) => ({ name, count }))
            .filter(({ name }) => niches.has(name))
            .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ko"));

        // 공동 순위 포함 3위까지
        const counts = Array.from(new Set(targets.map(({ count }) => count))).slice(0, NICHE_RANK_LIMIT);
        ranks[line] = counts.map((count, index) => ({
            rank: index + 1,
            names: targets.filter(target => target.count === count).map(target => target.name),
            count,
        }));
    });

    const teamsByName: Record<string, number> = {};
    niches.forEach(name => {
        teamsByName[name] = teams.get(name) ?? 0;
    });

    return { ranks, teams: teamsByName };
};

// 최근 N시즌만 남김
export const selectSeasonWindow = <T>(seasons: T[], size: number = STAT_SEASON_WINDOW): T[] =>
    seasons.slice(-size);

// 새 최고 단계가 시작된 시즌의 인덱스와 난이도
export const getDifficultyChanges = (seasons: RaidStatSeason[]) => {

    return seasons
        .map((season, index) => ({ index, level: season.maxLvl }))
        .filter((season, index, all) =>
            index === 0 || season.level !== all[index - 1].level
        );
}