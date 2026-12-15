import { RaidStatsView } from "../../types/statTypes";
import SeasonStackBars from "./SeasonStackBars";
import StatSection from "./StatSection";

// 사복 착용 구분
const COSTUME_LEGENDS = ["꼬까옷", "일반", "미착용"];

// 사복 착용 현황
const CostumeWearChart = ({ view }: { view: RaidStatsView }) => {
    const { seasons, costumeWears } = view;

    const columns = seasons.flatMap((season, index) => {
        const wear = costumeWears[index];
        if (!wear) return [];

        const values = [wear.pretty, wear.normal, wear.none];

        return [{
            season: season.season,
            values,
            tooltip: COSTUME_LEGENDS.map((legend, i) => `${legend} ${values[i].toFixed(1)}%`).reverse().join("\n"),
        }];
    });

    if (columns.length === 0) return null;

    return (
        <StatSection
            title="사복 착용 현황"
            subtitle="편성 사도의 사복 착용 비율"
        >
            <SeasonStackBars columns={columns} legends={COSTUME_LEGENDS} />
        </StatSection>
    );
};

export default CostumeWearChart;