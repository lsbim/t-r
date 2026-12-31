import { useSuspenseQuery } from "@tanstack/react-query";
import { ClashExternalData, ClashPlayerData, ClashSeasonData, ClashSummary } from "../types/clashTypes";
import { ClashV2SeasonData, ClashV2Summary } from "../types/clashV2Types";
import { FrontierExternalData, FrontierPlayerData, FrontierSeasonData, FrontierSummary } from "../types/frontierTypes";
import { LatestData } from "../types/latestTypes";
import { TrickcalRaidEn } from "../types/trickcalTypes";
import { RaidStatsFile } from "@/features/raid/shared/types/statTypes";
import { DeepClashSeasonData, DeepClashSummary } from "@/types/deepClashTypes";
import { decodeRaidJson } from "@/utils/loadRaidJson";


const fetchSeasonData = async (season: string, type: TrickcalRaidEn) => {
    // 시즌 번호가 유효한지 먼저 확인
    const numSeason = Number(season)
    if (!season || numSeason < 1) {
        throw new Error('유효하지 않은 시즌 번호입니다.');
    }
    const typeDir = type === 'clashV2' ? 'clash_v2' : type
    const response = await fetch(`/data/${typeDir}/${numSeason}.json`);

    if (!response.ok) {
        throw new Error(`시즌 ${numSeason} 데이터를 찾을 수 없습니다.`);
    }

    return decodeRaidJson<any>(await response.json());
};

export const fetchSummaryData = async (type: TrickcalRaidEn | 'latest', category: 'summary' | 'stats') => {

    const typeDir = type === 'clashV2' ? 'clash_v2' : type

    let response = category === 'summary' ? await fetch(`/data/${typeDir}/summaries.json`)
        : category === 'stats' ? await fetch(`/data/${typeDir}/stats.json`)
            : undefined;

    if (!response) return null;

    // 처음에 null로 해놓는 것보다 예외적인 부분에서만 덮어씌우는 방식이 낫다고 함
    if (type === 'latest') {
        response = await fetch(`/data/latest.json`);
    }

    if (!response.ok) {
        console.log(`시즌 데이터를 찾을 수 없습니다.`);
    }

    return decodeRaidJson<any>(await response.json());
};

export const useRaidData =
    <T extends FrontierSeasonData
        | FrontierExternalData
        | ClashSeasonData
        | ClashExternalData
        | ClashV2SeasonData
        | DeepClashSeasonData
        | DeepClashSummary
        | ClashSummary
        | FrontierSummary
        | ClashV2Summary
        | LatestData
        | RaidStatsFile>
        (
            type: TrickcalRaidEn | 'latest',
            category: 'season' | 'summary' | 'stats',
            season?: string
        ) => {
        // console.log(type, category, season)

        return useSuspenseQuery<T, Error>({
            queryKey: [type, category, season],
            queryFn: async () => {


                // 시즌 데이터를 불러올 경우
                if (season && type !== 'latest') {
                    const result = await fetchSeasonData(season!, type!);

                    // 사도 배열 내 중복된 이름이 있는지 체크
                    if (import.meta.env.DEV) {
                        if (result?.data && Array.isArray(result.data) && result?.type === 'season') {

                            result.data.forEach((playerData: FrontierPlayerData | ClashPlayerData, index: number) => {
                                if (playerData.arr && Array.isArray(playerData.arr)) {
                                    const nameSet = new Set(playerData.arr);

                                    // Set과 배열 크기가 다르면 중복 사도 있음
                                    if (nameSet.size !== playerData.arr.length) {
                                        console.warn(`Rank ${playerData.rank || (index + 1)}에 중복 사도 발견`, playerData.arr);
                                    }
                                }
                            });

                        }
                    }

                    return result;
                } else if (category !== 'season') {
                    return await fetchSummaryData(type, category);
                }
            },


            // 데이터가 한 번 로드되면 거의 변하지 않으므로 긴 캐시 시간 설정
            staleTime: 1000 * 60 * 60 * 1, // 1시간동간 fresh상태. 재요청이 필요없는 상태
            gcTime: 1000 * 60 * 60 * 1, // 1시간동안 메모리에 유지. 이후 GC가 처형

            // 백그라운드에서 리페치 비활성화 (정적 데이터이므로)
            refetchOnWindowFocus: false,
            refetchOnReconnect: false,
            refetchOnMount: false,

            // 재시도 설정 (네트워크 문제나 일시적 오류 대응)
            retry: 1,
        });
    };
