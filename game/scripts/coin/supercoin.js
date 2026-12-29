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
            [true, DIGITAL_BUYABLE_UPGRADES[1].effect()],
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
            [true, SHOP_BUYABLE_UPGRADES[4].hyper_effect()],
            [SHOP_SPECIAL_UPGRADES.checkAmount(7), OVERDRIVE.effect('type3')],
            [ACHS.has(79) && GAIN_SUPERCOIN.chance() >= 100, 1 + (GAIN_SUPERCOIN.chance()-100)/10000],
            [true, TREASURES.event.remembrance[2].temporary.effect()]
        ];
        mults.forEach(([cond, val]) => { if (cond) effect *= val; });
        return effect;
    },
    offline(x = calculateOfflineTime().gameTime) {
        let y = SUPERCOIN_GAIN_SECOND.effect()
        return x * y / 4
    },
}

const SUPERCOIN_GAIN_SECOND = {
    effect() {
        if (!SHOP_SPECIAL_UPGRADES.checkAmount(6)) return 0
        let chance = GAIN_SUPERCOIN.chance(), multiplier = GAIN_SUPERCOIN.multiplier()
        let coinGain = Decimal.log10(GAIN_COIN_SECOND.effect()+1)
        return (Math.pow(coinGain / 10 * chance, 0.2)) / 10 * multiplier
    }
}


/**
 * Возвращает true если случайное число, которое генерируется при каждом клике равно 0
 * @returns получил ли супермонету игрок или нет
 */
function getSupercoin() {
    return randomNumber(0, (100 / GAIN_SUPERCOIN.chance()) - 1) === 0;
}

