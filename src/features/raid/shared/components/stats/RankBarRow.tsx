import CharacterIcon from "@/components/icons/CharacterIcon";

interface RankBarRowProps {
    rank: number;
    iconName: string; // micro 아이콘으로 보여줄 사도 이름
    label: string; // 이름 칸에 보여줄 문구
    subText?: string; // 이름 아래에 작게 표시할 보조 문구
    count: number;
    total: number; // 막대 길이와 오른쪽 분모의 기준
    countWidth: string; // 오른쪽 횟수 칸 너비 (목록 안에서 같아야 막대 시작점이 맞음)
    wideName?: boolean; // 긴 이름(사복 이름 등)을 위해 이름 칸을 넓힘
    crown?: boolean; // 1~3위 순위 숫자를 왕관 이미지로 대체
    topCount?: number; // 있으면 막대를 둘로 그림: 진한 막대는 count/topCount(1위 기준), 연한 막대는 count/total
}

// 막대 길이(%)
const toPercent = (value: number, base: number) => (base === 0 ? 0 : Math.min(100, (value / base) * 100));
const round1 = (value: number) => Math.round(value * 10) / 10;

// 순위 막대 목록의 한 줄
const RankBarRow = ({ rank, iconName, label, subText, count, total, countWidth, wideName, crown, topCount }: RankBarRowProps) => (
    <div className="flex items-center gap-x-2">
        <span className={`flex shrink-0 items-center justify-center text-[13px] font-bold ${crown ? "w-6" : "w-4"}`}>
            {crown && rank <= 3
                ? <img src={`/images/ui/crown${rank}.webp`} alt={`${rank}위`} className="w-6" />
                : rank}
        </span>

        <CharacterIcon name={iconName} type="micro" />

        <div className={wideName ? "flex min-w-0 flex-1 flex-col gap-y-1 sm:flex-row sm:items-center sm:gap-x-2" : "contents"}>
            <span className={`flex flex-col leading-tight ${wideName ? "min-w-0 sm:w-[140px] sm:shrink" : "w-[72px] shrink-0"}`}>                <span className="truncate text-[13px]" title={label}>{label}</span>
                {subText && <span className="truncate text-[12px] text-gray-500 dark:text-zinc-400">{subText}</span>}
            </span>

            {topCount === undefined ? (
                <div className="h-2 min-w-[24px] flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-zinc-700">
                    <div
                        className="h-full rounded-full bg-[#8884d8]"
                        style={{ width: `${toPercent(count, total)}%` }} />
                </div>
            ) : (
                <div
                    className="flex min-w-[24px] flex-1 flex-col gap-y-[2px]"
                    data-tooltip-id="my-tooltip"
                    data-tooltip-content={`사용 횟수 ${count}/${total}\n사용률 ${round1(toPercent(count, total))}%`}
                >
                    <div className="h-[5px] overflow-hidden rounded-full bg-gray-200 dark:bg-zinc-700">
                        <div
                            className="h-full rounded-full bg-[#4338ca] dark:bg-[#cfccfa]"
                            style={{ width: `${toPercent(count, topCount)}%` }} />
                    </div>
                    {/* 사용률: 연한 막대 */}
                    <div className="h-[5px] overflow-hidden rounded-full bg-gray-200 dark:bg-zinc-700">
                        <div
                            className="h-full rounded-full bg-[#8884d8]"
                            style={{ width: `${toPercent(count, total)}%` }} />
                    </div>
                </div>
            )}
        </div>

        <span className="shrink-0 text-right text-[12px]" style={{ width: countWidth }}>
            <span>{count}</span>
            <span className="text-gray-500 dark:text-zinc-400">/{total}</span>
        </span>
    </div>
);

export default RankBarRow;