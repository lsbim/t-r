import CharacterIcon from "@/components/icons/CharacterIcon";
import { BaseLine, lineList } from "@/types/trickcalTypes";
import { RaidStatsView, UsageRank } from "../../types/statTypes";
import StatSection from "./StatSection";

// 한 열의 위업 순위 (1위는 큰 사도 이미지, 2·3위는 작은 이미지와 텍스트, 공동 순위는 사도를 모두 표시)
const LineAchievement = ({ line, ranks }: { line: BaseLine; ranks: UsageRank[] }) => {
    const [first, ...rest] = ranks;

    return (
        <div className="flex flex-col min-w-0 p-2">
            <span className="text-[13px] font-bold text-gray-700 dark:text-zinc-400">{line}</span>

            {first && (
                <div className="mt-2 flex flex-col items-center gap-y-1 dark:text-zinc-200">
                    <div className="flex flex-wrap justify-center gap-2">
                        {first.names.map(name => (
                            <CharacterIcon key={name} name={name} />
                        ))}
                    </div>
                    <span className="text-lg font-bold">위업 {first.count}개</span>
                </div>
            )}

            {rest.length > 0 && (
                <div className="mt-3 flex flex-col gap-y-1.5 text-[12px] text-gray-700 dark:text-zinc-400">
                    {rest.map(({ rank, names, count }) => (
                        <div key={rank} className="flex items-center gap-x-1.5">
                            <span className="w-6 shrink-0 font-bold">{rank}위</span>

                            <div className="flex gap-x-0.5">
                                {names.map(name => (
                                    <CharacterIcon key={name} name={name} type="micro" />
                                ))}
                            </div>

                            <span className="min-w-0 break-keep">{names.join(", ")} · 위업 {count}개</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// 위업 (통계 기간 동안 열별로 1위를 많이 한 사도)
const Achievements = ({ view }: { view: RaidStatsView }) => {
    const { achievements } = view;

    return (
        <StatSection
            title="위업"
            info="통계 기간 동안 열에서 팀 편성 1위(공동 1위 포함)를 한 시즌 수입니다. 위업 수가 같으면 공동 순위로 모두 표시하며, 대충돌 2.0은 셰이디의 차원 기준입니다.">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {lineList.map(line => (
                    <LineAchievement key={line} line={line} ranks={achievements[line]} />
                ))}
            </div>
        </StatSection>
    );
};

export default Achievements;