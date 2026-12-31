import { createRaidCodec, isCompactRaidData, UnknownRaidTextError } from './raidDataCodec.js';

let codecPromise: Promise<ReturnType<typeof createRaidCodec>> | undefined;

function loadCodec() {
    if (!codecPromise) {
        codecPromise = fetch('/data/catalogs/raid.json', { cache: 'no-cache' })
            .then(response => {
                if (!response.ok) throw new Error('레이드 카탈로그를 불러올 수 없습니다.');
                return response.json();
            })
            .then(createRaidCodec)
            .catch(error => { codecPromise = undefined; throw error; });
    }
    return codecPromise;
}

export async function decodeRaidJson<T>(data: unknown): Promise<T> {
    if (!isCompactRaidData(data)) return data as T;
    try {
        return (await loadCodec()).decode(data) as T;
    } catch (error) {
        if (!(error instanceof UnknownRaidTextError)) throw error;
        codecPromise = undefined;
        return (await loadCodec()).decode(data) as T;
    }
}
