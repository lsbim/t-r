import { costumes } from "@/data/costumes";
import { CharInfoType } from "@/data/trickcalChar";
import { parseResonanceBaseName } from "@/utils/resonanceFunction";
import { PopularCostume, PopularCostumes, RaidStatSeason } from "../types/statTypes";

// 순위로 보여주는 최대 순위 (꼬까옷, 일반 각각)
const POPULAR_COSTUME_RANK_LIMIT = 5;

// 아이돌냐냐 이름 보정
const IDOL_SKIN_KEY = "아이돌";
const IDOL_COSTUME_NAME = "[아이돌: N.Y.A.N.Y.A]";

const costumeMap = new Map(costumes.map(costume => [costume.cosName, costume]));

type CostumeEntry = Omit<PopularCostume, "rank">;

// 횟수가 같으면 공동 순위, 다음 순위는 공동 인원만큼 건너뛰며 RANK_LIMIT위까지 담음
// sorted: 사용 횟수 순으로 정렬된 목록
const toCostumeRanks = (sorted: CostumeEntry[], limit: number): PopularCostume[] => {
    const ranks: PopularCostume[] = [];
    let rank = 0;
    let lastCount: number | null = null;

    sorted.forEach((item, index) => {
        if (item.count !== lastCount) {
            rank = index + 1;
            lastCount = item.count;
        }
        if (rank <= limit) ranks.push({ rank, ...item });
    });

    return ranks;
};

// 사복 집계(skinCounts)가 있는 시즌만 대상
// 사용률의 분모는 사복 출시 이후 시즌에 그 사도가 출전한 횟수만 더함
// (출시 전 시즌의 출전까지 넣으면 최근 출시된 사복의 사용률이 낮게 나옴)
export const calcPopularCostumes = (seasons: RaidStatSeason[], info: CharInfoType): PopularCostumes | null => {
    const skinSeasons = seasons.filter(season => season.skinCounts);
    if (skinSeasons.length === 0) return null;

    // 시즌별 사도 출전 횟수 (모든 열 합)
    const slotsBySeason = skinSeasons.map(season => {
        const slots = new Map<string, number>();
        season.rates.forEach(({ name, count }) => slots.set(name, (slots.get(name) ?? 0) + count));
        return slots;
    });

    // 통계 기간 합산 사복 사용 횟수
    const used = new Map<string, number>();
    skinSeasons.forEach(season => {
        Object.entries(season.skinCounts ?? {}).forEach(([skin, count]) => {
            const cosName = skin === IDOL_SKIN_KEY ? IDOL_COSTUME_NAME : skin;
            used.set(cosName, (used.get(cosName) ?? 0) + count);
        });
    });

    const pretty: CostumeEntry[] = [];
    const normal: CostumeEntry[] = [];
    used.forEach((count, cosName) => {
        const costume = costumeMap.get(cosName);
        if (!costume) return;

        const charName = parseResonanceBaseName(costume.charName)?.baseName ?? costume.charName;
        if (!info[charName]) return;

        const total = skinSeasons.reduce((sum, season, index) => (
            costume.launchDate <= season.startDate ? sum + (slotsBySeason[index].get(charName) ?? 0) : sum
        ), 0);
        if (total === 0) return;

        (costume.lvl === "pretty" ? pretty : normal).push({ cosName, charName, count, total });
    });

    const sortByCount = (a: CostumeEntry, b: CostumeEntry) =>
        b.count - a.count || a.cosName.localeCompare(b.cosName, "ko");

    return {
        pretty: toCostumeRanks(pretty.sort(sortByCount), POPULAR_COSTUME_RANK_LIMIT),
        normal: toCostumeRanks(normal.sort(sortByCount), POPULAR_COSTUME_RANK_LIMIT),
        firstSeason: skinSeasons[0].season,
        lastSeason: skinSeasons[skinSeasons.length - 1].season,
    };
};