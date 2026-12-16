import { getSeasonName } from "@/utils/function";
import { RaidStatsView } from "../../types/statTypes";
import MiniTrendCard from "./MiniTrendCard";
import RankBarList from "./RankBarList";
import StatSection from "./StatSection";
import { getDifficultyChanges } from "../../utils/raidStats";

// 엘다인 vs 일반 (엘다인 점유, 가장 안 쓰인 엘다인, 가장 많이 쓰인 일반 사도)
const EldainCompare = ({ view }: { view: RaidStatsView }) => {
    const { seasons, eldainShares, leastUsedEldain, mostUsedNormal, totalTeams } = view;
    const seasonLabels = seasons.map(season => getSeasonName(season.season));

    const difficultyChanges = getDifficultyChanges(seasons);

    return (
        <StatSection
            title="엘다인 vs 일반"
            subtitle="엘다인 점유 추이와 통계 기간 합산 편성 횟수 순위">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                <MiniTrendCard
                    label="조합 내 엘다인 점유"
                    values={eldainShares}
                    seasonLabels={seasonLabels}
                    format={value => `${Math.round(value)}%`}
                    yRange={{ min: 0, max: 100 }}
                    difficultyChanges={difficultyChanges}>
                </MiniTrendCard>

                <RankBarList label="가장 안 쓰인 엘다인" ranks={leastUsedEldain} total={totalTeams} />

                <RankBarList label="가장 많이 쓰인 일반 사도" ranks={mostUsedNormal} total={totalTeams} crown />
            </div>
        </StatSection>
    );
};

export default EldainCompare;