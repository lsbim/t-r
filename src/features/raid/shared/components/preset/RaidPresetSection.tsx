import { useMemo, useState } from 'react';
import SlideColorNav from '@/components/SlideColorNav';
import { containerDarkBG } from '@/styles/container';
import type { CompactPresetData, PresetKind } from '@/types/presetCompactTypes';
import type { PresetCatalog } from '@/types/presetTypes';
import {
    popularHeroCombos, presetHeroId, presetRankBuckets, type PresetRange, type PresetStats
} from '@/utils/presetStats';
import SelectRankHistogramChart from '../select/SelectRankHistogramChart';
import { parseResonanceBaseName } from '@/utils/resonanceFunction';

const panel = `rounded-xl border border-zinc-300 dark:border-zinc-700 ${containerDarkBG} p-4`;
const labels: Record<PresetKind, string> = { artifact: '아티팩트', spell: '스펠', cheer: '응원' };
const colors = ['#EDC948', '#E15759', '#59A14F', '#76B7B2', '#B07AA1', '#F28E2B', '#FF9DA7', '#9C755F'];
const percent = (n: number, d: number) => d ? (100 * n / d).toFixed(1) : '0.0';
const nameFor = (catalog: PresetCatalog, kind: PresetKind | 'authority', id: number) =>
    catalog[kind]?.[String(id)] ?? `#${id}`;

const gradeStyles: Record<number, { background: string; ring: string }> = {
    1: { background: 'bg-grade-1', ring: 'ring-grade-1' },
    2: { background: 'bg-grade-2', ring: 'ring-grade-2' },
    3: { background: 'bg-grade-3', ring: 'ring-grade-3' },
    4: { background: 'bg-grade-4', ring: 'ring-grade-4' },
    5: { background: 'bg-grade-5', ring: 'ring-grade-5' },
};

function PresetImage({ id, kind, name, catalog, size = 'small' }: {
    id: number; kind: PresetKind | 'authority'; name: string; catalog: PresetCatalog; size?: 'tiny' | 'small' | 'large';
}) {
    const src = `/images/${kind === 'artifact' ? 'artifacts' : 'spells'}/${id}.webp`;
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const dimensions = size === 'tiny' ? 'w-[18px] h-[18px]' : size === 'large' ? 'w-12 h-12' : 'w-7 h-7';
    const grade = gradeStyles[catalog.cardRarity?.[String(id)]];
    const gradeClass = grade
        ? kind === 'artifact' ? grade.background : `ring-2 ${grade.ring}`
        : 'bg-zinc-100 dark:bg-zinc-800';
    return <span className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl ${gradeClass} ${dimensions}`}
        title={name} aria-label={name}>
        {kind === 'authority' || failedSrc === src
            ? <span aria-hidden className="text-[9px] font-bold text-[#8884d8]">{name.slice(0, 2)}</span>
            : <img src={src} alt="" loading="lazy" decoding="async" className="w-full h-full object-contain"
                onError={() => setFailedSrc(src)} />}
    </span>;
}

export function PresetLoadNotice() {
    return <p role="alert" className={`${panel} text-sm text-zinc-600 dark:text-zinc-300`}>
        프리셋 집계를 불러오지 못했습니다.
    </p>;
}

export function PresetItemBadge({ id, kind, catalog, large = false }: {
    id: number; kind: PresetKind | 'authority'; catalog: PresetCatalog; large?: boolean;
}) {
    const name = nameFor(catalog, kind, id);
    return <span className="inline-flex items-center gap-1 min-w-0" title={name}>
        <PresetImage id={id} kind={kind} name={name} catalog={catalog} size={large ? 'large' : 'small'} />
        <span className="truncate text-[12px] font-semibold">{name}</span>
    </span>;
}

export function PresetArtifactIcons({ ids, catalog }: { ids: number[]; catalog: PresetCatalog }) {
    return <span className="inline-flex items-center justify-center gap-[2px]">
        {ids.map((id, i) => <PresetImage key={`${id}-${i}`} id={id} kind="artifact"
            name={nameFor(catalog, 'artifact', id)} catalog={catalog} size="tiny" />)}
    </span>;
}

export function PresetHeroArtifacts({ name, catalog, stats, detail = false, sourceSeason }: {
    name: string; catalog: PresetCatalog; stats: PresetStats; detail?: boolean; sourceSeason?: number | null;
}) {
    const id = presetHeroId(name, catalog);
    if (id === undefined) return null;
    const combos = popularHeroCombos(stats, id);
    if (!combos.length) return null;
    if (!detail) return <div className="flex justify-center mt-1"><PresetArtifactIcons ids={combos[0].ids} catalog={catalog} /></div>;
    const heroCount = stats.heroSamples.get(id) ?? 0;
    const rates = [...stats.items.artifact.values()]
        .map(item => ({ id: item.id, count: item.heroes.get(id) ?? 0 }))
        .filter(item => item.count > 0).sort((a, b) => b.count - a.count || a.id - b.id);
    return <div className="flex flex-col gap-4">
        <section className={panel}>
            <h3 className="font-bold">아티팩트 채용률</h3>
            <p className="text-xs text-zinc-500 mt-1">해당 사도 편성 공개 {heroCount}명 기준</p>
            {sourceSeason != null && <p className="text-xs text-amber-700 dark:text-amber-400">프리셋 원본 시즌 {sourceSeason} 기준</p>}
            {rates.map(item => <div key={item.id} className="flex items-center gap-2 py-1 text-xs">
                <PresetImage id={item.id} kind="artifact" name={nameFor(catalog, 'artifact', item.id)} catalog={catalog} />
                <span className="w-28 truncate" title={nameFor(catalog, 'artifact', item.id)}>{nameFor(catalog, 'artifact', item.id)}</span>
                <span className="flex-1 h-2 bg-zinc-200 dark:bg-zinc-700 rounded overflow-hidden">
                    <span className="block h-full bg-[#8884d8]" style={{ width: `${percent(item.count, heroCount)}%` }} />
                </span>
                <span className="whitespace-nowrap">{item.count}명 · {percent(item.count, heroCount)}%</span>
            </div>)}
        </section>
        <section className={panel}>
            <h3 className="font-bold">인기 아티팩트 조합</h3>
            <p className="text-xs text-zinc-500 mt-1">해당 사도의 공개 프리셋 기준</p>
            <div className="mt-2">
                {combos.slice(0, 5).map(({ ids, count }, i) => <div key={ids.join(',')}
                    className="flex items-center justify-between gap-2 py-2 border-b last:border-0 border-zinc-200 dark:border-zinc-700 text-xs">
                    <b>{i + 1}위</b>
                    <span className="flex gap-1 flex-wrap justify-center">{ids.map((item, j) =>
                        <PresetItemBadge key={`${item}-${j}`} id={item} kind="artifact" catalog={catalog} />)}</span>
                    <span className="whitespace-nowrap">{count}명 · {percent(count, stats.heroSamples.get(id) ?? 0)}%</span>
                </div>)}
            </div>
        </section>
    </div>;
}

function QuantityDistribution({ quantities, pickCount }: { quantities: Map<number, number>; pickCount: number }) {
    const entries = [...quantities].sort(([a], [b]) => a - b);
    if (!pickCount || !entries.length) return null;
    return <section className={panel}>
        <h3 className="font-bold">사용량 분포</h3>
        <p className="text-xs text-zinc-500">양수 기록이 있는 사용자 기준</p>
        <div className="flex h-6 rounded-md overflow-hidden gap-px my-2">
            {entries.map(([quantity, count], i) => <div key={quantity}
                title={`${quantity}개 · ${count}명 (${percent(count, pickCount)}%)`}
                className="flex items-center justify-center text-[12px] text-zinc-900"
                style={{ flex: count, backgroundColor: colors[i % colors.length] }}>
                {count / pickCount > 0.1 ? `${Math.round(100 * count / pickCount)}%` : ''}
            </div>)}
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
            {entries.map(([quantity, count], i) => <span key={quantity}>
                <i className="inline-block w-2.5 h-2.5 rounded-sm mr-1" style={{ backgroundColor: colors[i % colors.length] }} />
                {quantity}개 · {count}명
            </span>)}
        </div>
    </section>;
}

function AuthoritySummary({ catalog, stats, season }: { catalog: PresetCatalog; stats: PresetStats; season: string }) {
    if (!stats.authoritySample) return null;
    const ids = [...new Set([...(catalog.soloEndAuthority[season] ?? []), ...stats.authorities.keys()])];
    const active = ids.filter(id => stats.authorities.has(id)).sort((a, b) =>
        (stats.authorities.get(b) ?? 0) - (stats.authorities.get(a) ?? 0));
    return <section className={panel}>
        <h3 className="font-bold">교주의 권능</h3>
        <p className="text-xs text-zinc-500">권능 기록 {stats.authoritySample}명 기준</p>
        <div className="flex h-3 rounded-md overflow-hidden gap-px my-2">
            {active.map((id, i) => <div key={id} title={`${nameFor(catalog, 'authority', id)} · ${percent(stats.authorities.get(id) ?? 0, stats.authoritySample)}%`}
                style={{ flex: stats.authorities.get(id), backgroundColor: colors[i % colors.length] }} />)}
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
            {ids.map(id => <span key={id}>
                {nameFor(catalog, 'authority', id)} · {stats.authorities.get(id) ?? 0}명 · {percent(stats.authorities.get(id) ?? 0, stats.authoritySample)}%
            </span>)}
        </div>
    </section>;
}

export default function RaidPresetSection({ data, catalog, stats, season, frontier, groups, group, setGroup, records, metric, sourceSeason }: {
    data: CompactPresetData; catalog: PresetCatalog; stats: PresetStats; season: string; frontier: boolean;
    groups: number[]; group: number | undefined; setGroup: (group: number) => void;
    records: { rank: number; duration?: number; coin?: number; score?: number }[];
    metric: 'duration' | 'coin' | 'score';
    sourceSeason?: number | null;
}) {
    const [kind, setKind] = useState<PresetKind>('artifact');
    const [selected, setSelected] = useState<Partial<Record<PresetKind, number>>>({});
    const kinds = (['artifact', 'spell', ...(frontier ? ['cheer'] : [])] as PresetKind[])
        .filter(k => stats.sample[k] > 0 && stats.items[k].size > 0);
    const current = kinds.includes(kind) ? kind : kinds[0] ?? 'artifact';
    const items = useMemo(() => [...stats.items[current].values()].sort((a, b) =>
        b.ranks.length - a.ranks.length || b.total - a.total || a.id - b.id), [stats, current]);
    const item = items.find(x => x.id === selected[current]) ?? items[0];
    const buckets = useMemo(() => item ? presetRankBuckets(item.ranks, stats.range) : [], [item, stats.range]);
    const sample = stats.sample[current];
    const recorded = item?.ranks.length ?? 0;
    const heroItems = item ? [...item.heroes].sort((a, b) => b[1] - a[1]) : [];
    const extremes = useMemo(() => {
        const ranks = new Set(item?.ranks ?? []);
        const values = records.filter(r => ranks.has(r.rank)).map(r => r[metric])
            .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
        return values.length ? [Math.min(...values), Math.max(...values)] : null;
    }, [item, records, metric]);
    const metricLabel = metric === 'duration' ? '시간' : metric === 'coin' ? '코인' : '점수';
    const metricValue = (value: number) => metric === 'duration' ? `${value}초` : value.toLocaleString();
    return <div className="flex flex-col gap-4 dark:text-zinc-200">
        <section className={panel}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold">프리셋 집계</h2>
                {groups.length > 1 && <select aria-label="프리셋 그룹" value={group} onChange={e => setGroup(Number(e.target.value))}
                    className="rounded border border-zinc-300 dark:bg-zinc-800 px-2 py-1">
                    {groups.map(g => <option key={g} value={g}>그룹 {g}</option>)}
                </select>}
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                {data.rows.length}/{data.listCount}명 공개
                {', '}갱신 {new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'short', timeStyle: 'short' }).format(new Date(data.listUpdatedAt))}
            </p>
            {kinds.length > 1 && <div className="mt-3 mb-3">
                <SlideColorNav key={kinds.join('-')} initCategory={current} tabs={kinds.map(k => ({ id: k, label: labels[k] }))}
                    color="text-[#5547af] dark:text-[#aaa6ff]" handler={id => setKind(id as PresetKind)} />
            </div>}
            <div className="grid md:grid-cols-[2fr_3fr] gap-4 items-start mt-3">
                <div className={panel}>
                    <h3 className="font-bold">{labels[current]} {current === 'artifact' ? '픽률' : '기록 픽률'}</h3>
                    {current !== 'artifact' && <p className="text-xs text-zinc-500">목록 확인 {sample}명 기준 · 카드 미기록은 사용 여부 미확인, 표시율은 하한</p>}
                    <div className="flex flex-col max-h-[580px] overflow-y-auto mt-2 gap-1">
                        {items.length === 0 && <p className="text-xs text-zinc-500">기록이 없습니다.</p>}
                        {items.map(entry => <button type="button" key={entry.id} onClick={() => setSelected(prev => ({ ...prev, [current]: entry.id }))}
                            aria-pressed={item?.id === entry.id}
                            className={`flex items-center gap-2 p-1.5 text-left rounded-md border ${item?.id === entry.id ? 'border-[#8884d8] bg-zinc-100 dark:bg-zinc-800' : 'border-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}>
                            <span className="min-w-0 flex-1"><PresetItemBadge id={entry.id} kind={current} catalog={catalog} /></span>
                            <span className="w-10 h-2 rounded-sm bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
                                <span className="block h-full bg-[#8884d8]" style={{ width: `${percent(entry.ranks.length, sample)}%` }} />
                            </span>
                            <span className="text-xs tabular-nums whitespace-nowrap">{percent(entry.ranks.length, sample)}%</span>
                        </button>)}
                    </div>
                </div>
                <div className="flex flex-col gap-4 min-w-0">
                    {item && <>
                        <section className={panel}>
                            <PresetItemBadge id={item.id} kind={current} catalog={catalog} large />
                            <p className="text-xs text-zinc-500 mt-1">
                                {current === 'artifact' ? `공개 ${sample}명 기준` : `목록 확인 ${sample}명 · 카드 값 확인 ${item.observed}명`}
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-center">
                                {[
                                    ['총 사용', item.total.toLocaleString()],
                                    ['사용자당 평균', (item.total / recorded).toFixed(2)],
                                    ['픽', `${recorded}명`],
                                    ['픽률', `${percent(recorded, sample)}%`]
                                ].map(([label, value]) => <div key={label}>
                                    <div className="text-xs text-zinc-500 dark:text-zinc-400">{label}</div>
                                    <b>{value}</b>
                                </div>)}
                            </div>
                            <p className="text-xs text-zinc-500 mt-2">최초 {Math.min(...item.ranks)}위 · 최종 {Math.max(...item.ranks)}위</p>
                            {extremes && <div className="grid grid-cols-2 gap-2 mt-2 text-center">
                                <div><div className="text-xs text-zinc-500">최소 {metricLabel}</div><b>{metricValue(extremes[0])}</b></div>
                                <div><div className="text-xs text-zinc-500">최대 {metricLabel}</div><b>{metricValue(extremes[1])}</b></div>
                            </div>}
                        </section>
                        <SelectRankHistogramChart rankDistribution={buckets} totalUses={recorded} />
                        <QuantityDistribution quantities={item.quantities} pickCount={recorded} />
                        {current === 'artifact' && heroItems.length > 0 && <section className={panel}>
                            <h3 className="font-bold mb-2">사용한 사도</h3>
                            <div className="flex flex-wrap gap-2">
                                {heroItems.map(([id, count]) => {
                                    const name = catalog.heroes[String(id)] ?? `#${id}`;
                                    return <div key={id} className="border border-zinc-300 dark:border-zinc-700 rounded-lg p-2 flex flex-col items-center text-xs">
                                        {catalog.heroes[String(id)] && <img alt="" loading="lazy" className="w-10 h-10 rounded-full object-cover"
                                            src={`/images/profile/${parseResonanceBaseName(name)?.baseName ?? name}.webp`} />}
                                        <b>{name}</b><span>{count}명</span>
                                    </div>;
                                })}
                            </div>
                        </section>}
                    </>}
                </div>
            </div>
        </section>
        {frontier && <AuthoritySummary catalog={catalog} stats={stats} season={season} />}
    </div>;
}
