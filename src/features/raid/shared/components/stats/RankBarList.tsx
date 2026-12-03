import CharacterIcon from "@/components/icons/CharacterIcon";
import { UsageRank } from "../../types/statTypes";

// 순위 막대 목록
const RankBarList = ({ label, ranks, total }: { label: string; ranks: UsageRank[]; total: number }) => {
    const rows = ranks.flatMap(({ rank, names, count }) => names.map(name => ({ rank, name, count })));

    // 횟수 칸 너비: 분모와 같은 자릿수의 분자까지 들어가는 만큼
    const countWidth = `${String(total).length * 2 + 1}ch`;

    return (
        <div className="flex flex-col min-w-0 p-2 gap-y-2">
            <span className="text-[13px] font-bold text-gray-700 dark:text-zinc-400">{label}</span>

            <div className="mt-2 flex flex-col gap-y-2 dark:text-zinc-200">
                {rows.map(({ rank, name, count }) => (
                    <div key={name} className="flex items-center gap-x-2">
                        <span className="w-4 shrink-0 text-center text-[13px] font-bold">{rank}</span>

                        <CharacterIcon name={name} type="micro" />

                        <span className="w-[72px] shrink-0 truncate text-[13px]" title={name}>{name}</span>

                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-zinc-700">
                            <div
                                className="h-full rounded-full bg-[#8884d8]"
                                style={{ width: `${(count / total) * 100}%` }} />
                        </div>

                        <span className="shrink-0 text-right text-[12px]" style={{ width: countWidth }}>
                            <span>{count}</span>
                            <span className="text-gray-500 dark:text-zinc-400">/{total}</span>
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RankBarList;