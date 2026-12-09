import { RaidStatsView } from "../../types/statTypes";
import SeasonStackBars from "./SeasonStackBars";
import StatSection from "./StatSection";

// 엘다인 인원 구간 (아래 칸부터)
const ELDAIN_LEGENDS = ["8명 이상", "7명", "6명", "5명", "4명 이하"];

// 팀별 엘다인 인원 분포(dist)를 ELDAIN_LEGENDS 구간으로 묶기
const getBands = (dist: number[]) => {
    const sum = (from: number, to: number) => dist.slice(from, to + 1).reduce((total, teams) => total + teams, 0);

    return [sum(8, 9), sum(7, 7), sum(6, 6), sum(5, 5), sum(0, 4)];
};

// 인당 엘다인 수
const EldainTeamCount = ({ view }: { view: RaidStatsView }) => {
    const { seasons, eldainFloors } = view;

    const columns = seasons.map((season, index) => {
        const bands = getBands(season.eldainDist);

        return {
            season: season.season,
            values: bands,
            topLabel: `${eldainFloors[index]}명↑`,
            tooltip: [...ELDAIN_LEGENDS.map((legend, i) => `${legend} ${bands[i]}명`)].join("\n"),
        };
    });

    return (
        <StatSection
            title="인당 엘다인 수"
            subtitle="막대 위 숫자는 랭커의 95%가 편성한 최소 엘다인 수"
        >
            <SeasonStackBars columns={columns} legends={ELDAIN_LEGENDS} />
        </StatSection>
    );
};

export default EldainTeamCount;