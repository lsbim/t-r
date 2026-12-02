import CharacterIcon from "@/components/icons/CharacterIcon";
import { BaseLine, lineList } from "@/types/trickcalTypes";
import { RaidStatsView, UsageRank } from "../../types/statTypes";
import StatSection from "./StatSection";

// 한 열의 위업 순위 (공동 순위는 같은 순위 숫자로 표시, 막대는 통계 기간 시즌 수 대비 위업 수)
const LineAchievement = ({ line, ranks, totalSeasons }: { line: BaseLine; ranks: UsageRank[]; totalSeasons: number }) => {
    const rows = ranks.flatMap(({ rank, names, count }) => names.map(name => ({ rank, name, count })));

    return (
        <div className="flex flex-col min-w-0 p-2 gap-y-2">
            <span className="text-[13px] font-bold text-gray-700 dark:text-zinc-400">{line}</span>

            <div className="mt-2 flex flex-col gap-y-2 dark:text-zinc-200">
                {rows.map(({ rank, name, count }) => (
                    <div key={name} className="flex items-center gap-x-2">
                        <span className="w-5 shrink-0 text-center text-[13px] font-bold">{rank}</span>

                        <CharacterIcon name={name} type="micro" />

                        <span className="w-24 shrink-0 truncate text-[13px]">{name}</span>

                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-zinc-700">
                            <div
                                className="h-full rounded-full bg-[#8884d8]"
                                style={{ width: `${(count / totalSeasons) * 100}%` }} />
                        </div>

                        <span className="w-9 shrink-0 text-right text-[12px] text-gray-700 dark:text-zinc-400">
                            {count}/{totalSeasons}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

// 위업 (통계 기간 동안 열별로 1위를 많이 한 사도)
const Achievements = ({ view }: { view: RaidStatsView }) => {
    const { seasons, achievements } = view;

    return (
        <StatSection
            title="위업"
        >
            <span className="text-[12px] dark:text-zinc-400 text-gray-700 mt-[-10px] mb-2">
                열별 픽률 1위 기록
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {lineList.map(line => (
                    <LineAchievement key={line} line={line} ranks={achievements[line]} totalSeasons={seasons.length} />
                ))}
            </div>
        </StatSection>
    );
};

export default Achievements;