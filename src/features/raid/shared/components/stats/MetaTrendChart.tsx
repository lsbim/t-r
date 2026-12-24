import CharacterIcon from "@/components/icons/CharacterIcon";
import { lineList, personalityBaseList } from "@/types/trickcalTypes";
import { getSeasonName } from "@/utils/function";
import { RaidStatsView } from "../../types/statTypes";
import { getDifficultyChanges } from "../../utils/raidStats";
import MiniTrendCard from "./MiniTrendCard";
import StatSection from "./StatSection";

// 메타 다양성(고유 조합 수, 1위 조합 점유, 필수 사도)과 메타 변화량(전체/열별)
const MetaTrendChart = ({ view }: { view: RaidStatsView }) => {
    const { seasons, diversities, essentials, metaChanges, unusedChars } = view;
    const seasonLabels = seasons.map(season => getSeasonName(season.season));
    const essentialNames = essentials[essentials.length - 1].map(char => char.name);

    const difficultyChanges = getDifficultyChanges(seasons);

    console.log(seasons)


    return (
        <>
            <StatSection
                title="메타 다양성">
                <div className="flex flex-col gap-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        <MiniTrendCard
                            label="고유 조합 수"
                            values={diversities.map(d => d.uniqueCount)}
                            seasonLabels={seasonLabels}
                            format={value => `${value}개`}
                            difficultyChanges={difficultyChanges}
                        >
                            <div
                                className="dark:brightness-90 grid grid-rows-2 grid-flow-col gap-1 justify-center items-center mt-3 h-[78px] w-[200px]"
                                style={{ gridAutoColumns: "auto" }}
                            >
                                {personalityBaseList.map((personality, i) => (
                                    <div style={{ zIndex: 5 - i }}
                                        key={"personality_icon" + i}
                                        className={`[filter:drop-shadow(0_3px_3px_rgba(0,0,0,0.3))] relative ${i % 2 === 0 ? "row-start-1 ml-[-10px]" : "row-start-2 mb-[52px]"}`}>
                                        <div
                                            className={`w-6 h-6 bg-${personality} ml-[-12px] mb-[-12px] drop-shadow-md clip-pentagon rotate-[-12deg] [clip-path:polygon(50%_0%,100%_38%,82%_100%,18%_100%,0%_38%)] `}
                                        />
                                    </div>
                                ))}
                            </div>
                        </MiniTrendCard>
                        <MiniTrendCard
                            label="최다 사용 조합 점유"
                            values={diversities.map(d => d.top1Share)}
                            seasonLabels={seasonLabels}
                            format={value => `${Math.round(value)}%`}
                            yRange={{ min: 0, max: 100 }}
                            difficultyChanges={difficultyChanges}
                        >
                            <div className="flex">
                                <img alt="2위" className="w-6 object-contain" src="/images/ui/crown2.webp" />
                                <img alt="1위" className="w-6 object-contain mb-3" src="/images/ui/crown1.webp" />
                                <img alt="3위" className="w-6 object-contain" src="/images/ui/crown3.webp" />
                            </div>
                        </MiniTrendCard>
                        <MiniTrendCard
                            label="사용되지 않은 사도"
                            values={unusedChars.map(unused => unused.rate)}
                            seasonLabels={seasonLabels}
                            format={value => `${Math.round(value)}%`}
                            yRange={{ min: 0, max: 100 }}
                            difficultyChanges={difficultyChanges}
                            tooltipLabel={(value, index) => `${unusedChars[index].unused}/${unusedChars[index].total} (${Math.round(value)}%)`}
                        >
                            <img
                                src={`/images/decor/decor_1.webp`}
                                alt=""
                                loading="lazy"
                                className="shrink-0 w-[88px] h-[88px] sm:w-[104px] sm:h-[104px] lg:w-24 lg:h-24 object-contain"
                            />
                        </MiniTrendCard>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-3 lg:gap-x-7">
                        <MiniTrendCard
                            label="픽률 90% 이상 필수 사도"
                            values={essentials.map(list => list.length)}
                            seasonLabels={seasonLabels}
                            format={value => `${value}명`}
                            difficultyChanges={difficultyChanges}
                        />
                        <div className="flex flex-col gap-y-2 p-2">
                            <span className="text-[14px] font-bold">필수 사도 목록</span>
                            <div className="flex flex-wrap gap-3">
                                {essentialNames.map(name => (
                                    <CharacterIcon key={name} name={name} type="mini" />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </StatSection >

            <StatSection
                title="메타 변화량"
                subtitle=" 지난 시즌과 비교해 사도 자리 중 몇 %가 다른 사도로 바뀌었는지"
            >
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
