import { useTheme } from "@/hooks/useTheme";
import { getSeasonName } from "@/utils/function";

export interface StackColumn {
    season: number;
    values: number[]; // 아래 칸부터 쌓는 순서
    topLabel?: string; // 막대 위에 표시할 값
    tooltip: string;
}

// 시즌별 누적 막대
const SeasonStackBars = ({ columns, legends }: { columns: StackColumn[]; legends: string[] }) => {
    const { theme } = useTheme();
    const isDark = theme === "dark";

    // 아래 칸일수록 진함, 위로 갈수록 옅게
    const getColor = (index: number) => {
        const alpha = 1 - (index / Math.max(legends.length - 1, 1)) * 0.75;

        return `rgba(${isDark ? "136,132,216" : "85,71,175"},${alpha})`;
    };

    return (
        <div className="w-full min-w-0 overflow-x-auto">
            <div className="w-full min-w-[300px] flex flex-col gap-y-3">
                <div className="flex gap-x-1.5 sm:gap-x-2">
                    {columns.map(({ season, values, topLabel, tooltip }) => (
                        <div
                            key={season}
                            className="flex min-w-0 flex-1 flex-col items-center"
                            data-tooltip-id="my-tooltip"
                            data-tooltip-content={`${getSeasonName(season)}\n${tooltip}`}>
                            <span className="h-4 xs:text-[12px] text-[10px] font-bold leading-4 dark:text-zinc-200">
                                {topLabel}
                            </span>

                            <div className="mt-1 flex h-[140px] w-full flex-col-reverse">
                                {values.map((value, index) => (
                                    <div key={legends[index]} style={{ flex: `${value} 0 0`, backgroundColor: getColor(index) }} />
                                ))}
                            </div>

                            <span className="mt-1 text-[12px] text-gray-700 dark:text-zinc-400">
                                {Number(season) >= 10000 ? `베타 시즌${Number(season) - 10000}` : `시즌${season}`}
                            </span>
                        </div>
                    ))}
                </div>

                <div className="mb-3 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[12px] text-gray-700 dark:text-zinc-400">
                    {legends.map((legend, index) => (
                        <span key={legend} className="flex items-center gap-x-1">
                            <span className="block h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: getColor(index) }} />
                            {legend}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SeasonStackBars;