import { UsageRank } from "../../types/statTypes";
import RankBarRow from "./RankBarRow";

// 순위 막대 목록
// subText: 사도 이름 아래에 작게 표시할 보조 문구
const RankBarList = ({
    label, ranks, total, subText, crown
}: {
    label: string;
    ranks: UsageRank[];
    total: number;
    subText?: (name: string) => string;
    crown?: boolean; // 1~3위 순위 숫자를 왕관 이미지로 대체
}) => {
    const rows = ranks.flatMap(({ rank, names, count }) => names.map(name => ({ rank, name, count })));

    // 횟수 칸 너비: 분모와 같은 자릿수의 분자까지 들어가는 만큼
    const countWidth = `${String(total).length * 2 + 1}ch`;

    return (
        <div className="flex flex-col min-w-0 p-2 gap-y-2">
            <span className="text-[13px] font-bold text-gray-700 dark:text-zinc-400">{label}</span>

            <div className="mt-2 flex flex-col gap-y-2 dark:text-zinc-200">
                {rows.map(({ rank, name, count }) => (
                    <RankBarRow
                        key={name}
                        rank={rank}
                        iconName={name}
                        label={name}
                        subText={subText?.(name)}
                        count={count}
                        total={total}
                        countWidth={countWidth}
                        crown={crown} />
                ))}
            </div>
        </div>
    );
};

export default RankBarList;