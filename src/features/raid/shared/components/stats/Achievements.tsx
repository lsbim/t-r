import { lineList } from "@/types/trickcalTypes";
import { RaidStatsView } from "../../types/statTypes";
import RankBarList from "./RankBarList";
import StatSection from "./StatSection";

// 위업 (통계 기간 동안 열별로 1위를 많이 한 사도)
const Achievements = ({ view }: { view: RaidStatsView }) => {
    const { seasons, achievements } = view;

    return (
        <StatSection
            title="위업"
            subtitle="열별 픽률 1위 기록">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                {lineList.map(line => (
                    <RankBarList key={line} label={line} ranks={achievements[line]} total={seasons.length} crown />
                ))}
            </div>
        </StatSection>
    );
};

export default Achievements;