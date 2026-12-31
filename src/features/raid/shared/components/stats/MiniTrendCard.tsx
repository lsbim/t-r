import { useTheme } from "@/hooks/useTheme";
import {
    CategoryScale,
    Chart as ChartJS,
    ChartOptions,
    LinearScale,
    LineElement,
    PointElement,
    Tooltip,
} from "chart.js";
import annotationPlugin from "chartjs-plugin-annotation";
import type { ReactNode } from "react";
import { Line } from "react-chartjs-2";

ChartJS.register(
    annotationPlugin,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
);
interface DifficultyChange {
    index: number;  // 새로운 난이도가 시작되는 시즌 인덱스
    level: string | number;  // 변경된 난이도
    label?: string; // 난이도 대신 표시할 이벤트 문구
}

interface MiniTrendCardProps {
    label: string;
    displayLabel?: string;
    values: (number | null)[]; // 시즌 순서 (마지막이 최신 시즌)
    seasonLabels: string[]; // values와 같은 순서
    format: (value: number) => string;
    yRange?: { min: number; max: number };
    difficultyChanges?: DifficultyChange[];
    children?: ReactNode;
    tooltipLabel?: (value: number, index: number) => string;

    // 외부에서 선택한 시즌 인덱스 및 변경 콜백
    activeIndex?: number;
    onActiveIndexChange?: (index: number) => void;
}

// 최신 시즌 값 + 직전 시즌 값 + 시즌별 추이 선
const MiniTrendCard = ({
    label,
    displayLabel,
    values,
    seasonLabels,
    format,
    yRange,
    difficultyChanges,
    children,
    tooltipLabel,

    activeIndex,
    onActiveIndexChange,
}: MiniTrendCardProps) => {

    const { theme } = useTheme();
    const themeColor = theme === 'dark' ? '#AAAAAA' : '#666666'

    const lastIndex = values.length - 1;
    const displayIndex = activeIndex ?? lastIndex;

    const current = values[displayIndex] ?? null;
    const prev = displayIndex > 0
        ? values[displayIndex - 1] ?? null
        : null;

    const highestValue = values.reduce<number>((max, value) => value === null ? max : Math.max(max, value), -Infinity);
    const chartYRange = yRange?.max !== undefined && highestValue >= yRange.max * 0.9
        ? { ...yRange, max: yRange.max * 1.1 }
        : yRange;

    // 난이도 변경 시즌 인덱스와 난이도명
    const difficultyByIndex = new Map(
        (difficultyChanges ?? [])
            .filter(({ index }) => index > 0 && index <= lastIndex)
            .map(({ index, level, label }) => [
                index,
                label ?? (String(level).includes('맛') ? String(level) : `${level}단계`),
            ])
    );

    // 난이도 변경 경계선
    const difficultyAnnotations: Record<string, any> = {};

    difficultyByIndex.forEach((_, index) => {
        difficultyAnnotations[`difficulty_${index}`] = {
            type: 'line',
            xMin: index - 0.5,
            xMax: index - 0.5,
            borderColor: themeColor,
            borderWidth: 1,
            borderDash: [3, 3],
            drawTime: 'beforeDatasetsDraw',
            clip: false,
        };
    });

    const chartData = {
        labels: seasonLabels,
        datasets: [{
            label,
            data: values,
            borderColor: themeColor,
            backgroundColor: '#8884d8',
            borderWidth: 2,
            tension: 0.1,

            pointRadius: values.map((_, i) => (i === displayIndex ? 4 : 0)),
            pointBackgroundColor: '#8884d8',  // 점 내부 색상
            pointBorderColor: 'transparent',  // 점 테두리 제거
            pointBorderWidth: 0,              // 기본 테두리 두께 제거

            pointHoverRadius: 6,
            pointHoverBackgroundColor: '#8884d8',
            pointHoverBorderColor: 'transparent',
            pointHoverBorderWidth: 0,
            spanGaps: false,
        }],
    };

    const chartOptions: ChartOptions<'line'> = {
        responsive: true,
        maintainAspectRatio: false,
        resizeDelay: 0,
        interaction: { mode: 'index', intersect: false, axis: 'x' },
        onHover: (_event, elements) => {
            if (_event.native?.type.startsWith('touch')) return;
            const index = elements[0]?.index;

            if (index !== undefined && values[index] != null) {
                onActiveIndexChange?.(index);
            }
        },

        onClick: (_event, elements) => {
            const index = elements[0]?.index;

            if (index !== undefined && values[index] != null) {
                onActiveIndexChange?.(index);
            }
        },
        plugins: {
            legend: { display: false },
            annotation: {
                annotations: difficultyAnnotations,
            },
            tooltip: {
                filter: item => item.parsed.y !== null,
                callbacks: {
                    title: items => seasonLabels[items[0].dataIndex],
                    label: tooltipLabel
                        ? item => tooltipLabel(item.parsed.y as number, item.dataIndex)
                        : item => ` ${format(item.parsed.y as number)}`,
                },
                backgroundColor: 'rgba(30, 30, 33, 0.8)',
                titleColor: 'white',
                bodyColor: 'white',
                borderColor: '#e2e8f0',
                borderWidth: 1,
                cornerRadius: 6,
                displayColors: false,
            },
        },
        scales: {
            x: {
                display: true,

                grid: {
                    display: false,
                },

                border: {
                    display: false,
                },

                ticks: {
                    color: themeColor,
                    font: {
                        size: 11,
                    },
                    autoSkip: false,
                    maxRotation: 0,
                    minRotation: 0,
                    align: 'inner',
                    padding: 2,

                    // 첫 시즌과 마지막 시즌만 표시
                    callback: (_value, index) => {
                        const season = seasonLabels[index];
                        const difficulty = difficultyByIndex.get(index);

                        // 난이도가 변경된 시즌은 두 줄로 표시
                        if (difficulty) {
                            return ['', difficulty];
                        }

                        if (index === 0 || index === lastIndex) {
                            return season;
                        }

                        return '';
                    },
                },
            },
            y: { display: false, grace: '10%', ...chartYRange },
        },
        layout: {
            padding: {
                top: 15,
                right: 8,
                left: 8,
                bottom: 0,
            },
        },
    };

    return (
        <div className="flex flex-col min-w-0 p-2">
            <div className="flex items-start justify-between gap-x-3">
                <div className="flex flex-col min-w-0 gap-x-1">
                    {/* 지표 제목 + 설명 */}
                    <div className="flex flex-col justify-center">
                        <span className="text-[13px] font-bold text-gray-700 dark:text-zinc-400">
                            {displayLabel ?? label}
                        </span>
                    </div>

                    {/* 최신 시즌 + 직전 시즌 */}
                    <div className="flex lg:flex-row flex-col items-baseline gap-x-2 dark:text-zinc-200">
                        <span className="text-2xl font-bold">
                            {current === null ? '-' : format(current)}
                        </span>

                        {prev !== null && (
                            <span className="text-[12px] text-gray-700 dark:text-zinc-400">
                                직전 시즌 {format(prev)}
                            </span>
                        )}
                    </div>
                </div>

                <div className="min-w-[80px] h-[100px] flex justify-items-center relative">
                    {children}
                </div>
            </div>

            {/* 추이 차트 */}
            <div className="h-[120px]">
                <Line data={chartData} options={chartOptions} />
            </div>
        </div>
    );
};

export default MiniTrendCard;
