const GAIN_SUPERCOIN = {
    chance() {
        let effect = 1
        const mults = [
            [true, SHOP_BUYABLE_UPGRADES[4].effect()],
            [true, COIN_SINGLE_UPGRADES[13].effect_super()],
            [true, PRESTIGE_SINGLE_UPGRADES[13].effect()],
            [true, Math.pow(1.5, SUPERCRYSTAL_UPGRADES.checkAmount(11))],
            [true, MINERALS[1].effect3()],
            [true, BREAKPRESTIGE_SINGLE_UPGRADES[12].effect()],
            [true, SHARD_ACHIEVEMENTS[2].effect()],
            [true, FORTUNE_BOOSTS[4].effect()],
            [true, SHOP_BUYABLE_UPGRADES[11].effect()],
            [true, BALANCE_EFFECTS.plus.buff.chanceBuffer()],
            [ACHS.has(73), 1.1],
            [true, virusBoost(4)],
            [true, TREASURES.event.digitalization[3].permanent.effect()],
            [true, TREASURES.event.digitalization[2].temporary.effect()],
        ];
        mults.forEach(([cond, val]) => { if (cond) effect *= val; });

        if (ACHS.has(37)) effect += 1
        effect += TREASURES.event.digitalization[3].temporary.effect()

        return effect
    },
    multiplier() {
        let effect = 1;
        const mults = [
            [ACHS.has(44), 2],
            [true, ALGORITHM_TREE.effect(44)],
            [SHOP_SPECIAL_UPGRADES.checkAmount(7), OVERDRIVE.effect('type3')]
        ];
        mults.forEach(([cond, val]) => { if (cond) effect *= val; });
        return effect;
    },
    offline(x = calculateOfflineTime()) {
        let y = this.chance()
        return x / 10 * y
    },
}

const SUPERCOIN_GAIN_SECOND = {
    effect() {
        if (!SHOP_SPECIAL_UPGRADES.checkAmount(6)) return 0
        let chance = GAIN_SUPERCOIN.chance(), multiplier = GAIN_SUPERCOIN.multiplier()
        let coinGain = Decimal.log10(GAIN_COIN_SECOND.effect()+1)
        return (Math.pow(coinGain / 10 * (chance), 0.33)) / 10 * multiplier
    }
}

const DAILY_REWARDS = {
    daily: {
        min() {
            return 25 * this.multiplier();
        },
        max() {
            return 100 * this.multiplier()
        },
        multiplier() {
            let effect = 1
            const mults = [
                [true, SHOP_PERMANENT_UPGRADES[1].effect()],
                [true, SHOP_PERMANENT_UPGRADES[6].effect()],
                [ACHS.has(52), 2]
            ];
            mults.forEach(([cond, val]) => { if (cond) effect *= val; });
            return effect;
        }
    },
    export: {
        effect() {
            return 50 * SHOP_PERMANENT_UPGRADES[6].effect()
        }
    }
}

/**
 * Возвращает true если случайное число, которое генерируется при каждом клике равно 0
 * @returns получил ли супермонету игрок или нет
 */
function getSupercoin() {
    return randomNumber(0, (100 / GAIN_SUPERCOIN.chance()) - 1) === 0;
}

/**
 * Возвращает случайное число от минимума до максимума Ежедневной награды
 * @returns случайное число супермонет для награды
 */
function generateDailyReward() {
    return randomNumber(DAILY_REWARDS.daily.min(), DAILY_REWARDS.daily.max());
}

function getDailyReward() {
    // Если игрок ещё не получил ежедневную награду то выдаёт её
    if (!player.got_daily_reward) {
        let gain = generateDailyReward();
        player.supercoin.currency += gain;
        player.supercoin.total_currency += gain;
        player.supercoin.this_reflash_currency += gain
        player.got_daily_reward = true;
        dailyDesc.innerHTML = text.daily.true;
        toggleBadges(['badge-settings', 'badge-misc', 'badge-daily'], false);
    }  // Если игрок уже сегодня забирал награду до показывает текст сколько осталось до следующей
    else {
        dailyDesc.innerHTML = text.daily.false;
    }
    openWindow('daily', true);
}
