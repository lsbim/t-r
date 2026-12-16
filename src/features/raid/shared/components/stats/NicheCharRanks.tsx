import { lineList } from "@/types/trickcalTypes";
import { RaidStatsView } from "../../types/statTypes";
import RankBarList from "./RankBarList";
import StatSection from "./StatSection";

// 꾸준히 선택받는 비주류 사도
const NicheCharRanks = ({ view }: { view: RaidStatsView }) => {
    const { seasons, nicheChars } = view;
    const { ranks, teams } = nicheChars;

    return (
        <StatSection
            title="꾸준히 선택받는 비주류 사도"
            subtitle="픽률 5% 이하 비주류 사도가 사용된 시즌 수"
        >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                {lineList.map(line => (
                    <RankBarList
                        key={line}
                        label={line}
                        ranks={ranks[line]}
                        total={seasons.length}
                        crown
                        subText={name => `총 ${teams[name]}명`} />
                ))}
            </div>
        </StatSection>
    );
};

export default NicheCharRanks;