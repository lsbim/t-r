// 260716 기준 프론티어 보스만 취급 중
interface Bosses {
    [name: string]: BossInfo
}

interface BossInfo {
    [level: string]: BossInfoDetail;
}

interface BossInfoDetail {
    hp: number;
    lastBarHp: number;
}

export const bosses: Bosses = {
    '우로스': {
        '마그맛2': {
            hp: 198859559796,
            lastBarHp: 39890716466
        }
    },
    'M.E.O.W': {
        '마그맛2': {
            hp: 99447779898,
            lastBarHp: 19945358233
        }
    },
    '크레용사용': {
        '마그맛2': {
            hp: 174029026350,
            lastBarHp: 34903456600
        }
    },
    '죽음': {
        '마그맛2': {
            hp: 223762093242,
            lastBarHp: 44877976332
        }
    },
    'R41-리뉴아': {
        '마그맛2': {
            hp: 99447779898,
            lastBarHp: 19945358233
        }
    }
}