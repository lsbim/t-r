import { lineList } from "@/types/trickcalTypes";
import { getSeasonName } from "@/utils/function";
import { RaidStatsView } from "../../types/statTypes";
import MiniTrendCard from "./MiniTrendCard";
import StatSection from "./StatSection";
import CharacterIcon from "@/components/icons/CharacterIcon";
import { getDifficultyChanges } from "../../utils/raidStats";

// 메타 다양성(유효/고유 조합 수, 1위 조합 점유, 필수 사도)과 메타 변화량(전체/열별)
const MetaTrendChart = ({ view }: { view: RaidStatsView }) => {
    const { seasons, diversities, essentials, metaChanges, unusedChars } = view;
    const seasonLabels = seasons.map(season => getSeasonName(season.season));
    const essentialNames = essentials[essentials.length - 1].map(char => char.name);
    const latestUnused = unusedChars[unusedChars.length - 1];

    const difficultyChanges = getDifficultyChanges(seasons);

    console.log(seasons)

    return (
        <>
            <StatSection
                title="메타 다양성">
                <div className="flex flex-col gap-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                        <MiniTrendCard
                            label="유효 조합 수"
                            tooltip="사실상 몇 가지 조합만 쓰였는지"
                            values={diversities.map(d => d.effectiveCount)}
                            seasonLabels={seasonLabels}
                            format={value => `${value.toFixed(1)}개`}
                            difficultyChanges={difficultyChanges}
                        />
                        <MiniTrendCard
                            label="고유 조합 수"
                            tooltip="서로 다른 조합이 전부 몇 가지인지"
                            values={diversities.map(d => d.uniqueCount)}
                            seasonLabels={seasonLabels}
                            format={value => `${value}개`}
                            difficultyChanges={difficultyChanges}
                        />
                        <MiniTrendCard
                            label="최다 사용 조합 점유"
                            tooltip="가장 많이 쓰인 조합을 쓴 팀 비율"
                            values={diversities.map(d => d.top1Share)}
                            seasonLabels={seasonLabels}
                            format={value => `${Math.round(value)}%`}
                            yRange={{ min: 0, max: 100 }}
                            difficultyChanges={difficultyChanges}
                        />
                        <MiniTrendCard
                            label="사용되지 않은 사도"
                            tooltip="시즌 시작 전까지 출시된 사도 중 그 시즌 팀 편성에 한 번도 나오지 않은 사도 비율"
                            values={unusedChars.map(unused => unused.rate)}
                            seasonLabels={seasonLabels}
                            format={value => `${Math.round(value)}%`}
                            yRange={{ min: 0, max: 100 }}
                            difficultyChanges={difficultyChanges}>
                            <span className="text-[12px] text-gray-700 dark:text-zinc-400">
                                {latestUnused.unused}명 / {latestUnused.total}명
                            </span>
                        </MiniTrendCard>
                        <MiniTrendCard
                            label="필수 사도"
                            tooltip="픽률 90% 넘는 사도"
                            values={essentials.map(list => list.length)}
                            seasonLabels={seasonLabels}
                            format={value => `${value}명`}
                            difficultyChanges={difficultyChanges}>
                        </MiniTrendCard>
                    </div>

                    {/* 필수 사드 사도 목록 */}
                    <div className="w-full flex flex-col justify-center gap-y-2 rounded-xl">
                        <span className="shrink-0 text-[14px] font-bold">픽률 90% 이상 필수 사도</span>
                        <div className="flex flex-wrap gap-3">
                            {essentialNames.map(name => (
                                <CharacterIcon key={name} name={name} type="mini" />
                            ))}
                        </div>
                    </div>
                </div>
            </StatSection >

            <StatSection
                title="메타 변화량"
            >
                <span className="text-[12px] text-gray-700 dark:text-zinc-400 mt-[-10px] mb-3">
                    지난 시즌과 비교해 사도 자리 중 몇 %가 다른 사도로 바뀌었는지
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <MiniTrendCard
                        label="전체"
                        values={metaChanges.map(change => change?.total ?? null)}
                        seasonLabels={seasonLabels}
                        format={value => `${Math.round(value)}%`}
                        yRange={{ min: 0, max: 100 }}
                        difficultyChanges={difficultyChanges} />
                    {lineList.map(line => (
                        <MiniTrendCard
                            key={line}
                            label={line}
                            values={metaChanges.map(change => change?.lines[line] ?? null)}
                            seasonLabels={seasonLabels}
                            format={value => `${Math.round(value)}%`}
                            yRange={{ min: 0, max: 100 }}
                            difficultyChanges={difficultyChanges} />
                    ))}
                </div>
            </StatSection>
        </>
    );
};

export default MetaTrendChart;
