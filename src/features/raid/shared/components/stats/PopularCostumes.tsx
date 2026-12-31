import { getSeasonName } from "@/utils/function";
import { PopularCostume, RaidStatsView } from "../../types/statTypes";
import RankBarRow from "./RankBarRow";
import StatSection from "./StatSection";

// 사복 등급별(꼬까옷, 일반) 순위 막대 목록
const CostumeList = ({ label, costumes }: { label: string; costumes: PopularCostume[] }) => {
    // 횟수 칸 너비: 사복마다 분모(사도 출전 횟수)가 달라서 가장 큰 분모 기준
    const maxTotal = costumes.reduce((max, { total }) => Math.max(max, total), 0);
    const countWidth = `${String(maxTotal).length * 2 + 1}ch`;
    const topCount = costumes.reduce((max, { count }) => Math.max(max, count), 0);

    return (
        <div className="flex flex-col min-w-0 p-2 gap-y-2">
            <span className="text-[13px] font-bold text-gray-700 dark:text-zinc-400">{label}</span>

            <div className="mt-2 flex flex-col gap-y-2 dark:text-zinc-200">
                {costumes.length === 0 && (
                    <span className="text-[12px] text-gray-500 dark:text-zinc-400">집계된 사복이 없어요</span>
                )}
                {costumes.map(({ rank, cosName, charName, count, total }) => (
                    <RankBarRow
                        key={cosName}
                        rank={rank}
                        iconName={charName}
                        label={cosName}
                        subText={charName}
                        count={count}
                        total={total}
                        countWidth={countWidth}
                        wideName
                        crown
                        topCount={topCount} />
                ))}
            </div>
        </div>
    );
};

// 인기 사복
const PopularCostumes = ({ view }: { view: RaidStatsView }) => {
    const { popularCostumes } = view;
    if (!popularCostumes) return null;

    const { pretty, normal } = popularCostumes;

    return (
        <StatSection
            title="인기 사복"
            subtitle="사복 집계 기간 내 사용 횟수/사도 출전 수"
        >
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-gray-700 dark:text-zinc-400 mt-[-8px]">
                <span className="flex items-center gap-x-1">
                    <span className="block h-2.5 w-2.5 rounded-[2px] bg-[#4338ca] dark:bg-[#cfccfa]" />
                    사용 횟수(1위 대비)
                </span>
                <span className="flex items-center gap-x-1">
                    <span className="block h-2.5 w-2.5 rounded-[2px] bg-[#8884d8]" />
                    사용률
                </span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <CostumeList label="꼬까옷" costumes={pretty} />
                <CostumeList label="일반" costumes={normal} />
            </div>
        </StatSection>
    );
};

export default PopularCostumes;