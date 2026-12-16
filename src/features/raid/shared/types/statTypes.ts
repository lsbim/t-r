import { AllLine, BaseLine, Personality, TrickcalRaidEn } from "../../../../types/trickcalTypes";

export type StatsRaidType = Exclude<TrickcalRaidEn, "deepClash">;

export interface PickRankData {
    name: string;
    rates: number[];
    weightScore: number;
}
export type PickRank = {
    [k in BaseLine]: PickRankData[]
}

export type SelectChara = {
    name: string;
    line: AllLine
}

// ------------- 통계 페이지용 -----------------

// 순위별 기록 차트에서 비교하는 기록 지표(클리어 시간, 점수, 실체의 코인)
export type RecordMetric = "duration" | "score" | "coin";

// 순위별 기록으로 뽑는 순위 컷
export type RankCutRank = 1 | 10 | 100 | 300;

// 순위 컷별 기록 값(해당 순위 기록이 없으면 null)
export type RankCuts = Record<RankCutRank, number | null>;

// 시즌의 열별 사도 사용 횟수 (공명 사도는 본체명으로 통합)
export interface RaidStatRate {
    name: string;
    line: BaseLine;
    count: number;
}

export interface RaidStatSeason {
    season: number;
    name: string;
    startDate: string;
    endDate: string;
    personality?: Personality;
    maxLvl: number | string;
    userTotalCount: number;
    rates: RaidStatRate[];
    cuts: Partial<Record<RecordMetric, RankCuts>>;
    /** 코인 중앙값: 1~10위, 11~100위, 101~300위 순서 */
    coinMedians?: [number | null, number | null, number | null];
    comboCounts: number[];
    /** 엘다인 인원 분포: 인덱스 = 엘다인 인원, 값 = 팀 수 */
    eldainDist: number[];
    top1Arr: string[]; // 1위의 조합
    skinCounts?: Record<string, number>;
}

// stats.json
export interface RaidStatsFile {
    seasons: RaidStatSeason[];
}

// 기록 지표 메타
export interface RecordMetricMeta {
    label: string;
    better: "lower" | "higher"; // lower: 작을수록 좋음(시간)
    ratioUnit: "배" | "%";
}

// 콘텐츠별 통계 설정
export interface RaidStatConfig {
    shortLabel: string;
    path: string;
    metrics: RecordMetric[];
}

// ----------------------------- 통계 계산 결과 -----------------

// 메타 변화량 (%): 직전 시즌과 비교해 다른 사도로 바뀐 자리의 비율
export interface MetaChange {
    total: number; // 세 열의 평균
    lines: Record<BaseLine, number>;
}

// 필수 사도 (기준 이상 사용된 사도)
export interface EssentialChar {
    name: string;
    rate: number; // 사용률 %
}

// 사용되지 않은 사도: 시즌 시작 전까지 출시된 사도 중 해당 시즌 팀 편성에 한 번도 나오지 않은 사도
export interface UnusedChars {
    unused: number; // 사용되지 않은 사도 수
    total: number; // 비교 대상 사도 수 (시즌 시작 전까지 출시)
    rate: number; // 사용되지 않은 사도 비율 (%)
}

// 통계 기간 동안 팀 편성 횟수, 업적 순위
export interface UsageRank {
    rank: number; // 공동 순위는 같은 값, 다음 순위는 공동 인원만큼 건너뜀
    names: string[]; // 같은 순위의 사도
    count: number; // 팀 편성 횟수
}

// 사도 구성 비율 속성 (공격 타입/역할/종족)
export type CompositionKey = "attackType" | "role" | "race";

// 조합 다양성
export interface ComboDiversity {
    uniqueCount: number; // 고유 조합 수
    top1Share: number; // 가장 많이 쓰인 조합의 점유율 (%)
}

// 순위 컷별 1위 대비 비율 (1위는 기준이라 제외, 기록이 없으면 null)
export type RankCutRatios = Partial<Record<RankCutRank, number | null>>;

// 1위 조합의 직전 시즌 대비 변화
export interface Top1CompDiff {
    added: string[]; // 새로 들어온 사도
    removed: string[]; // 빠진 사도
    kept: string[]; // 유지
}

// 꾸준히 선택받는 비주류 사도
export interface NicheChars {
    ranks: Record<BaseLine, UsageRank[]>;
    teams: Record<string, number>;
}

// 사복 착용 현황(%)
export interface CostumeWear {
    pretty: number;
    normal: number;
    none: number;
    prettyOwnerRate: number | null;
}

// 인기 사복 한 줄
export interface PopularCostume {
    rank: number; // 공동 순위는 같은 값, 다음 순위는 공동 인원만큼 건너뜀
    cosName: string;
    charName: string; // 사복 주인 사도 (공명 사도는 본체명)
    count: number; // 통계 기간 사복 사용 횟수
    total: number; // 사복 출시 이후 시즌의 해당 사도 출전 횟수 합 (사용률의 분모)
}

// 통계 기간 인기 사복 (사복 집계가 있는 시즌만 대상)
export interface PopularCostumes {
    pretty: PopularCostume[]; // 꼬까옷
    normal: PopularCostume[]; // 일반
    firstSeason: number; // 사복 집계가 있는 첫 시즌
    lastSeason: number; // 사복 집계가 있는 마지막 시즌
}

export interface RaidStatsView {
    seasons: RaidStatSeason[];
    metaChanges: (MetaChange | null)[];
    essentials: EssentialChar[][];
    compositions: Record<CompositionKey, Record<string, number>[]>;
    diversities: ComboDiversity[];
    rankCutRatios: Partial<Record<RecordMetric, RankCutRatios[]>>;
    top1Diffs: (Top1CompDiff | null)[];
    unusedChars: UnusedChars[];
    eldainShares: number[]; // 시즌별 엘다인 점유 (%)
    eldainPoolShare: number; // 전체 사도 중 엘다인 비율 (%), 점유와 비교하는 기준
    leastUsedEldain: UsageRank[]; // 통계 기간 동안 가장 적게 쓰인 엘다인 사도
    mostUsedNormal: UsageRank[]; // 통계 기간 동안 가장 많이 쓰인 일반 사도
    totalTeams: number; // 통계 기간 전체 팀 수 (편성 횟수의 분모)
    achievements: Record<BaseLine, UsageRank[]>; // 통계 기간 내 열별 위업 순위
    eldainFloors: number[]; // 시즌별 팀의 95%가 편성한 최소 엘다인 인원
    nicheChars: NicheChars;
    costumeWears: (CostumeWear | null)[]; // 시즌별 사복 착용 현황
    popularCostumes: PopularCostumes | null; // 통계 기간 인기 사복
}