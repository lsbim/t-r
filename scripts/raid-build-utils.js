const RESONANCE_BASE_NAMES = ['우로스', '비비(신성)'];

// 우로스 -> false, 우로스(순수) -> true
export const isResonanceVariant = name =>
    RESONANCE_BASE_NAMES.some(base => name !== base && name.startsWith(base));

// 우로스(냉정) -> 우로스, 비비(신성)(냉정) -> 비비(신성)
export const normalizeCharName = name =>
    RESONANCE_BASE_NAMES.find(base => name !== base && name.startsWith(base)) ?? name;
