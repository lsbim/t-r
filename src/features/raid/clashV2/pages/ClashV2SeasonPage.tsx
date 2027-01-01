import SelectCharComponent from "@/features/raid/shared/components/select/SelectCharComponent";
import { useCallback, useMemo, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import CostumeRank from "../../../../components/CostumeRank";
import { useRaidData } from "../../../../hooks/useRaidData";
import Footer from "../../../../layouts/Footer";
import HeaderNav from "../../../../layouts/HeaderNav";
import { containerDarkBG, pageRootContainer } from "../../../../styles/container";
import { ClashV2PlayerData, ClashV2SeasonData } from "../../../../types/clashV2Types";
import BestComp from "../../shared/components/BestComp";
import AllPickRateChart from "../../shared/components/charts/AllPickRateChart";
import PersonalityPieChart from "../../shared/components/charts/PersonalityPieChart";
import PickRateChart from "../../shared/components/charts/PickRateChart";
import CompListComponent from "../../shared/components/CompListComponent";
import InfoComponent from "../../shared/components/InfoComponent";
import RankRangeInputComponent from "../../shared/components/RankRangeInputComponent";
import SeasonRemote from "../../shared/components/SeasonRemote";
import { useCharExclude } from "../../shared/hooks/useCharExclude";
import { SelectChara } from "../../shared/types/statTypes";
import { computeBestComp, computeStatsForSelect, processCompStat } from "../../shared/utils/chartFunction";
import ClashV2Chart from "../components/ClashV2Chart";
import SideSkillChart from "../components/SideSkillChart";
import { presetHeroComboKey } from '@/utils/presetStats';
import { useRaidPresets, usePresetPopularGroups } from '@/hooks/useRaidPresets';
import RaidPresetSection, { PresetHeroArtifacts, PresetLoadNotice } from '@/features/raid/shared/components/preset/RaidPresetSection';

const EMPTY_RANKS: readonly { rank: number }[] = [];
const initRange = { start: 0, end: 0 };

const ClashV2SeasonPage = () => {

    const { season } = useParams();
    const [select, setSelect] = useState<SelectChara | null>(null);
    const { data } = useRaidData<ClashV2SeasonData>('clashV2', 'season', season);
    const [appliedRange, setAppliedRange] = useState(initRange);
    const [v2Type, setV2Type] = useState<'main' | 'side'>('main')
    const seasonName = Number(season) >= 10000 ? `베타 시즌${Number(season) - 10000}` : `시즌${season}`;

    const hasSkinArr = data?.type === 'season' && data.data[0]?.skinArr !== undefined;

    // 순위 나누기
    const seasonSlice = useMemo(() => {
        if (!data) {
            return undefined;
        }

        if (appliedRange === initRange || (appliedRange.start === 1 && appliedRange.end === 300)) {
            return data;
        }

        const customSeasonData: ClashV2SeasonData = {
            ...data,
            data: data.data.slice(appliedRange.start - 1, appliedRange.end)
        };

        return customSeasonData;

    }, [appliedRange, data]);

    const getArr = useCallback((r: ClashV2PlayerData) =>
        v2Type === 'main' ? r.arr : r.sideArr
        , [v2Type]);

    const { excludedSet, filteredData, toggleExclude, clearExcluded } = useCharExclude({
        data: seasonSlice?.type === 'season' ? (seasonSlice.data as ClashV2PlayerData[]) : undefined,
        getArr
    });

    const displaySlice = useMemo(() => {
        if (!seasonSlice || seasonSlice.type !== 'season') return seasonSlice;
        return { ...seasonSlice, data: filteredData ?? seasonSlice.data };
    }, [seasonSlice, filteredData]);

    // 커스텀 순위 지정
    const handleCustomRank = useCallback((start: string, end: string) => {
        if (start === "" || end === "") return;

        const startRank = Number(start);
        const endRank = Number(end);

        if (startRank < 1 || endRank < startRank) return;
        if (data?.type === "season" &&
            (endRank > data?.data?.length || startRank > data?.data?.length)) return;

        // 선택 사도 초기화
        setSelect(null);
        setAppliedRange({ start: startRank, end: endRank })
    }, [data]);

    // 선택한 사도의 통계용 정보
    const statsForSelect = useMemo(() => {
        if (!select || !seasonSlice || !displaySlice) return null;
        return computeStatsForSelect(
            select,
            seasonSlice.data as ClashV2PlayerData[],
            displaySlice.data as ClashV2PlayerData[],
            v2Type === 'main' ? (r: ClashV2PlayerData) => r.arr : (r: ClashV2PlayerData) => r.sideArr,
            true, // 9인 편성만 통계
            // 점수를 사용한 베타 시즌1 제외하고 시간만 측정
            season !== '10001' ? (r: ClashV2PlayerData) => r?.duration : undefined
        );
    }, [select, seasonSlice, displaySlice, v2Type]);

    // 1~100/101~200/201~300 or 지정 구간 BEST COMP
    const presetRecords = useMemo(() => displaySlice?.type === 'season' ? displaySlice.data : undefined, [displaySlice]);
    const preset = useRaidPresets('clashV2', v2Type === 'main' ? season : undefined, appliedRange, presetRecords);
    const presetGroups = usePresetPopularGroups(preset.data, appliedRange, presetRecords ?? EMPTY_RANKS, preset.sourceMismatch);

    const bestComp = useMemo(() => {
        if (!displaySlice) return;

        return computeBestComp(
            displaySlice.data as ClashV2PlayerData[],
            appliedRange,
            initRange,
            group => processCompStat(group, undefined, v2Type === 'side' ? v2Type : undefined)
        )
    }, [displaySlice, appliedRange, v2Type]);


    const handleV2Type = (t: 'side' | 'main') => {
        setV2Type(t);
        setSelect(null);
        clearExcluded(); // 탭 전환 시 제외 사도 초기화
    }

    if (!seasonSlice || !displaySlice) {
        return <Navigate to={"/"} replace /> // "/" 페이지로 이동.
    }

    // console.log("data: ", data)
    // console.log("data: ", data?.type === 'season')

    return (
        <div className={`${pageRootContainer} min-h-screen`}>
            <HeaderNav />
            <SeasonRemote />
            {/* 림/셰이디 선택지 */}
            <div className="w-full flex font-bold backdrop-blur-sm justify-between h-10 border-b border-zinc-300 dark:border-zinc-700 z-50 items-center sticky top-0 bg-white/90 dark:bg-zinc-900/80 dark:text-zinc-200">
                {/* 구분선 */}
                <div
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[1px] h-[50%] bg-zinc-500 dark:bg-zinc-700"
                />

                <button
                    className={`w-[50%] cursor-pointer duration-150 group`}
                    onClick={() => handleV2Type('side')}>
                    <span className={`w-24 mx-auto px-4 py-[2px] rounded-2xl transition-colors duration-200  ${v2Type !== 'side' && ' group-hover:bg-[rgba(16,117,53,0.3)]'} ${v2Type === 'side' && ' bg-[rgba(16,117,53,0.6)]'}`}>

                        림의 이면세계
                    </span>
                </button>
                <button
                    className={`w-[50%] cursor-pointer duration-150 group`}
                    onClick={() => handleV2Type('main')}>
                    <span className={`w-24 mx-auto px-4 py-[2px] rounded-2xl transition-colors duration-200  ${v2Type !== 'main' && ' group-hover:bg-[rgba(224,115,6,0.3)] dark:group-hover:bg-[rgba(224,115,6,0.5)]'} ${v2Type === 'main' && ' bg-[rgba(224,115,6,0.6)] dark:bg-[rgba(224,115,6,0.8)]'}`}>
                        셰이디의 차원
                    </span>
                </button>
            </div>

            <div className="lg:w-[992px] w-full mx-auto mt-8 flex flex-col mb-4 dark:text-zinc-200">
                <h1 className="text-[20px] font-bold p-2">
                    {`차원 대충돌 2.0 ${seasonName} 집계`}
                </h1>
                <div className={`flex flex-col xs:flex-row p-4 rounded-xl border border-zinc-300 dark:border-zinc-700 mt-2 mb-4 overflow-x-auto ${containerDarkBG}`}>
                    {data && (
                        <PersonalityPieChart
                            data={displaySlice}
                            type={v2Type === 'side' ? v2Type : undefined}
                        />
                    )}
                    <InfoComponent
                        startDate={seasonSlice?.startDate}
                        endDate={seasonSlice?.endDate}
                        name={seasonSlice?.name}
                        grade={v2Type === 'main' ? seasonSlice?.maxLvl : seasonSlice?.maxSideLvl}
                        rules={seasonSlice?.rules}
                        raidType="clash"
                        personality={seasonSlice?.personality}
                    />
                    {seasonSlice.type === "season" && (
                        <RankRangeInputComponent
                            handleCustomRank={handleCustomRank}
                        />
                    )}
                </div>
                <div className="flex flex-col gap-4">
                    <AllPickRateChart
                        data={displaySlice}
                        setSelect={setSelect}
                        type={v2Type === 'side' ? v2Type : undefined}
                    />
                    <PickRateChart
                        season={season}
                        data={displaySlice}
                        setSelect={setSelect}
                        type={v2Type === 'side' ? v2Type : undefined}
                        select={select}
                        fullData={seasonSlice}
                        excludedSet={excludedSet}
                    />
                    {select && (
                        <SelectCharComponent
                            presetArtifacts={preset.stats && preset.catalog && select ? (
                                <PresetHeroArtifacts
                                    name={select.name}
                                    catalog={preset.catalog}
                                    stats={preset.stats}
                                    sourceSeason={preset.sourceMismatch ? preset.source?.season : undefined}
                                    detail
                                />
                            ) : null}
                            statsForSelect={statsForSelect}
                            toggleExclude={toggleExclude}
                            scoreType="duration"
                        />
                    )}
                    {bestComp && bestComp?.length > 0 && (
                        <BestComp
                            renderArtifacts={(name, index) => preset.catalog && presetGroups[index] ? (
                                <PresetHeroArtifacts
                                    name={name}
                                    catalog={preset.catalog}
                                    stats={presetGroups[index]}
                                />
                            ) : null}
                            data={bestComp}
                        />
                    )}
                    {preset.error && <PresetLoadNotice />}
                    {preset.data && preset.catalog && preset.stats && season && (
                        <RaidPresetSection data={preset.data} catalog={preset.catalog} stats={preset.stats}
                            sourceSeason={preset.source?.season} season={season} frontier={false} groups={preset.groups} group={preset.group} setGroup={preset.setGroup}
                            records={preset.sourceMismatch ? [] : (data?.type === 'season' ? data.data : [])} metric="duration" />
                    )}
                    {hasSkinArr && (
                        <CostumeRank
                            data={data}
                            type={v2Type === 'side' ? v2Type : undefined}
                        />
                    )}
                    <SideSkillChart
                        data={displaySlice}
                    />
                    <ClashV2Chart
                        maxSideLvl={data?.maxSideLvl ?? 100}
                        data={displaySlice}
                        select={select?.name}
                    />
                    <CompListComponent
                        season={season}
                        data={displaySlice}
                        userCnt={displaySlice?.data?.length}
                        type={v2Type === 'side' ? v2Type : undefined}
                    />
                </div>
            </div>
            <Footer />
        </div>
    );
}

export default ClashV2SeasonPage;
