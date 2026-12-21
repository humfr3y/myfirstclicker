const CRITICAL_MULTIPLIER = {
    effect() {
        let effect = 2

        const mults = [
            [SUPERCRYSTAL_UPGRADES.checkAmount(22), 5],
            [true, SHOP_BUYABLE_UPGRADES[18].effect()],
            [true, MINERALS[1].effect2()], // Исправлено player.minerals на player.minerals[1]
            [true, COIN_BUYABLE_UPGRADES[3].effect_super()],
            [player.shard.achievements[9], SHARD_ACHIEVEMENTS[9].effect()],
            [true, FORTUNE_BOOSTS[6].effect()]
        ];
        mults.forEach(([cond, val]) => { if (cond) effect *= val; });
        
        if (checkChallenge_Specific(null, [8])) effect = 1

        return effect
    }
}

const CRITICAL_CHANCE = {
    base() {
        let effect = 1
        const adds = [
            [SUPERCRYSTAL_UPGRADES.checkAmount(21), 2],
            [true, SHOP_BUYABLE_UPGRADES[17].effect()]
        ]
        adds.forEach(([cond, val]) => { if (cond) effect += val; });
        
        return effect
    },
    effect() {
        let effect = this.base();
        const mults = [
            [true, MINERALS[1].effect1()], // Аналогичный фикс
            [player.shard.achievements[8], SHARD_ACHIEVEMENTS[8].effect()],
            [true, FORTUNE_BOOSTS[5].effect()],
            [true, BALANCE_EFFECTS.plus.buff.chanceBuffer()]
        ];
        mults.forEach(([cond, val]) => { if (cond) effect *= val; });
        return effect;
    }
    // gain(x) {
    //         return x * this.multiplier();
    //     }
}

function getCriticalClick() {
    return randomNumber(0, (100 / CRITICAL_CHANCE.effect()) - 1) === 0;
}

const SUPERCRITICAL_MULTIPLIER = {
    effect() {
        let effect = 1e100
        return effect * SHOP_BUYABLE_UPGRADES[18].hyper_effect()
    }
}

const SUPERCRITICAL_CHANCE = {
    base() {
        let effect = 1
        return effect + SHOP_BUYABLE_UPGRADES[17].hyper_effect()
    },
    effect() {
        let effect = this.base()
        return effect
    }
}

function getSupercriticalClick() {
    if (SHOP_BUYABLE_UPGRADES[17].hyper_effect() === 0) return 
    return Math.random() * 100 < SUPERCRITICAL_CHANCE.effect();
}

const SIMULATION = {
    effect() {
        let effect = 1
        const mults = [
            [SUPERCRYSTAL_UPGRADES.checkAmount(13), 2], // Аналогичный фикс
            [true, FORTUNE_BOOSTS[10].effect()],
        ];
        mults.forEach(([cond, val]) => { if (cond) effect *= val; });
        return effect;
    }
}

/**
 * Функция вычисляет разницу между сохраненным и текущим временем.
 * @param {Number} x - время после последнего сохранения.
 * @param {Number} y - текущее время.
 * @returns Количество СЕКУНД в оффлайне.
 */
function calculateOfflineTime(x = player.time.savedTime, y = Date.now()) { //MISC.offline()
    if (!player.settings.offline) return 0;
    let max = ACHS.has(22) ? 28800 : 21600
    let time = Math.max(Math.min((y - x) / 1000, max), 0);
    //* ACCELERATOR[5].effect()
    let gameTime = time, realTime = Math.max((y - x) / 1000, 0)
    const mults = [
        [SUPERCRYSTAL_UPGRADES.checkAmount(31), 2], // Аналогичный фикс
        [true, ACCELERATOR[5].effect()],
    ];
    mults.forEach(([cond, val]) => { if (cond) gameTime *= val; });
    return { gameTime, realTime }
}

function offlineGain(isWarp = false, timeVal) {
    let offlineGameTime = isWarp ? timeVal : calculateOfflineTime().gameTime
    let offlineRealTime = isWarp ? 0 : calculateOfflineTime().realTime

    const coinGain = GAIN_COIN_SECOND.offline(offlineGameTime)
    const shardGain = GAIN_SHARD_SECOND.offline(offlineGameTime)
    const crystalGain = GAIN_PRESTIGE_CRYSTALS.offline(offlineGameTime)
    const prestigeGain = GAIN_PRESTIGE_RESETS.offline(offlineGameTime)
    const superCoinGain = GAIN_SUPERCOIN.offline(offlineGameTime);

    const balanceNeutral = GAIN_BALANCE_NEUTRAL.offline(offlineGameTime)
    const balanceScales = GAIN_BALANCE_SCALES.offline(offlineGameTime)

    player.coin.currency = checkChallenge_AtAll() ?
    checkChallenge_SeparateType('prestige') ? 
    Decimal.min(player.coin.currency.add(coinGain), PRESTIGE_CHALLENGE.goals[player.prestige.challenge.activated]) :
    Decimal.min(player.coin.currency.add(coinGain), new Decimal("1e15")) : 
    player.reflash.console.activation.break_infinity ? 
    player.coin.currency.add(coinGain) :
    Decimal.min(player.coin.currency.add(coinGain), new Decimal("1.79e308"))

    player.coin.total_currency = player.reflash.console.activation.break_infinity ? 
    player.coin.total_currency.add(coinGain) :
    Decimal.min(player.coin.total_currency.add(coinGain), new Decimal("1.79e308"))

    player.coin.this_reflash_currency = player.reflash.console.activation.break_infinity ? 
    player.coin.this_reflash_currency.add(coinGain) :
    Decimal.min(player.coin.this_reflash_currency.add(coinGain), new Decimal("1.79e308"))

    player.shard.currency = Math.min(player.shard.currency + shardGain, 1.79e308)

    player.prestige.currency.add(crystalGain);
    player.prestige.total_currency.add(crystalGain);
    player.prestige.this_reflash_currency.add(crystalGain);

    player.prestige.resets += prestigeGain;

    player.supercoin.currency += superCoinGain;
    player.supercoin.total_currency += superCoinGain;
    player.supercoin.this_reflash_currency += superCoinGain;

    player.balance.neutral += balanceNeutral;
    player.balance.scales_of_balance += balanceScales;
    
    // Начисляем игровое время
    player.time.game.total.timer += offlineGameTime;
    player.time.game.prestige.timer += offlineGameTime;
    player.time.umultiplier += offlineGameTime;
    player.time.upower += offlineGameTime;
    player.time.game.reflash.timer += offlineGameTime

    // Реальное время начисляется только при обычном оффлайне (варп не старит нас в реале)
    if (!isWarp) {
        player.time.real.total.timer += offlineRealTime;
        player.time.real.prestige.timer += offlineRealTime;
        player.time.real.reflash.timer += offlineRealTime;
    }
}

// GAIN.offline_gain(y = MISC.offline()) { this._applyOffline(y, false); },
function offline_gain_time_warp(x) { 
    offlineGain(true, x); 
}

function togglePanel() {
    const panel = document.getElementById('temporaryBonuses');
    panel.classList.toggle('open');
}

function activeBonusPanel() {
    return player.virus.effect.time > 0 || 
    player.shop.items.timer[1] > 0 || 
    player.shop.items.timer[2] > 0 || 
    player.shop.items.timer[4] > 0 || 
    player.shop.items.timer[5] > 0 || 
    player.shop.items.timer[6] > 0
}

const PROGRESS_DICTIONARY = {
    1: { current: () => player.coin.upgrades[1], req: () => 1, linear: true }, // 1. Начало (1 Небольшая Инвестиция)
    2: { layer: "coin", type: "currency", req: () => new Decimal(100), linear: true }, // 2. Кнопка настройки
    3: { layer: "coin", type: "currency", req: () => new Decimal(1000), linear: true }, // 3. Кнопка информация
    4: { layer: "coin", type: "currency", req: () => new Decimal(5000), linear: true }, // 4. Кнопка достижения
    5: { layer: "coin", type: "currency", req: () => new Decimal(10000), linear: true }, // 5. Получать супермонеты
    6: { layer: "supercoin", type: "currency", req: () => 5, linear: true }, // 6. Лавка
    7: { layer: "coin", type: "currency", req: () => new Decimal(50000), linear: true }, // 7. Овердрайв
    8: { layer: "coin", type: "currency", req: () => new Decimal(100000), linear: true }, // 8. Единичные улучшения монет
    9: { layer: "coin", type: "currency", req: () => new Decimal(1e6) }, // 9. События
    10: { current: () => player.coin.upgrades[1], req: () => 100, linear: true }, // 10. У-множитель (100 небольших инвестиций)
    11: { current: () => player.umultipliers, req: () => 4, linear: true }, // 11. У-силитель (4 У-множителя)
    12: { layer: "coin", type: "currency", req: () => new Decimal(1e15) }, // 12. Престиж
    13: { layer: "prestige", type: "resets", req: () => 2, linear: true }, // 13. Автоматизация (второй престиж)
    14: { layer: "coin", type: "currency", req: () => new Decimal(1e25) }, // 14. Испытания
    15: { layer: "coin", type: "currency", req: () => new Decimal(1e35) }, // 15. Суперкристаллы
    16: { layer: "prestige", type: "resets", req: () => 100000, linear: true }, // 16. Минералы
    17: { layer: "prestige", type: "currency", req: () => 1e15 }, // 17. Разлом Престижа
    18: { current: () => player.coin.upgrades[2], req: () => 250, linear: true }, // 18. Усложение (250 продуктивностей)
    19: { current: () => player.coin.upgrades[2], req: () => 650, linear: true }, // 19. Уразнитель (650 продуктивностей)
    20: { layer: "supercrystal", type: "total_currency", req: () => 20, linear: true }, // 20. Фортуна
    21: { layer: "supercrystal", type: "total_currency", req: () => 40, linear: true }, // 21. Баланс
    22: { layer: "prestige", type: "currency", req: () => 1e100 }, // 22. Испытания Престижа
    23: { layer: "coin", type: "currency", req: () => new Decimal("1.79e308") }, // 23. Сломать игру?
    24: { current: () => player.prestige.challenge.completed.length, req: () => 4, linear: true }, // 24. Выполнить Перепрошивание
    25: { layer: "coin", type: "currency", req: () => new Decimal(1e50) }, // 25. Акселератор
    26: { current: () => {
        const array = player.reflash.algo || [];
        return array.length > 0 ? Math.floor(Math.max(...array) / 10) : 0;
    }, req: () => 5, linear: true }, // 26. Компьютер (51 узел)
    27: { current: () => player.reflash.computer[1], req: () => 2, linear: true }, // 27. Автомеханизмы (2 ур. мат. платы)
    28: { current: () => player.reflash.computer[3], req: () => 3, linear: true }, // 28. Консоль (3 ур. процессора)
    29: { layer: "reflash", type: "currency", req: () => 128, linear: true }, // 29. break_infinity.js (16 байтов)
    30: { layer: "reflash", type: "currency", req: () => 256, linear: true }, // 30. Активация гипермонет (32 байта)
    31: { layer: "shard", type: "currency", req: () => 1.79e308 }, // 31. Осколочный Престиж
    32: { layer: "hypercoin", type: "total_currency", req: () => 100 } // 32. Гиперлавка
};

const PROGRESS = {
    unl(x) { 
        const item = PROGRESS_DICTIONARY[x];
        if (!item) return false;

        let current = item.current ? item.current() : player[item.layer]?.[item.type];
        let required = item.req();

        if (current === undefined || required === undefined) return false;

        if ((current instanceof Decimal) || (required instanceof Decimal)) {
            return toDecimal(current).gte(toDecimal(required));
        }

        return current >= required; 
    },

    add(x, forced = false) { 
        if (!player.progressBarGoals.includes(x) && (this.unl(x) || forced)) {
            player.progressBarGoals.push(x);
        }
    },

    update(x = (Math.max(...player.progressBarGoals)) + 1) {
        if (x > Object.keys(PROGRESS_DICTIONARY).length && !checkChallenge_AtAll()) return; 

        const c_act = checkChallenge_AtAll()
        const c_type = checkChallenge_SeparateType('prestige') ? 'prestige' : 'normal'

        const pd = PROGRESS_DICTIONARY[x];

        let current = c_act ? player.coin.currency : pd.current ? pd.current() : player[pd.layer]?.[pd.type] 
        let required = c_act ? c_type === 'prestige' ? new Decimal(PRESTIGE_CHALLENGE.goals[player.prestige.challenge.activated]) : new Decimal(1e15) : pd.req();

        let width = 0;
        let ratio = 0;

        const isDec = (current instanceof Decimal) || (required instanceof Decimal);

        if (pd.linear && !c_act) {
            if (isDec) {
                const curDec = toDecimal(current);
                const reqDec = toDecimal(required);
                if (reqDec.gt(0)) {
                    ratio = curDec.div(reqDec).mul(100).toNumber();
                }
            } else {
                if (required > 0) {
                    ratio = (current / required) * 100;
                }
            }
            width = ratio;
        } else {
            if (isDec) {
                const curDec = toDecimal(current);
                const reqDec = toDecimal(required);

                if (curDec.gte(reqDec)) {
                    width = 100;
                    ratio = 100;
                } else if (curDec.gt(0)) {
                    const logCur = curDec.add(1).log10();
                    const logReq = reqDec.add(1).log10();
                    if (logReq > 0) {
                        width = (logCur / logReq) * 100;
                        ratio = width;
                    }
                }
            } else {
                if (current >= required) {
                    width = 100;
                    ratio = 100;
                } else if (current > 0 && required > 0) {
                    const logCur = Math.log10(current + 1);
                    const logReq = Math.log10(required + 1);
                    if (logReq > 0) {
                        width = (logCur / logReq) * 100;
                        ratio = (typeof findRatio === 'function') ? findRatio(current, required) : width;
                    }
                }
            }
        }

        width = Math.min(Math.max(Number.isFinite(width) ? width : 0, 0), 100);
        ratio = Math.min(Math.max(Number.isFinite(ratio) ? ratio : 0, 0), 100);

        let name = c_act ? i18next.t(`challengeProgressBar`) : i18next.t(`progress-bar.unlockable.${x - 1}`);
        let currency = c_act ? i18next.t(`progress-bar.currency.1`) : i18next.t(`progress-bar.currency.${x - 1}`);
        const progressbar = document.getElementById('game-progress-bar__fill');
        const percent = document.getElementById('game-progress-bar__percent');

        const isReflash = c_act ? '' : PROGRESS_DICTIONARY[x].layer === 'reflash'
        const reflashCurrency = PROGRESS_DICTIONARY[x].layer === 'reflash' && current < 8 ? ` ${i18next.t(getBitOrByteKey(current))}` : ''

        if (progressbar) {
            progressbar.style.width = width + "%";
        }
        if (percent) {
            percent.innerHTML = `${name}: ${formatNumber(current, 'boost', null, isReflash)}${reflashCurrency}/${formatNumber(required, 'boost', null, isReflash)} ${currency} (${ratio.toFixed(2)}%)`;
        }
    }
};

// тут проверить какие прогрессы должны автоматом проходится а какие нет. Также тут есть акселератор который как-то нужно активировать только при наличии 1 перепрошивания.
function checkProgress() {
    PROGRESS.update();
    const autoProgressArray = [1, 2, 3, 4, 5, 6, 7, 8, 9, 14, 15, 16, 20, 22, 23, 27, 28, 32];
    const autoProgressArrayWithCondition = [10, 11, 12, 13, 17, 18, 19, 21, 24, 25, 26, 29, 30, 31];
    const autoProgressArrayAfterReflash = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24]
    if (player.reflash.resets > 0 && player.settings.version <= 1200) {
        player.progressBarGoals = autoProgressArrayAfterReflash
        player.settings.version = 1201
    }
    const currentProgressGoal = (Math.max(...player.progressBarGoals)) + 1;
    const isItCompleted = (id) => player.progressBarGoals.includes(id);

    if (!autoProgressArray.includes(currentProgressGoal) && !autoProgressArrayWithCondition.includes(currentProgressGoal)) return 0;

    if (autoProgressArray.includes(currentProgressGoal)) {
        PROGRESS.add(currentProgressGoal);
    } else {
        switch (true) {
            case player.umultipliers > 0 && !isItCompleted(10):
                PROGRESS.add(10, true);
                break;
            case player.upowers > 0 && !isItCompleted(11):
                PROGRESS.add(11, true);
                break;
            case player.prestige.resets > 0 && !isItCompleted(12):
                PROGRESS.add(12, true);
                break;
            case player.prestige.resets >= 2 && !isItCompleted(13):
                PROGRESS.add(13, true);
                break;
            case BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(25) && !isItCompleted(17):
                PROGRESS.add(17, true);
                break;
            case player.uadders > 0 && !isItCompleted(18):
                PROGRESS.add(18, true);
                break;
            case player.ureducers > 0 && !isItCompleted(19):
                PROGRESS.add(19, true);
                break;
            case FORTUNE_SINGLE_UPGRADES.checkAmount(31) && !isItCompleted(21):
                PROGRESS.add(21, true);
                break;
            case player.reflash.resets > 0 && !isItCompleted(24):
                PROGRESS.add(24, true);
                break;
            case player.reflash.resets > 0 && player.coin.this_reflash_currency.gte(1e50) && !isItCompleted(25):
                PROGRESS.add(25, true);
                break;
            case ALGORITHM_TREE.checkAmount(51) && !isItCompleted(26):
                PROGRESS.add(26, true);
                break;
            case player.reflash.console.activation.break_infinity && !isItCompleted(29):
                PROGRESS.add(29, true);
                break;
            case player.reflash.console.activation.hypercoins && !isItCompleted(30):
                PROGRESS.add(30, true);
                break;
            // case player.reflash.console.activation.break_infinity && !isItCompleted(31):
            //     PROGRESS.add(31, true);
            //     break;
            default:
                break;
        }
    }
}

let clicksPerSecond = 0

function getCoinPerClick(e) {
    if (clicksPerSecond >= 10) return;

    const coinClicker = document.getElementById('coinClicker')

    if (!coinClicker.dataset.enterHandler) {
        coinClicker.dataset.enterHandler = '1';
        coinClicker.addEventListener("keydown", (evt) => { if (evt.key === "Enter") evt.preventDefault(); });
    }
    
    player.clicks.real++; player.clicks.prestige++; clicksPerSecond++; 
    if (checkActiveVirus(1)) player.virus.current++
    // if (player.event.digitalization.activated) {
    //     if (!player.event.digitalization.quests.daily.completed.includes(1)) player.event.digitalization.quests.daily.progress[0]++
    //     if (!player.event.digitalization.quests.weekly.completed.includes(1)) player.event.digitalization.quests.weekly.progress[0]++  
    //     if (!player.event.digitalization.quests.daily.completed.includes(4)) {
    //         let randomNum = randomNumber(1, 20)
    //         if (randomNum == 1) {
    //             player.event.digitalization.quests.daily.progress[3]++
    //             player.event.digitalization.pass_points++
    //             spawnFloatingText(e, "+" + '1', false, 'spiritText');
    //         }
    //     }
    // }
    
    let coinGain = GAIN_COIN_CLICK.effect()

    for (let i = 1; i <= SIMULATION.effect(); i++) {
        player.clicks.simulated++;
        let getCrit = false, getSupercoinBool = false, getSupercrit = false, getHypercoinBool = false;
        let critType = ''
        if (getSupercriticalClick()) {
            coinGain = coinGain.mul(SUPERCRITICAL_MULTIPLIER.effect());
            getSupercrit = true; 
            player.clicks.supercritical++;
            critType = 'super'
            shakeScreen(100)
        }
        else if (getCriticalClick()) {
            coinGain = coinGain.mul(CRITICAL_MULTIPLIER.effect()); 
            getCrit = true; 
            player.clicks.critical++;
            player.supercoin.currency += SHOP_PERMANENT_UPGRADES[2].effect();
            player.supercoin.total_currency += SHOP_PERMANENT_UPGRADES[2].effect();
            player.supercoin.this_reflash_currency += SHOP_PERMANENT_UPGRADES[2].effect()
            critType = 'crit'
        }
        if (getSupercoin()) getSupercoinBool = true
        if (getHypercoin()) getHypercoinBool = true
        if (getCrit && getSupercoinBool && !ACHS.has(37)) ACHS.unl(37);
        
        player.coin.currency = checkChallenge_AtAll() ?
        checkChallenge_SeparateType('prestige') ? 
        Decimal.min(player.coin.currency.add(coinGain), PRESTIGE_CHALLENGE.goals[player.prestige.challenge.activated]) :
        Decimal.min(player.coin.currency.add(coinGain), new Decimal("1e15")) : 
        player.reflash.console.activation.break_infinity ? 
        player.coin.currency.add(coinGain) :
        Decimal.min(player.coin.currency.add(coinGain), new Decimal("1.79e308"))

        player.coin.total_currency = player.reflash.console.activation.break_infinity ? 
        player.coin.total_currency.add(coinGain) :
        Decimal.min(player.coin.total_currency.add(coinGain), new Decimal("1.79e308"))

        player.coin.this_reflash_currency = player.reflash.console.activation.break_infinity ? 
        player.coin.this_reflash_currency.add(coinGain) :
        Decimal.min(player.coin.this_reflash_currency.add(coinGain), new Decimal("1.79e308"))
        
        // Спавним текст
        const gotCrit = getCrit || getSupercrit
        spawnFloatingText(e, "+" + formatNumber(coinGain), gotCrit, critType, 'coinText');

        if (getSupercoinBool) {
            const scGain = GAIN_SUPERCOIN.multiplier();
            player.supercoin.currency += scGain;
            player.supercoin.total_currency += scGain;
            player.supercoin.this_reflash_currency += scGain;
            spawnFloatingText(e, "+" + formatNumber(scGain), false, null, 'supercoinText');
        }

        if (getHypercoinBool) {
            console.log('hyper')
            const hcGain = 1
            player.hypercoin.currency += hcGain;
            player.hypercoin.total_currency += hcGain;
            spawnFloatingText(e, "+" + formatNumber(hcGain), false, null, 'hypercoinText');
        }
    }
}