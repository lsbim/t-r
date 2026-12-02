import Konva from "konva";

export const DAY_PX = 12;
export const START_DATE = new Date(2023, 8, 27);
export const RAID_CARD_WIDTH = 100;
export const RAID_CARD_HEIGHT = 120;
export const RAID_CARD_GAP = 8;

export function dateToPx(dateStr: string): number {
    const date = new Date(dateStr);
    const days = Math.floor((date.getTime() - START_DATE.getTime()) / 86400000);
    return days * DAY_PX;
}

export function getDateCardPositions(dates: string[]): number[] {
    return dates.map((date, index) => {
        if (index === 0) return dateToPx(date);

        const prevDate = new Date(dates[index - 1]);
        const currDate = new Date(date);
        const diffDays = Math.floor((currDate.getTime() - prevDate.getTime()) / 86400000);

        return diffDays < 2
            ? dateToPx(dates[index - 1]) + 2 * DAY_PX
            : dateToPx(date);
    });
}

// 마우스 등 호버를 지원하는 입력 장치가 있는지 확인
export function hasHoverPointer(): boolean {
    return window.matchMedia(
        "(any-hover: hover) and (any-pointer: fine)"
    ).matches;
}

// Event Emitter
type DeactivateListener = (excludeId?: symbol) => void;

const listeners = new Set<DeactivateListener>();

export const timelineEvents = {
    onDeactivateAll: (fn: DeactivateListener) => {
        listeners.add(fn);
        return () => listeners.delete(fn);
    },
    // excludeId와 동일한 symbol 카드는 신호를 무시
    emitDeactivateAll: (excludeId?: symbol) => {
        listeners.forEach(fn => fn(excludeId));
    },
};

// 애니메이션 전용 Layer
let overlayLayer: Konva.Layer | null = null;

export const timelineLayers = {
    setOverlayLayer: (layer: Konva.Layer | null) => {
        overlayLayer = layer;
    },
    getOverlayLayer: (): Konva.Layer | null => overlayLayer,
};

let mainStage: Konva.Stage | null = null;

export const timelineStage = {
    set: (stage: Konva.Stage | null) => {
        mainStage = stage;
    },
    get: (): Konva.Stage | null => mainStage,
};

// isDragging 상태 파악을 전역 변수로 변경
let isDraggingNow = false;

export const dragState = {
    set: (value: boolean) => { isDraggingNow = value; },
    get: (): boolean => isDraggingNow,
};

