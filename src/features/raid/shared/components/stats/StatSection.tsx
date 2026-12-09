import { containerDarkBG } from "@/styles/container";
import InfoIcon from "@/components/icons/InfoIcon";
import { ReactNode } from "react";

// 통계 섹션 제목 + 부제 + 설명 툴팁 + 내용
const StatSection = ({ title, subtitle, info, children }: { title: string, subtitle?: string, info?: string, children: ReactNode }) => {
    return (
        <div className={`dark:brightness-90 w-full mx-auto flex flex-col gap-y-2.5 p-4 rounded-xl border border-zinc-300 dark:border-zinc-700 ${containerDarkBG}`}>
            <div className="flex flex-col justify-center">
                <div className={`flex items-center ${subtitle ? "mb-0.5" : "mb-3"}`}>
                    <span className="text-xl font-bold mr-2 dark:text-zinc-200">{title}</span>
                    {info && <InfoIcon text={info} />}
                </div>
                {subtitle && (
                    <span className="mb-2.5 text-[12px] text-gray-700 dark:text-zinc-400">{subtitle}</span>
                )}
            </div>
            {children}
        </div>
    );
};

export default StatSection;