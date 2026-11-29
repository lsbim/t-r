import CharacterIcon from "@/components/icons/CharacterIcon";
import InfoIcon from "@/components/icons/InfoIcon";
import { getSeasonName } from "@/utils/function";
import { RaidStatsView, UsageRank } from "../../types/statTypes";
import MiniTrendCard from "./MiniTrendCard";
import StatSection from "./StatSection";
import { getDifficultyChanges } from "../../utils/raidStats";

// 통계 기간 동안의 편성 횟수 순위 목록 (공동 순위는 사도를 모두 표시)
const UsageRankList = ({ label, tooltip, ranks, totalTeams }: {
    label: string;
    tooltip?: string;
    period: string;
    ranks: UsageRank[];
    totalTeams: number;
}) => {
    return (
        <div className="flex flex-col min-w-0 p-2">
            {/* 지표 제목 + 설명 */}
            <div className="flex items-center gap-x-1">
                <span className="text-[13px] font-bold text-gray-700 dark:text-zinc-400">
                    {label}
                </span>

                {tooltip && (
                    <InfoIcon text={tooltip} size={3} />
                )}
            </div>

            <div className="mt-2 flex flex-col gap-y-3 dark:text-zinc-200">
                {ranks.map(({ rank, names, count }) => (
                    <div key={rank} className="flex items-center gap-x-3">
                        <span className="w-8 shrink-0 text-lg font-bold">{rank}위</span>

                        <div className="flex flex-wrap gap-2">
                            {names.map(name => (
                                <CharacterIcon key={name} name={name} type="mini" />
                            ))}
                        </div>

                        <span className="ml-auto whitespace-nowrap text-[13px]">
                            <span className="">{count}</span>
                            <span className="text-gray-500 dark:text-zinc-400">/{totalTeams}</span>
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

// 엘다인 vs 일반 (엘다인 점유, 가장 안 쓰인 엘다인, 가장 많이 쓰인 일반 사도)
const EldainCompare = ({ view }: { view: RaidStatsView }) => {
    const { seasons, eldainShares, leastUsedEldain, mostUsedNormal, totalTeams } = view;
    const seasonLabels = seasons.map(season => getSeasonName(season.season));
    const period = `${seasonLabels[0]} ~ ${seasonLabels[seasonLabels.length - 1]} 합산`;

    const difficultyChanges = getDifficultyChanges(seasons);

    return (
        <StatSection
            title="엘다인 vs 일반"
        >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <MiniTrendCard
                    label="조합 내 엘다인 점유"
                    values={eldainShares}
                    seasonLabels={seasonLabels}
                    format={value => `${Math.round(value)}%`}
                    yRange={{ min: 0, max: 100 }}
                    difficultyChanges={difficultyChanges}>
                </MiniTrendCard>

                <UsageRankList
                    label="가장 안 쓰인 엘다인"
                    period={period}
                    ranks={leastUsedEldain}
                    totalTeams={totalTeams} />

                <UsageRankList
                    label="가장 많이 쓰인 일반 사도"
                    period={period}
                    ranks={mostUsedNormal}
                    totalTeams={totalTeams} />
            </div>
        </StatSection>
    );
};

export default EldainCompare;