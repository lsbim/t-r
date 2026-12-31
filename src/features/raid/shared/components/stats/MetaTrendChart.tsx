import { lineList, personalityBaseList } from "@/types/trickcalTypes";
import { findPersonalityByName, getSeasonName, translateLine } from "@/utils/function";
import { useState } from "react";
import { RaidStatsView } from "../../types/statTypes";
import { getDifficultyChanges } from "../../utils/raidStats";
import MiniTrendCard from "./MiniTrendCard";
import StatSection from "./StatSection";
import CharacterIcon from "@/components/icons/CharacterIcon";

// 메타 다양성(고유 조합 수, 1위 조합 점유, 필수 사도)과 메타 변화량(전체/열별)
const MetaTrendChart = ({ view }: { view: RaidStatsView }) => {
    const { seasons, diversities, essentials, metaChanges, unusedChars } = view;
    const seasonLabels = seasons.map(season => getSeasonName(season.season));

    const difficultyChanges = getDifficultyChanges(seasons);

    // 메타 다양성 네 차트가 공유하는 선택 시즌
    const [activeSeasonIndex, setActiveSeasonIndex] = useState(seasons.length - 1);
    const activeSeasonLabel = seasonLabels[activeSeasonIndex];

    // 기본 선택은 최신 시즌
    const [activeMetaIndex, setActiveMetaIndex] = useState(metaChanges.length - 1);
    const activeMeta = metaChanges[activeMetaIndex];


    return (
        <>
            <StatSection
                title="메타 다양성">
                <div className="flex flex-col gap-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <MiniTrendCard
                            label="고유 조합 수"
                            displayLabel={`${activeSeasonLabel} 고유 조합 수`}
                            activeIndex={activeSeasonIndex}
                            onActiveIndexChange={setActiveSeasonIndex}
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
                            displayLabel={`${activeSeasonLabel} 최다 사용 조합 점유`}
                            activeIndex={activeSeasonIndex}
                            onActiveIndexChange={setActiveSeasonIndex}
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
                            displayLabel={`${activeSeasonLabel} 사용되지 않은 사도`}
                            activeIndex={activeSeasonIndex}
                            onActiveIndexChange={setActiveSeasonIndex}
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

                        <MiniTrendCard
                            label="픽률 90% 이상 필수 사도"
                            displayLabel={`${activeSeasonLabel} 픽률 90% 이상`}
                            activeIndex={activeSeasonIndex}
                            onActiveIndexChange={setActiveSeasonIndex}
                            values={essentials.map(list => list.length)}
                            seasonLabels={seasonLabels}
                            format={value => `${value}명`}
                            yRange={{ min: 0, max: 10 }}
                            difficultyChanges={difficultyChanges}
                        >
                            <div className="absolute right-2 top-2 h-[100px] w-[132px] lg:w-[268px] flex flex-wrap content-center justify-end gap-1">
                                {essentials[activeSeasonIndex].map(({ name }) => (
                                    <CharacterIcon key={name} name={name} type="micro" />
                                ))}
                            </div>
                        </MiniTrendCard>
                    </div>
                </div>
            </StatSection >

            <StatSection
                title="메타 변화량"
                subtitle="직전 시즌 대비 사도 사용 비율 분포가 달라진 정도"
            >
                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] gap-3">
                    {/* 전체 변화량 차트 */}
                    <MiniTrendCard
                        label="전체"
                        displayLabel={`${seasonLabels[activeMetaIndex]} 전체`}
                        values={metaChanges.map(change => change?.total ?? null)}
                        seasonLabels={seasonLabels}
                        format={value => `${Math.round(value)}%`}
                        yRange={{ min: 0, max: 100 }}
                        difficultyChanges={difficultyChanges}
                        activeIndex={activeMetaIndex}
                        onActiveIndexChange={setActiveMetaIndex}
                    />

                    {/* 선택 시즌의 열별 변화량 */}
                    <div className="flex min-w-0 flex-col justify-center gap-y-3 p-1 h-full">
                        <div className="flex items-center justify-between gap-x-2 mb-2">
                            <span className="text-[13px] font-bold text-gray-700 dark:text-zinc-400">
                                열별 변화량
                            </span>

                            <span className="text-[12px] text-gray-700 dark:text-zinc-400">
                                {seasonLabels[activeMetaIndex]}
                            </span>
                        </div>

                        {lineList.map(line => {
                            const value = activeMeta?.lines[line] ?? null;

                            return (
                                <div
                                    key={line}
                                    className="flex items-center gap-x-3"
                                >
                                    <img
                                        src={`/images/line/${translateLine(line)}.webp`}
                                        alt=""
                                        className="w-6 h-6 object-contain"
                                    />
                                    <span className="w-10 shrink-0 text-[13px] font-bold dark:text-zinc-200">
                                        {line}
                                    </span>

                                    {/* 변화량 비율 막대 */}
                                    <div className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-zinc-700">
                                        <div
                                            className="h-full rounded-full bg-[#8884d8] transition-[width] duration-200 ease-out motion-reduce:transition-none"
                                            style={{
                                                width: `${value === null ? 0 : Math.max(0, Math.min(100, value))}%`
                                            }}
                                        />
                                    </div>

                                    <span className="w-10 shrink-0 text-right text-[13px] font-bold tabular-nums dark:text-zinc-200">
                                        {value === null ? "-" : `${Math.round(value)}%`}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </StatSection>
        </>
    );
};

export default MetaTrendChart;
