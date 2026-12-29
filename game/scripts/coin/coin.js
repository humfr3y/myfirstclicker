const GAIN_COIN_CLICK = { // GAIN_COIN_CLICK
    base_effect() { //no_softcap_effect()
        let effect = new Decimal("1")

        // БАЗОВЫЕ МНОЖИТЕЛИ
        const mults = [
            [true, COIN_BUYABLE_UPGRADES[3].effect()],
            [true, COIN_SINGLE_UPGRADES[12].effect()],
            [true, COIN_SINGLE_UPGRADES[23].effect()],
            [true, SHOP_BUYABLE_UPGRADES[1].effect()],
            [true, SHOP_BUYABLE_UPGRADES[8].effect()],
            [true, SHOP_BUYABLE_UPGRADES[1].hyper_effect()],
            [true, CHALLENGE[1].effect()],
            [true, GAIN_COIN.effect()] // Всегда применяется
        ]
        mults.forEach(([cond, val]) => { if (cond) effect = effect.mul(val); });

        // ЭФФЕКТ ИСПЫТАНИЙ
        effect = effect.pow(CHALLENGE[6].effect())

        // ОСЛАБЛЕНИЯ ИСПЫТАНИЙ
        const isPc1or7 = checkChallenge_Specific(null, [1, 7]);
        const isPc2or7 = checkChallenge_Specific(null, [2, 7]);
        if (isPc1or7) {
            effect = PENALTIES.apply1(effect.div(100000).sqrt());
        } else if (checkChallenge_Specific([1])) {
            effect = PENALTIES.apply1(effect);
        }
        if (isPc2or7) {
            effect = PENALTIES.apply7(effect);
            if (effect.gt(0)) {
                effect = PENALTIES.apply12(PENALTIES.apply8(effect));
            }
        } else {
            if (checkChallenge_Specific([7])) effect = PENALTIES.apply7(effect);
            else if (checkChallenge_Specific([8])) effect = PENALTIES.apply8(effect);
            else if (checkChallenge_Specific([12])) effect = PENALTIES.apply12(effect);
        }
        if (checkChallenge_Specific([4])) effect = effect.sqrt();

        if (checkChallenge_SeparateType('prestige') && !checkChallenge_Specific(null, [8])) effect = effect.pow(0.5)
        if (checkChallenge_Specific(null, [8])) effect = effect.pow(0.4)
        if (checkChallenge_SeparateType()) effect = effect.pow(0.75)
        if (checkChallenge_Specific([10])) effect = effect.pow(0.67)

        if (checkChallenge_SeparateType()) effect = effect.mul(DIGITAL_BUYABLE_UPGRADES[3].effect())
        if (checkChallenge_AtAll()) effect = effect.mul(DIGITAL_BUYABLE_UPGRADES[5].effect())
        
        return effect
    },
    softcap_start() {
        let softcapStart = 1e13

        if (checkChallenge_Specific([9], [2, 7])) {
            softcapStart = 1e6
        }
        if (checkChallenge_Specific([2], [1, 7])) {
            softcapStart = 10
        }

        softcapStart *= CHALLENGE[9].effect()
        softcapStart *= MINERALS[2].effect2()
        // ПЕРЕПИСАТЬ БАЛАНС ШТУКИ В ОБЪЕКТ БАЛАНСА И ТУТ ПОДПРАВИТЬ. 
        softcapStart *= BALANCE_EFFECTS.plus.buff.coinGainSoftcapPusher()
        softcapStart /= BALANCE_EFFECTS.minus.nerf.coinGainSoftcapPuller()
        // if (BALANCE_SINGLE_UPGRADES.checkAmount(11)) softcap_start *= BALANCE_EFFECTS.plus.buff.coinGainSoftcapPusher;
        // if (BALANCE_SINGLE_UPGRADES.checkAmount(12)) softcap_start /= BALANCE_EFFECTS.minus.nerf.coinGainSoftcapPuller;
        softcapStart *= SHOP_BUYABLE_UPGRADES[10].hyper_effect()
        return softcapStart
    },
    softcap_power() {
        let softcapPower = 0.4 
        switch (true) {
            case PRESTIGE_SINGLE_UPGRADES.checkAmount(11):
                softcapPower = 0.45
                break;
            case ALGORITHM_TREE.checkAmount(72):
                softcapPower = 0.5
                break;
            default:
                break;
        }
        if (checkChallenge_Specific([9], [2, 7])) {
            softcapPower = Math.pow(softcapPower, 2);
        }
        softcapPower += SHOP_BUYABLE_UPGRADES[8].hyper_effect()
        return softcapPower
    },
    post_softcap_effect() {
        let effect = new Decimal("1")
        const mults = [
            [true, ALGORITHM_TREE.effect(11)],
            [true, TREASURES.event.digitalization[1].permanent.effect()],
            [true, PRESTIGE_CHALLENGE[7].effect()],
            [true, TREASURES.event.digitalization[1].temporary.effect()],
            [true, TREASURES.event.digitalization[2].permanent.effect()],
            [true, TREASURES.event.digitalization[5].permanent.effect()],
            [true, TREASURES.event.digitalization[5].temporary.effect()],
            [true, virusBoost(1)],
            [true, DIGITAL_BUYABLE_UPGRADES[1].effect()],
            [checkChallenge_AtAll(), SHOP_PERMANENT_UPGRADES[8].effect()], 
        ]
        mults.forEach(([cond, val]) => { if (cond) effect = effect.mul(val); });

        return effect;
    },
    effect() {
        let finalEffect = new Decimal("1")
        let baseEffect = this.base_effect()
        let softcapStart = this.softcap_start(), softcapPower = this.softcap_power()
        let postEffect = this.post_softcap_effect()

        let effect = softCapDecimal(baseEffect, softcapStart, softcapPower)

        finalEffect = finalEffect.mul(effect).mul(postEffect)

        finalEffect = finalEffect.pow(TREASURES.event.remembrance[1].permanent.effect())
        finalEffect = finalEffect.pow(TREASURES.event.remembrance[2].permanent.effect())
        finalEffect = finalEffect.pow(TREASURES.event.remembrance[5].temporary.effect())
        finalEffect = finalEffect.pow(TREASURES.event.remembrance[5].permanent.effect())

        return player.reflash.console.activation.break_infinity ? 
        finalEffect :
        Decimal.min(finalEffect, new Decimal("1.79e308"))
    }
}

const GAIN_COIN_SECOND = {
    base_effect() {
        let effect = new Decimal("1")
        if (checkChallenge_Specific([3,8],[2,7])) return new Decimal("0")

        effect = effect.mul(COIN_BUYABLE_UPGRADES[1].effect())
                
        const mults = [
            [true, COIN_BUYABLE_UPGRADES[4].effect()],
            [true, SHOP_BUYABLE_UPGRADES[2].effect()],
            [true, COIN_SINGLE_UPGRADES[11].effect()],
            [true, COIN_SINGLE_UPGRADES[21].effect()],
            [ACHS.has(15) && !checkChallenge_Specific(null, [8]), (1 + 0.0001 * player.clicks.simulated)],
            [true, SHOP_BUYABLE_UPGRADES[9].effect()],
            [true, SHOP_BUYABLE_UPGRADES[2].hyper_effect()],
            [true, GAIN_COIN.effect()]
        ];
        mults.forEach(([cond, val]) => { if (cond) effect = effect.mul(val); });
        
        effect = effect.mul(CHALLENGE[3].effect());
        effect = effect.mul(CHALLENGE[8].effect());

        if (checkChallenge_SeparateType(null)) effect = effect.pow(0.67)
        if (checkChallenge_SeparateType('prestige') && !checkChallenge_Specific(null, [8])) effect = effect.pow(0.5)

        if (checkChallenge_Specific([4], [1, 7])) effect = effect.pow(0.5)
        if (checkChallenge_Specific([7])) effect = PENALTIES.apply7(effect)
        if (checkChallenge_Specific([10])) effect = effect.pow(0.67)
        if (checkChallenge_Specific([12])) effect = PENALTIES.apply12(effect)
        
        if (checkChallenge_Specific(null, [8])) effect = effect.pow(0.4)

        return effect
    },
    softcap_start() {
        let softcapStart = 1e13

        if (checkChallenge_Specific([9], [2, 7])) {
            softcapStart = 1e6
        }
        if (checkChallenge_Specific([2], [1, 7])) {
            softcapStart = 10
        }

        softcapStart *= CHALLENGE[9].effect()
        softcapStart *= MINERALS[2].effect2()
        // ПЕРЕПИСАТЬ БАЛАНС ШТУКИ В ОБЪЕКТ БАЛАНСА И ТУТ ПОДПРАВИТЬ. 
        softcapStart *= BALANCE_EFFECTS.plus.buff.coinGainSoftcapPusher()
        softcapStart /= BALANCE_EFFECTS.minus.nerf.coinGainSoftcapPuller()
        // if (BALANCE_SINGLE_UPGRADES.checkAmount(11)) softcap_start *= BALANCE_EFFECTS.plus.buff.coinGainSoftcapPusher;
        // if (BALANCE_SINGLE_UPGRADES.checkAmount(12)) softcap_start /= BALANCE_EFFECTS.minus.nerf.coinGainSoftcapPuller;
        softcapStart *= SHOP_BUYABLE_UPGRADES[10].hyper_effect()
        return softcapStart
    },
    softcap_power() {
        let softcapPower = 0.5 
        switch (true) {
            case PRESTIGE_SINGLE_UPGRADES.checkAmount(11):
                softcapPower = 0.55
                break;
            case ALGORITHM_TREE.checkAmount(72):
                softcapPower = 0.6
                break;
            default:
                break;
        }
        if (checkChallenge_Specific([9], [2, 7])) {
            softcapPower = Math.pow(softcapPower, 2);
        }
        softcapPower += SHOP_BUYABLE_UPGRADES[9].hyper_effect()
        return softcapPower
    },
    post_softcap_effect() {
        let effect = new Decimal("1")
        const mults = [
            [true, ALGORITHM_TREE.effect(11)],
            [true, PRESTIGE_CHALLENGE[7].effect()],
            [true, TREASURES.event.digitalization[1].permanent.effect()],
            [true, TREASURES.event.digitalization[1].temporary.effect()],
            [true, TREASURES.event.digitalization[2].permanent.effect()],
            [true, TREASURES.event.digitalization[5].permanent.effect()],
            [true, TREASURES.event.digitalization[5].temporary.effect()],
            [true, virusBoost(1)],
            [true, DIGITAL_BUYABLE_UPGRADES[1].effect()],
            [checkChallenge_AtAll(), SHOP_PERMANENT_UPGRADES[8].effect()] // Всегда применяется
        ]
        mults.forEach(([cond, val]) => { if (cond) effect = effect.mul(val); });

        return effect;
    },
    effect() {
        let finalEffect = new Decimal("1")
        let baseEffect = this.base_effect()
        let softcapStart = this.softcap_start(), softcapPower = this.softcap_power()
        let postEffect = this.post_softcap_effect()

        let effect = softCapDecimal(baseEffect, softcapStart, softcapPower)

        finalEffect = (finalEffect.mul(effect)).mul(postEffect)

        finalEffect = finalEffect.pow(TREASURES.event.remembrance[1].permanent.effect())
        finalEffect = finalEffect.pow(TREASURES.event.remembrance[2].permanent.effect())
        finalEffect = finalEffect.pow(TREASURES.event.remembrance[5].temporary.effect())
        finalEffect = finalEffect.pow(TREASURES.event.remembrance[5].permanent.effect())

        return player.reflash.console.activation.break_infinity ? 
        finalEffect :
        Decimal.min(finalEffect, new Decimal("1.79e308"))
    },
    offline(x, y) {
        if (x === undefined) x = new Decimal(calculateOfflineTime().gameTime)
        if (y === undefined) y = this.effect();
        return new Decimal(x).mul(y);
    }
}

const GAIN_COIN = {
    base_effect() {
        let effect = new Decimal("1")
        effect = effect.add(COIN_BUYABLE_UPGRADES[5].effect());

        // БАЗОВЫЕ МНОЖИТЕЛИ
        const mults = [
            [true, SHOP_BUYABLE_UPGRADES[3].effect()],
            [true, COIN_SINGLE_UPGRADES[13].effect()],
            [true, COIN_SINGLE_UPGRADES[22].effect()],
            [true, ACHS.effect.coin()],
            [ACHS.has(28) && checkChallenge_Specific(null, [8]), 4],
            [true, UTILS_EFFECTS.umultiplier.effect()],
            [true, OVERDRIVE.effect('type1')],
            [true, MINERALS[2].effect1()],
            [true, PRESTIGE_SINGLE_UPGRADES[31].effect()],
            [true, PRESTIGE_SINGLE_UPGRADES[32].effect()],
            [true, SHARD_EFFECT.effect()],
            [player.shard.achievements[1], SHARD_ACHIEVEMENTS[1].effect()],
            [true, FORTUNE_BOOSTS[1].effect()],
            [true, BALANCE_EFFECTS.plus.buff.coinBuff()],
            [true, SHOP_BUYABLE_UPGRADES[10].effect()],
            [true, SHOP_BUYABLE_UPGRADES[3].hyper_effect()]
        ];
        mults.forEach(([cond, val]) => { if (cond) effect = effect.mul(val); });

        if (player.balance.coins.minus) effect = effect.div(BALANCE_EFFECTS.minus.nerf.coinNerf());

        effect = effect.pow(UTILS_EFFECTS.upower.effect());
        effect = effect.pow(PRESTIGE_SINGLE_UPGRADES[12].effect());
        //Тут сделать функцию которая типа чекает использовал ты предмет или нет
        if (player.shop.items.used[4]) effect = effect.pow(1.1);

        effect = effect.mul(REFLASH_SINGLES_UPGRADES[11].effect());

        if (ALGORITHM_TREE.checkAmount(71)) effect = effect.mul("1e15");

        return effect
    },
    effect() {
        return this.base_effect()
    }
}