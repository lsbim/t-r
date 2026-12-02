import Konva from "konva";
import React, { useEffect, useRef } from "react";
import { Group, Image, Rect, Shape, Text } from "react-konva";
import { HOVER_LIFT_Y, ROW_HEIGHT } from "./MainStage";
import { RaidNode } from "@/features/timeline/types/timelineTypes";
import { useTheme } from "@/hooks/useTheme";
import { usePopoverActions } from "@/features/timeline/hooks/usePopper";
import { dragState, hasHoverPointer, timelineEvents, timelineLayers } from "@/features/timeline/utils/timelineFunction";
import { RAID_CARD_HEIGHT, RAID_CARD_WIDTH } from "@/features/timeline/utils/timelineFunction";
import { getPersonalityColor, getPersonalityDarkColor } from "@/types/trickcalTypes";
import { getCachedImage } from "@/features/timeline/utils/imageCache";
import ImageNode from "../ImageNode";


const CARD = {
    w: RAID_CARD_WIDTH,
    h: RAID_CARD_HEIGHT,
};

const CORNER_RADIUS = 16;
const BORDER_WIDTH = 4;
const BG_OPACITY = 0.15;

// 하단 이름
const PLATE_BASE_Y = CARD.h - 20; // 양 끝단 높이
const HILL_HEIGHT = 8; // 중앙이 볼록하게 솟아오르는 높이 차이
const CP_Y = PLATE_BASE_Y - (HILL_HEIGHT * 2);

interface RaidCardProps {
    node: RaidNode;
    calX: number;
    rowY: number
}

const RaidCard: React.FC<RaidCardProps> = ({
    node,
    calX,
    rowY,
}) => {
    const { theme } = useTheme()
    const groupRef = useRef<Konva.Group>(null); // 카드를 감싸는 최상위 Group
    const cardTweenRef = useRef<Konva.Tween | null>(null);

    const isActiveRef = useRef(false);
    const homeLayerRef = useRef<Konva.Layer | null>(null);  // 전체 노드가 담긴 Layer 임시 저장용
    const cardId = useRef(Symbol()); // 카드 고유 Id(Symbol)
    const hitBoxRef = useRef<Konva.Rect>(null);

    const { showPopover, deactivateNow } = usePopoverActions();

    const offsetY = (ROW_HEIGHT - CARD.h) / 2;
    const adjustedY = rowY + offsetY;

    const activate = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
        if (!groupRef.current) return;

        timelineEvents.emitDeactivateAll(cardId.current);
        isActiveRef.current = true;

        hitBoxRef.current?.height(CARD.h + Math.abs(HOVER_LIFT_Y));

        const stage = e.target.getStage();
        if (stage) {
            const stageBox = stage.container().getBoundingClientRect();
            const nodeAbsX = groupRef.current.getAbsolutePosition().x;

            const targetY = adjustedY + HOVER_LIFT_Y;

            // 카드 영역 생성하여 전달
            const cardRect = new DOMRect(
                stageBox.left + nodeAbsX,
                stageBox.top + targetY,
                CARD.w,
                CARD.h - HOVER_LIFT_Y
            );
            // 팝오버 활성
            showPopover(
                { type: "raid", node },
                cardRect,
                deactivateAni);
        }

        const overlay = timelineLayers.getOverlayLayer();
        if (overlay) {
            if (!homeLayerRef.current) {
                homeLayerRef.current = groupRef.current?.getLayer();
            }
            groupRef.current?.moveTo(overlay);
        }
        groupRef.current?.moveToTop();

        cardTweenRef.current?.destroy();
        cardTweenRef.current = new Konva.Tween({
            node: groupRef.current,
            duration: 0.2,
            easing: Konva.Easings.EaseOut,
            y: adjustedY + HOVER_LIFT_Y,
        });
        cardTweenRef.current.play();

    };

    const deactivateAni = () => {
        if (!groupRef.current) return;
        isActiveRef.current = false;

        hitBoxRef.current?.height(CARD.h);

        cardTweenRef.current?.destroy();
        cardTweenRef.current = new Konva.Tween({
            node: groupRef.current,
            duration: 0.25,
            easing: Konva.Easings.EaseOut,
            y: adjustedY,
            onFinish: () => {
                if (homeLayerRef.current && groupRef.current) {
                    groupRef.current.moveTo(homeLayerRef.current);
                }
            },
        });
        cardTweenRef.current.play();
    };

    useEffect(() => {
        const unsubscribe = timelineEvents.onDeactivateAll((excludeId?: symbol) => {
            if (excludeId === cardId.current) return;
            if (isActiveRef.current) deactivateNow();
        });

        return () => {
            unsubscribe();
        };
    }, []);

    const isGrayscale = 'isNonData' in node ? Boolean(node?.isNonData) : false;
    const personalityColor = isGrayscale
        ? "#71717A"
        : node.type === "deepClash"
            ? "#0f52a9"
            : (theme === 'dark'
                ? getPersonalityDarkColor(node?.personality!)
                : getPersonalityColor(node?.personality!));

    const markImageSrc = node.personality
        ? `/images/personality/보스_${node.personality}.webp`
        : `/images/personality/보스_무성격.webp`

    const markImage = getCachedImage(markImageSrc);

    const detailPath = node.type === "clash"
        ? `/clash/v1/${node.season}`
        : node.type === "clashV2"
            ? `/clash/v2/${node.season}`
            : node.type === "deepClash"
                ? `/deep/${node.season}`
                : `/frontier/${node.season}`

    return (
        <Group
            name="card"
            ref={groupRef}
            x={calX - CARD?.w / 2}
            y={adjustedY}
            onMouseEnter={(e) => {
                if (dragState.get() || !hasHoverPointer()) return;
                activate(e);
            }}
            onClick={(e) => {
                e.cancelBubble = true;
                if (dragState.get() || !hasHoverPointer()) return;
                if (!isGrayscale) {
                    window.open(detailPath, '_blank', 'noopener,noreferrer');
                }
            }}
            onTap={(e) => {
                if (dragState.get()) return;
                e.cancelBubble = true;

                if (isActiveRef.current) {
                    if (!isGrayscale) {
                        window.open(detailPath, '_blank', 'noopener,noreferrer');
                    }
                } else {
                    activate(e);
                }
            }}
        >
            {/* 활성 영역 터치 히트박스 */}
            <Rect
                ref={hitBoxRef}
                x={0}
                y={0}
                width={CARD.w}
                height={CARD.h}
                fill="transparent"
                perfectDrawEnabled={false}
            />
            {/* Rounded 처리 */}
            <Group
                clipFunc={(ctx) => {
                    ctx.beginPath();
                    ctx.moveTo(CORNER_RADIUS, 0);
                    ctx.lineTo(CARD.w - CORNER_RADIUS, 0);
                    ctx.quadraticCurveTo(CARD.w, 0, CARD.w, CORNER_RADIUS);
                    ctx.lineTo(CARD.w, CARD.h - CORNER_RADIUS);
                    ctx.quadraticCurveTo(CARD.w, CARD.h, CARD.w - CORNER_RADIUS, CARD.h);
                    ctx.lineTo(CORNER_RADIUS, CARD.h);
                    ctx.quadraticCurveTo(0, CARD.h, 0, CARD.h - CORNER_RADIUS);
                    ctx.lineTo(0, CORNER_RADIUS);
                    ctx.quadraticCurveTo(0, 0, CORNER_RADIUS, 0);
                    ctx.closePath();
                }}>

                {/* 카드 몸통(배경색) */}
                <Rect
                    width={CARD.w}
                    height={CARD.h}
                    fill="rgb(248,253,242)"
                    perfectDrawEnabled={false}
                />
                <Rect
                    width={CARD.w}
                    height={CARD.h}
                    fill={personalityColor}
                    opacity={BG_OPACITY}
                    perfectDrawEnabled={false}
                />

                {/* 보스 이미지 */}
                <ImageNode
                    node={node}
                    width={CARD.w}
                    x={0}
                    y={15}
                    isGrayscale={isGrayscale}
                />

                {/* 하단 이름 칸 */}
                <Shape
                    fill="#FFFFFF"
                    perfectDrawEnabled={false}
                    sceneFunc={(ctx, shape) => {
                        ctx.beginPath();
                        ctx.moveTo(0, CARD.h);
                        ctx.lineTo(CARD.w, CARD.h);
                        ctx.lineTo(CARD.w, PLATE_BASE_Y);
                        ctx.quadraticCurveTo(CARD.w / 2, CP_Y, 0, PLATE_BASE_Y);
                        ctx.closePath();
                        ctx.fillStrokeShape(shape);
                    }}
                />
            </Group>

            {/* 성격 이미지 */}
            {markImageSrc && (
                <Group
                    x={CARD.w / 2 - 25 / 2}
                    y={PLATE_BASE_Y - HILL_HEIGHT - 30 / 2}
                >
                    <MarkImage image={markImage} size={25} isGrayscale={isGrayscale} />
                </Group>
            )}

            {/* 보스명 */}
            <Text
                text={node.name}
                x={0}
                y={PLATE_BASE_Y - 3}
                width={CARD.w}
                height={CARD.h - PLATE_BASE_Y}
                align="center"  // 가로 중앙정렬
                verticalAlign="middle"  // 세로 중앙정렬
                fontSize={12}
                fontStyle="900"
                fill="#333333"
                perfectDrawEnabled={false}
            />

            {/* 성격 색상 테두리 */}
            <Rect
                width={CARD.w}
                height={CARD.h}
                cornerRadius={CORNER_RADIUS}
                stroke={personalityColor}
                strokeWidth={BORDER_WIDTH}
                perfectDrawEnabled={false}
            />
        </Group>
    );
};

const MarkImage: React.FC<{
    image: HTMLImageElement | null;
    size: number,
    isGrayscale: boolean
}> = ({
    image,
    size,
    isGrayscale,
}) => {
        const imageRef = React.useRef<Konva.Image>(null);

        useEffect(() => {
            if (!image || !imageRef.current || !isGrayscale) return;

            imageRef.current.cache();

            imageRef.current.getLayer()?.batchDraw();
        }, [image, isGrayscale]);

        if (!image) return null;

        return <Image
            ref={imageRef}
            image={image}
            width={size}
            height={size}
            filters={isGrayscale ? [Konva.Filters.Grayscale] : []}
        />;
    };

export default React.memo(RaidCard);
