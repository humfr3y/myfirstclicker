const PRESTIGE = { //LAYERS.prestige
    doReset() {
            const pc_id = player.prestige.challenge.activated, c_id = player.challenge.activated
            const cost = checkChallenge_SeparateType('prestige') ? PRESTIGE_CHALLENGE.goals[pc_id] : 1e15
            if (player.coin.currency.lt(cost)) return 0;

            // ПРОВЕРКА УСЛОВИЙ ДЛЯ ДОСТИЖЕНИЙ
            if (!ACHS.has(21)) ACHS.unl(21);
            if (player.upowers === (PRESTIGE_SINGLE_UPGRADES.checkAmount(44) ? 1 : 0)) if (!ACHS.has(24)) ACHS.unl(24);
            if (checkChallenge_Specific([4]) && player.coin.singleUpgrades.length === 0 && 
                COIN_BUYABLE_UPGRADES.checkAmount(2) === 0 && COIN_BUYABLE_UPGRADES.checkAmount(3) === 0 && 
                COIN_BUYABLE_UPGRADES.checkAmount(4) === 0 && COIN_BUYABLE_UPGRADES.checkAmount(5) === 0 && 
                player.clicks.prestige === 0 && COIN_BUYABLE_UPGRADES.checkAmount(1) === 1) {
                if (!ACHS.has(47)) ACHS.unl(47);
            }

            // ПРИБАВЛЕНИЕ КРИСТАЛЛОВ И ПРЕСТИЖЕЙ К ОБЩЕМУ СЧЁТЧИКУ
            const crystal_gain = GAIN_PRESTIGE_CRYSTALS.effect();
            const prestige_gain = GAIN_PRESTIGE_RESETS.effect()
            player.prestige.currency = player.prestige.currency.add(crystal_gain)
            player.prestige.total_currency = new Decimal(player.prestige.total_currency).add(crystal_gain);
            player.prestige.this_reflash_currency = new Decimal(player.prestige.this_reflash_currency).add(crystal_gain);
            player.prestige.resets += prestige_gain
            player.prestige.true_resets++
            // ПРИБАВЛЕНИЕ ОСКОЛКОВ ЕСЛИ ВЫПОЛНЕНО ИСПЫТАНИЕ 2
            if (comCh(2)) {
                const gain = Math.min(new Decimal(player.prestige.currency).mul(1e6).toNumber(), 1e308);
                player.shard.currency = Math.min(player.shard.currency + (Number.isFinite(gain) ? gain : 1e308), 1e308);
            }

            // ПРОВЕРКА ЕСЛИ ВИРУС АКТИВЕН И ЕГО ВЫПОЛНЕНИЕ
            if (checkActiveVirus(2)) player.virus.current++
            if (checkActiveVirus(7) && checkChallenge_SeparateType()) player.virus.current++
            prestigeDigitalizationQuest()

            // ЕСЛИ ПЕРВЫЙ ПРЕСТИЖ ПРИБАВЛЯЕТ ВЫПОЛНЕННЫЙ ПРОГРЕСС-БАР
            PROGRESS.add(1);
    
            // СТАТИСТИКА 10 ПОСЛЕДНИХ ПРЕСТИЖЕЙ
            for (let i = player.prestige.table_resets - 1; i > 0; i--) {
                const k = i, j = i - 1;
                player.prestige.prestigeTable[k].prestiges = player.prestige.prestigeTable[j].prestiges;
                player.prestige.prestigeTable[k].crystals = player.prestige.prestigeTable[j].crystals;
                Object.assign(player.prestige.prestigeTable[k].time.game, player.prestige.prestigeTable[j].time.game);
                Object.assign(player.prestige.prestigeTable[k].time.real, player.prestige.prestigeTable[j].time.real);
            }
            player.prestige.prestigeTable[0].prestiges = prestige_gain;
            player.prestige.prestigeTable[0].crystals = crystal_gain;
            updateTimeObject(player.prestige.prestigeTable[0].time.game, player.time.game.prestige.timer);
            updateTimeObject(player.prestige.prestigeTable[0].time.real, player.time.real.prestige.timer);
            if (player.prestige.table_resets < 10) player.prestige.table_resets++;
            // ПРОВЕРКА И ЗАМЕНА САМОГО БЫСТРО ПРЕСТИЖА
            if (player.time.real.prestige.timer < player.time.real.fastestPrestige.timer) {
                updateTimeObject(player.time.real.fastestPrestige, player.time.real.prestige.timer);
            }
            if (player.time.game.prestige.timer < player.time.game.fastestPrestige.timer) {
                updateTimeObject(player.time.game.fastestPrestige, player.time.game.prestige.timer);
            }

            // УСЛОВИЕ ЕСЛИ БЫЛО АКТИВНОЕ ИСПЫТАНИЕ ПРЕСТИЖА
            if (checkChallenge_SeparateType('prestige')) {
                if (!comPch(pc_id)) {
                    player.prestige.challenge.completed.push(pc_id);
                    checkCompletedChallenges()
                }
                if (player.prestige.challenge.time[pc_id].timer >= player.time.real.prestige.timer) {
                    updateTimeObject(player.prestige.challenge.time[pc_id], player.time.real.prestige.timer);
                }
                
                if (!ACHS.has(57)) ACHS.unl(57);
                if (checkChallenge_SeparateType()) {
                    if (!ACHS.has(67)) ACHS.unl(67)
                }
                startPChallenge(9, true);
            }
            // УСЛОВИЕ ЕСЛИ БЫЛО АКТИВНО ИСПЫТАНИЕ МОНЕТ
            if (checkChallenge_SeparateType()) {
                if (!comCh(c_id)) {
                    player.challenge.completed.push(c_id);
                    checkCompletedChallenges()
                }
                
                if (player.challenge.time[c_id].timer >= player.time.real.prestige.timer) {
                    updateTimeObject(player.challenge.time[c_id], player.time.real.prestige.timer);
                }
                
                if (checkChallenge_Specific([9]) && COIN_BUYABLE_UPGRADES.totalAmount() + COIN_SINGLE_UPGRADES.totalAmount() === 0 && !ACHS.has(38)) ACHS.unl(38);
                if (checkChallenge_Specific([12]) && PRESTIGE_CHALLENGE.checkCompletion(7)) player.challenge.time[12].times_completed++;
                startChallenge(13, true);
            }

            // ЕСЛИ ПЕРЕЗАПУСК ИСПЫТАНИЯ НЕ ВКЛЮЧЕНО ТО ВЫХОДИМ ИЗ ИСПЫТАНИЯ
            if (!getID('restartChallenge').checked) player.challenge.activated = 0;
            if (!getID('restartPChallenge').checked) player.prestige.challenge.activated = 0;

            // РАЗРЯЖАЕТ И ПЕРЕЗАПУСКАЕТ АВТОМАТИЗАЦИЮ ПРЕСТИЖА
            if (AUTOMATION_UPGRADES.prestige.charged) {
                AUTOMATION_UPGRADES.prestige.charged = false;
                AUTOMATION.prestige.time = AUTOMATION_UPGRADES.prestige.activateTime();
            }

            // АВТОМЕХАНИЗМЫ. КАЖЕТСЯ, МЕНЯЮТ ПРЕСЕТ ПОСЛЕ СБРОСА ПРЕСТИЖА
            if (player.automation.mechanism.checked[12]) {
                if (player.automation.mechanism_conditions[12].cppxp_diff <= 1) {
                    AUTOMECHANISMS[12].switch()
                    BALANCE.respec()
                }
                else player.automation.mechanism_conditions[12].cppxp_diff -= 1
            }
            if (player.automation.mechanism.checked[14]) {
                if (player.automation.mechanism_conditions[14].cppxp_diff <= 1) {
                    AUTOMECHANISMS[14].switch()
                    respecMinerals()
                }
                else player.automation.mechanism_conditions[14].cppxp_diff -= 1
            }
            if (player.automation.mechanism.checked[15]) {
                if (player.automation.mechanism_conditions[15].cppxp_diff <= 1) {
                    AUTOMECHANISMS[15].switch()
                    if (player.automation.mechanism_conditions[15].respec_after_changing_preset) SHOP_ITEMS.respec_items()
                }
                else player.automation.mechanism_conditions[15].cppxp_diff -= 1
            }
            MILESTONES.checkMilestones()
            layerReset(1)
    },
}

const GAIN_PRESTIGE_CRYSTALS = {
    base() {
        if (!BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(25)) return 1
        const baseLog = Decimal.max(GAIN_COIN_CLICK.effect(), GAIN_COIN_SECOND.effect())
            .add(10)
            .div(ALGORITHM_TREE.checkAmount(82) ? 10 : 1e15)
            .log10();

        const exp = ALGORITHM_TREE.checkAmount(82)
            ? new Decimal(baseLog).mul(ALGORITHM_TREE.effect(82)).add(BREAKPRESTIGE_BUYABLE_UPGRADES[1].effect())
            : new Decimal(baseLog).add(BREAKPRESTIGE_BUYABLE_UPGRADES[1].effect());

        let coinFormula = Decimal.pow(1.2, exp);
        return coinFormula;
    },
    base_effect() {
        let effect = new Decimal("1");
        const mults = [
            [true, this.base()],
            [true, PRESTIGE_BUYABLE_UPGRADES[1].effect()],
            [ACHS.has(28), 4],
            [true, SHARD_SINGLE_UPGRADES[11].effect()],
            [true, SHOP_BUYABLE_UPGRADES[16].effect()],
            [true, OVERDRIVE.effect('type2')],
            [true, MINERALS[3].effect1()],
            [true, CHALLENGE[10].effect()],
            [true, SUPERCRYSTAL_UPGRADES[12].effect()],
            [COIN_SINGLE_UPGRADES.checkSuperAmount(35), ACHS.effect.crystal()],
            [true, BREAKPRESTIGE_SINGLE_UPGRADES[11].effect()],
            [true, SHARD_ACHIEVEMENTS[3].effect()],
            [true, FORTUNE_BOOSTS[2].effect()],
            [true, BALANCE_EFFECTS.minus.buff.crystalGainBuff()],
            [true, ALGORITHM_TREE.effect(22)],
            [true, ALGORITHM_TREE.effect(81)],
            [true, PRESTIGE_CHALLENGE[1].effect()],
            [true, ALGORITHM_TREE.effect(122)]
        ];
        mults.forEach(([cond, val]) => { if (cond) effect = effect.mul(val); });

        effect = effect.div(BALANCE_EFFECTS.plus.nerf.crystalGainNerf())
        if (player.shop.items.used[5]) effect = effect.pow(1.05);

        return effect
    },
    softcap_start() {
        let pusher = BALANCE_SINGLE_UPGRADES.checkAmount(32) ? BALANCE_EFFECTS.minus.buff.crystalSoftcapPusher() : 1;
        let softcap_start = Math.max(1e75 * pusher, 1);
        return softcap_start
    },
    softcap_power() {
        let addition = BALANCE_SINGLE_UPGRADES.checkAmount(12) ? BALANCE_EFFECTS.minus.buff.crystalSoftcapSofter() : 0;
        let substract = BALANCE_SINGLE_UPGRADES.checkAmount(11) ? BALANCE_EFFECTS.plus.nerf.crystalSoftcapHarsher() : 0;
        let pusher = BALANCE_SINGLE_UPGRADES.checkAmount(32) ? BALANCE_EFFECTS.minus.buff.crystalSoftcapPusher() : 1;

        let softcap_power = 1
        let logged_gain = Decimal.log10(this.base_effect()) //mogged gain

        let calcPower = (1 - ((logged_gain - 75 - Math.log10(pusher)) / 80)) - substract + addition;
        let minPower = 0.4 - substract + addition;
        softcap_power = Math.max(calcPower, minPower);

        return softcap_power
    },
    post_softcap_effect() {
        let effect = new Decimal("1")
        const mults = [
            [true, REFLASH_SINGLES_UPGRADES[12].effect()],
            [true, TREASURES.event.digitalization[4].permanent.effect()],
            [true, TREASURES.event.digitalization[4].temporary.effect()],
            [true, TREASURES.event.digitalization[5].permanent.effect()],
            [true, TREASURES.event.digitalization[5].temporary.effect()],
            [true, DIGITAL_BUYABLE_UPGRADES[2].effect()],
            [true, virusBoost(2)]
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

        finalEffect = finalEffect.pow(TREASURES.event.remembrance[1].temporary.effect())
        finalEffect = finalEffect.pow(TREASURES.event.remembrance[5].temporary.effect())
        finalEffect = finalEffect.pow(TREASURES.event.remembrance[5].permanent.effect())

        return finalEffect
    },
    offline(y = calculateOfflineTime().gameTime) {
        let base = PRESTIGE_SINGLE_UPGRADES.checkAmount(34) ? new Decimal(PRESTIGE_SINGLE_UPGRADES[34].effect()).div(60) : new Decimal(0)
        let effect = new Decimal(base).mul(y);
        return effect
    },
}

const GAIN_PRESTIGE_RESETS = {
    multipliers() {
        let effect = 1
        const mults = [
            [ACHS.has(35), 1 + COIN_SINGLE_UPGRADES.totalSuperAmount() / 100], // Я не знаю чекает ли он и супермодернизацию ПОКУПАЕМЫХ улучшений монет. Да, чекает.
            [true, BREAKPRESTIGE_SINGLE_UPGRADES[13].effect()],
            [true, SHOP_BUYABLE_UPGRADES[6].effect()],
            [player.shard.achievements[7], SHARD_ACHIEVEMENTS[7].effect()],
            [FORTUNE_SINGLE_UPGRADES.checkAmount(22), 2],
            [true, DIGITAL_BUYABLE_UPGRADES[2].effect()],
            [true, ALGORITHM_TREE.effect(32)],
            [true, ACHS.effect.prestige()]
        ];
        mults.forEach(([cond, val]) => { if (cond) effect *= val; });

        return effect
    },
    base() {
        return Math.floor(Decimal.log10(player.coin.currency.add(new Decimal("10"))) - 14)
    },
    effect() {
        let formula = this.base()
        let effect = MILESTONES.has(15) ? formula : 1;

        return effect * this.multipliers()
    },
    offline(y = calculateOfflineTime().gameTime) {
        if (!MILESTONES.has(16)) return 0;
        let effect = (y / 60) * (60 / player.time.real.fastestPrestige.timer * 2.11)
        // не мало ли тут дают? надо проверить. Да, было мало, добавил this.multipliers()
        return effect * this.multipliers()
    }
}

