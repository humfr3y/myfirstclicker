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
    let gameTime = SUPERCRYSTAL_UPGRADES.checkAmount(31) ? time * 2 : time, realTime = time
    return { gameTime, realTime }
}

function offlineGain(isWarp = false, timeVal) {
    let offlineGameTime = isWarp ? timeVal : calculateOfflineTime().gameTime
    let offlineRealTime = isWarp ? 0 : calculateOfflineTime().realTime

    const coinGain = GAIN_COIN_SECOND.offline(offlineGameTime)
    const shardGain = GAIN_SHARD_SECOND.offline(offlineGameTime)
    const crystalGain = GAIN_PRESTIGE_CRYSTALS.offline(offlineGameTime)
    const prestigeGain = GAIN_PRESTIGE_RESETS.offline(offlineGameTime)
    const superCoinGain = isWarp ? 0 : GAIN_SUPERCOIN.offline(offlineGameTime);

    const balanceNeutral = isWarp ? this.balance.offline(undefined, timeVal) : this.balance.offline();
    const balanceScales = isWarp ? this.balance.sob_offline(undefined, timeVal) : this.balance.scales_of_balance();
    // Начисляем валюты
    player.coin.currency = player.coin.currency.add(coinGain);
    // if (player.coin.currency > 1.79e308) player.coin.currency = 1.79e308;
    player.coin.total_currency = player.coin.total_currency.add(coinGain);
    // if (player.coin.total_currency > 1.79e308) player.coin.total_currency = 1.79e308;
    player.coin.this_reflash_currency = player.coin.this_reflash_currency.add(coinGain);

    player.shard.currency += shardGain;
    if (player.shard.currency > 1.79e308) player.shard.currency = 1.79e308;
    player.prestige.currency += crystalGain;
    player.prestige.total_currency += crystalGain;
    player.prestige.this_reflash_currency += crystalGain;

    player.prestige.resets += prestigeGain;

    player.supercoin.currency += superCoinGain;
    player.supercoin.total_currency += superCoinGain;
    player.supercoin.this_reflash_currency += superCoinGain;

    player.balance.neutral += balanceNeutral;
    player.balance.scales_of_balance += balanceScales;
    
    // Начисляем игровое время
    player.time.game.total.timer += timeVal;
    player.time.game.prestige.timer += timeVal;
    player.time.umultiplier += timeVal;
    player.time.upower += timeVal;
    player.time.game.reflash.timer += timeVal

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
    1: { layer: "coin", type: "currency", req: () => 1e15 }, //prestige V
    2: { layer: "coin", type: "currency", req: () => 1e25 }, // auto
    3: { layer: "coin", type: "currency", req: () => 1e35 }, // auto
    4: { layer: "prestige", type: "resets", req: () => 100000 }, //auto
    5: { layer: "prestige", type: "currency", req: () => 1e15 }, // buying 25 bpu
    6: { layer: "supercrystal", type: "total_currency", req: () => 20 }, // auto
    7: { layer: "supercrystal", type: "total_currency", req: () => 40 }, //buying 31 fu
    8: { layer: "prestige", type: "currency", req: () => 1e100 }, // auto
    9: { current: () => player.prestige.challenge.completed.length, req: () => 4, linear: true }, // completing PC8
    10: { layer: "coin", type: "currency", req: () => 1.79e308 }, //doing reflash
    11: { current: () => {
        const array = player.reflash.algo || []
        return array.length > 0 ? Math.floor(Math.max(...array) / 10) : 0
    }, req: () => 5, linear: true }, // buying node 51
    12: { layer: "relfash", type: "total_currency", req: () => 32, linear: true }, // automechanisms. // auto
    13: { current: () => player.reflash.computer[3], req: () => 4 },  // Console // auto
    14: { layer: "relfash", type: "total_currency", req: () => 128, linear: true }, // break_infinity.js file // downloading file
    15: { layer: "shard", type: "currency", req: () => 1.79e308 },  // shard prestige // doing shard prestige
    16: { layer: "hypercoin", type: "total_currency", req: () => 100 } // hypershop // auto
}

// ТЕПЕРЬ ADD(X) БУДЕТ ВНУТРИ ФУНКЦИЙ. ПОЗАБОТИТЬСЯ ЧТОБЫ ДОБАВЛЕНИЕ ЦЕЛИ
const PROGRESS = {
    unl(x) { 
        let current = PROGRESS_DICTIONARY[x].current ? PROGRESS_DICTIONARY[x].current() : player[this[x].layer][this[x].type];
        return current >= PROGRESS_DICTIONARY[x].req(); 
    },
    add(x, forced=false) { if (!player.progressBarGoals.includes(x) && this.unl(x) || forced) player.progressBarGoals.push(x); },

    update(x = (Math.max(...player.progressBarGoals)) + 1) {
        if (x > Object.keys(PROGRESS_DICTIONARY).length) return; 
        const pd = PROGRESS_DICTIONARY
        let current = pd[x].current ? pd[x].current() : player[pd[x].layer][pd[x].type];
        let required = pd[x].req();
        
        let width = 0;
        let ratio = 0;
        
        // Линейный режим для маленьких цифр (как 4 испытания) и логарифмический для огромных
        if (pd[x].linear) {
            width = (current / required) * 100;
            ratio = width;
        } else {
            if (current > 0) { // Защита от Math.log(0) = -Infinity
                width = (Math.log(current) / Math.log(required)) * 100;
                ratio = findRatio(current, required);
            }
        }
        
        // Жестко ограничиваем от 0 до 100%
        width = Math.min(Math.max(width, 0), 100);
        ratio = Math.min(Math.max(ratio, 0), 100);
        
        let name = i18next.t(`progress-bar.unlockable.${x}`)
        let currency = i18next.t(`progress-bar.currency.${x}`)
        progressbar.style.width = width + "%";
        percent.innerHTML = `${name}: ${formatNumber(current)}/${formatNumber(required)} ${currency} (${ratio.toFixed(2)}%)`;
    },
}

function checkProgress() {
    const autoProgressArray = [2, 3, 4, 6, 8, 12, 13, 16]
    const autoProgressArrayWithCondition = [5, 7, 9, 11]
    const currentProgressGoal = (Math.max(...player.progressBarGoals)) + 1
    if (!autoProgressArray.includes(currentProgressGoal) || !autoProgressArrayWithCondition.includes(currentProgressGoal)) return 0;
    if (autoProgressArray.includes(currentProgressGoal)) {
        PROGRESS.add(currentProgressGoal)
    }
    else {
        switch (true) {
            case BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(25):
                PROGRESS.add(5, true)
                break;
            case FORTUNE_SINGLE_UPGRADES.checkAmount(31):
                PROGRESS.add(7, true)
                break;
            case comPch(8):
                PROGRESS.add(9, true)
                break;
            case ALGORITHM_TREE.checkAmount(51):
                PROGRESS.add(11, true)
                break;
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
        let getCrit = false, getSupercoinBool = false;
        if (getCriticalClick()) {
            coinGain = coinGain.mul(CRITICAL_MULTIPLIER.effect()); 
            getCrit = true; 
            player.clicks.critical++;
            player.supercoin.currency += SHOP_PERMANENT_UPGRADES[2].effect();
            player.supercoin.total_currency += SHOP_PERMANENT_UPGRADES[2].effect();
            player.supercoin.this_reflash_currency += SHOP_PERMANENT_UPGRADES[2].effect()
        }
        if (getSupercoin()) getSupercoinBool = true;
        if (getCrit && getSupercoinBool && !ACHS.has(37)) ACHS.unl(37);
        
        player.coin.currency = Decimal.min(player.coin.currency.add(coinGain), 1.79e308)
        player.coin.total_currency = Decimal.min(player.coin.total_currency.add(coinGain), 1.79e308)
        player.coin.this_reflash_currency = Decimal.min(player.coin.this_reflash_currency.add(coinGain), 1.79e308)
        
        // Спавним текст
        spawnFloatingText(e, "+" + formatNumber(coinGain), getCrit, 'coinText');

        if (getSupercoinBool) {
            const scGain = GAIN_SUPERCOIN.multiplier();
            player.supercoin.currency += scGain;
            player.supercoin.total_currency += scGain;
            player.supercoin.this_reflash_currency += scGain;
            spawnFloatingText(e, "+" + formatNumber(scGain), false, 'supercoinText');
        }
    }
}