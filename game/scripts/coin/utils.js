const UTILS_EFFECTS = {
    umultiplier: {
        base() {
            let effect = PRESTIGE_SINGLE_UPGRADES.checkAmount(14) ? 2.5 : 2
            if (ACHS.has(42)) effect += 0.05;
            const mults = [
                [true, FORTUNE_BOOSTS[11].effect()], // Аналогичный фикс
                [true, PRESTIGE_CHALLENGE[2].effect()],
            ];
            mults.forEach(([cond, val]) => { if (cond) effect *= val; });
            if (checkChallenge_Specific(null, [8])) effect = 2

            return effect;
        },
        effect(x = player.umultipliers) {
            let effect = Math.pow(this.base(), x + FREE_UTILS.umultiplier())
            if (checkChallenge_Specific([3])) effect = Math.sqrt(effect)
            
            return effect
        }
    },
    upower: {
        base() {
            let effect = PRESTIGE_SINGLE_UPGRADES.checkAmount(24) ? 0.015 : 0.01
            effect += BREAKPRESTIGE_BUYABLE_UPGRADES[5].effect();
            const mults = [
                [true, FORTUNE_BOOSTS[11].effect()], // Аналогичный фикс
            ];
            mults.forEach(([cond, val]) => { if (cond) effect *= val; });
            if (checkChallenge_Specific(null, [8])) effect = 0.01

            return effect;
        },
        effect(x = player.upowers) {
            let effect = 1 + (this.base() * (x + FREE_UTILS.upower()))
            
            return effect
        }
    },
    uadder: {
        base_umulti() {
            let effect = ACHS.has(50) ? 1.1 : 1
            const mults = [
                [true, FORTUNE_BOOSTS[11].effect()], // Аналогичный фикс
            ];
            mults.forEach(([cond, val]) => { if (cond) effect *= val; });

            return effect;
        },
        base_upower() {
            if (!BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(15)) return 0
            let effect = ACHS.has(50) ? 0.11 : 0.1
            const mults = [
                [true, FORTUNE_BOOSTS[11].effect()], // Аналогичный фикс
            ];
            mults.forEach(([cond, val]) => { if (cond) effect *= val; });

            return effect
        },
        effect_umulti(x = player.uadders) {
            let effect = this.base_umulti() * (x + FREE_UTILS.uadder())
            if (checkChallenge_Specific(null, [8])) effect = 0.01

            return effect;
        },
        effect_upower(x = player.uadders) {
            let effect = this.base_upower() * (x + FREE_UTILS.uadder())
            if (checkChallenge_Specific(null, [8])) effect = 0.01

            return effect;
        }
    },
    ureducer: {
        base() {
            let effect = 500
            effect += BREAKPRESTIGE_SINGLE_UPGRADES[14].effect();
            const mults = [
                [true, FORTUNE_BOOSTS[11].effect()], // Аналогичный фикс
            ];
            mults.forEach(([cond, val]) => { if (cond) effect *= val; });

            return effect;
        },
        effect(x = player.ureducers) {
            let effect = this.base() * x

            if (checkChallenge_Specific(null, [4, 8])) effect = 0.01

            return effect;
        }
    }
}

const elements_utils = {
    umultiplier: document.getElementById('umultiplier_title'),
    upower: document.getElementById('upower_title'),
    uadder: document.getElementById('uadder_title'),
    ureducer: document.getElementById('ureducer_title'),
}

const UTILS_RESETS = { //LAYERS
    umultiplier: {
        doReset() {
            if (COIN_BUYABLE_UPGRADES.checkAmount(1) < this.cost()) return;
            
            if (!MILESTONES.has(11) || checkChallenge_AtAll()) {
                player.umultipliers++;
                thirdDigitalizationWeeklyQuest()
            } else {
                while (COIN_BUYABLE_UPGRADES.checkAmount(1) >= this.cost()) {
                    player.umultipliers++;
                    thirdDigitalizationWeeklyQuest()
                }
            }
            
            if (!MILESTONES.has(18) || checkChallenge_AtAll()) {
                layerReset(0);
            }
            resetAutomationTimer('umultiplier');

            updateUtilsTitles()
        },
        
        cost() {
            const amount = checkChallenge_Specific(null, [6]) ? totalUtilsAmount() : player.umultipliers;
            const eff24 = BREAKPRESTIGE_SINGLE_UPGRADES[24].effect();
            const mult = comCh(12) ? 40 : 50;
            
            const s1 = UTILS_TITLES_CONFIG.umultiplier.s1();
            const s2 = UTILS_TITLES_CONFIG.umultiplier.s2();
            let cost = applyUtilsCostScaling(100, amount, mult, s1, 80);
            if (amount >= s2) {
                cost = Math.pow(cost, 1 + (amount - (s2 - 1)) / 80);
            }
                
            if (checkChallenge_Specific([12], [2, 7])) { //([12], [2, 7])
                cost = 9 + Math.pow((5 * amount), amount / 13.5);
            }

            let finalCost = Math.pow(applyUtilsCostModifiers(cost), ALGORITHM_TREE.tree[23].effect()) 
            return finalCost
        },
        doForcedReset() {
            if (player.umultipliers === 0) return;
            player.umultipliers--;
            layerReset(0);
            resetAutomationTimer('umultiplier');
        },
        disable(x = this.cost(), y = document.getElementById('umultiplierBoost')) {
            y.disabled = COIN_BUYABLE_UPGRADES.checkAmount(1) < x || checkChallenge_Specific(null, [3])
        }
    },
    upower: {
        doReset() {
            if (COIN_BUYABLE_UPGRADES.checkAmount(1) < this.cost() || player.umultipliers < 4) return;
            
            if (!MILESTONES.has(12) || checkChallenge_AtAll()) {
                player.upowers++;
                thirdDigitalizationWeeklyQuest()
            } else {
                while (COIN_BUYABLE_UPGRADES.checkAmount(1) >= this.cost()) {
                    player.upowers++;
                    thirdDigitalizationWeeklyQuest()
                }
            }
            
            if (!MILESTONES.has(19) || checkChallenge_AtAll()) {
                layerReset(0);
                restoreSavedUtils(1);
            }
            
            resetAutomationTimer('upower');

            updateUtilsTitles()
        },
        cost() {
            const amount = checkChallenge_Specific(null, [6]) ? totalUtilsAmount() : player.upowers;
            const mult = comCh(12) ? 130 : 150;
            
            const s1 = UTILS_TITLES_CONFIG.upower.s1();
            const s2 = UTILS_TITLES_CONFIG.upower.s2();
            let cost = applyUtilsCostScaling(250, amount, mult, s1, 50);
            if (amount >= s2) {
                cost = Math.pow(cost, 1 + (amount - (s2 - 1)) / 50);
            }

            if (ACHS.has(24)) cost -= 10 * player.upowers;

            if (checkChallenge_Specific([12], [2, 7])) { //([12], [2, 7])
                cost = 24 + Math.pow((10 * amount), amount / 23);
            }

            let finalCost = Math.pow(applyUtilsCostModifiers(cost), ALGORITHM_TREE.tree[23].effect()) 
            return finalCost
        },
        disable(x = this.cost(), y = document.getElementById('upowerBoost'), z = player.umultipliers) {
            y.disabled = COIN_BUYABLE_UPGRADES.checkAmount(1) < x || z < 4 || checkChallenge_Specific(null, [3])
        }
    },
    uadder: {
        doReset() {
            if (COIN_BUYABLE_UPGRADES.checkAmount(2) < this.cost()) return;

            player.uadders++;
            thirdDigitalizationWeeklyQuest()

            if (!MILESTONES.has(20) || checkChallenge_AtAll()) {
                layerReset(0);
                restoreSavedUtils(2);
            }
            resetAutomationTimer('uadder');

            updateUtilsTitles()
        },
        cost() {
            const amount = checkChallenge_Specific(null, [6]) ? totalUtilsAmount() : player.uadders;
            
            const s1 = UTILS_TITLES_CONFIG.uadder.s1();
            const s2 = UTILS_TITLES_CONFIG.uadder.s2();
            let cost = applyUtilsCostScaling(250, amount, 80, s1, 60);
            if (amount >= s2) {
                cost = Math.pow(cost, 1 + (amount - (s2 - 1)) / 60);
            }

            let finalCost = Math.pow(applyUtilsCostModifiers(cost), ALGORITHM_TREE.tree[23].effect()) 
            return finalCost
        },
        disable(x = this.cost(), y = document.getElementById('uadderBoost'), z = player.upowers) {
            y.disabled = COIN_BUYABLE_UPGRADES.checkAmount(2) < x || z < 6 || checkChallenge_Specific(null, [3])
        }
    },
    ureducer: {
        doReset() {
            if (COIN_BUYABLE_UPGRADES.checkAmount(2) < this.cost()) return;

            player.ureducers++;
            thirdDigitalizationWeeklyQuest()

            layerReset(0);
            restoreSavedUtils(3);
            resetAutomationTimer('ureducer');

            updateUtilsTitles()
        },
        cost() {
            const amount = checkChallenge_Specific(null, [6]) ? totalUtilsAmount() : player.ureducers;
            
            const s1 = UTILS_TITLES_CONFIG.ureducer.s1();
            const s2 = UTILS_TITLES_CONFIG.ureducer.s2();
            let cost = applyUtilsCostScaling(650, amount, 250, s1, 60);
            if (amount >= s2) {
                cost = Math.pow(cost, 1 + (amount - (s2 - 1)) / 60);
            }

            let finalCost = Math.pow(applyUtilsCostModifiers(cost, "ureducer"), ALGORITHM_TREE.tree[23].effect()) 
            return finalCost
        },
        disable(x = this.cost(), y = document.getElementById('ureducerBoost'), z = player.uadders) {
            y.disabled = COIN_BUYABLE_UPGRADES.checkAmount(2) < x || z < 4 || checkChallenge_Specific(null, [3])
        }
    }
}

const FREE_UTILS = {
    umultiplier() {
        let effect = UTILS_EFFECTS.uadder.effect_umulti()
        effect += player.shop.items.used[1]
        return checkChallenge_Specific(null, [8]) ? 0 : effect
    },
    upower() {
        let effect = UTILS_EFFECTS.uadder.effect_upower()
        effect += player.shop.items.used[2]
        effect += TREASURES.event.remembrance[3].temporary.effect()
        return checkChallenge_Specific(null, [8]) ? 0 : effect
    },
    uadder() {
        let effect = player.shop.items.used[6]
        effect += SHOP_BUYABLE_UPGRADES[6].hyper_effect()
        effect += TREASURES.event.remembrance[3].permanent.effect()
        return checkChallenge_Specific(null, [8]) ? 0 : effect
    },
}

/**
 * Применяет модификации к стоимости У-телей.
 * @param {Number} cost - Базовая стоимость У-теля с уже наложенным scaling, если он есть.
 * @param {String} type - Тип модификации, если он none (default) то к нему дополнительно применяется скидка У-разнителя.
 * @returns Измененная стоимость.
 */
function applyUtilsCostModifiers(cost, type="none") {
    if (BALANCE_SINGLE_UPGRADES.checkAmount(22)) cost /= BALANCE_EFFECTS.minus.buff.utilsCostReducer();
    if (BALANCE_SINGLE_UPGRADES.checkAmount(21)) cost *= BALANCE_EFFECTS.plus.nerf.utilsCostIncreaser();
    if (checkChallenge_Specific(null, [4])) cost = Math.pow(cost, 1.25);
    if (MINERALS.checkAmount(4)) cost -= MINERALS[4].effect3();
    if (type == "none") {
        cost -= UTILS_EFFECTS.ureducer.effect();
        cost -= SHOP_BUYABLE_UPGRADES[12].effect()
    }
    cost /= SHOP_BUYABLE_UPGRADES[12].hyper_effect()
    cost = Math.max(cost, 0);
    return cost;
}

/**
 * Универсальная функция для высчета стоимости У-телей и применения Scaling (прироста цен).
 * @param {Number} base - Базовая стоимость первого У-теля.
 * @param {Number} amount - Переменная количества определённого У-теля.
 * @param {Number} mult - Базовый прирост стоимости У-телей.
 * @param {Number} scalingStart - Начало прироста цены в зависимости от У-телей определенного типа.
 * @param {Number} divider - Делитель прироста цены, чем больше делитель тем ниже прирост.
 */
function applyUtilsCostScaling(base, amount, mult, scalingStart, divider) {
    const postScaler = 1 + (amount - (scalingStart-1)) / divider
    const cost = amount >= scalingStart // + eff24 можно дописать в аргументе
    ? Math.pow((base + (mult * amount)), postScaler) 
    : base + (mult * amount);
    return cost
}

// let cost = scaler >= 20 + eff24 
//     ? Math.pow((100 + (mult * scaler)), 1 + (scaler - 19 - eff24) / 80) 
//     : 100 + (mult * scaler);

// let cost = scaler >= 10 
//     ? Math.pow((250 + (mult * scaler)), 1 + (scaler - 9) / 50) 
//     : 250 + (mult * scaler);

// let cost = scaler >= 10 
//     ? Math.pow((250 + (80 * scaler)), 1 + (scaler - 9) / 60) 
//     : 250 + (80 * scaler);

// let cost = scaler >= 10 
//     ? Math.pow((650 + (250 * scaler)), 1 + (scaler - 9) / 60) 
//     : 650 + (250 * scaler);

function totalUtilsAmount() {
    return player.uadders + player.ureducers + player.umultipliers + player.upowers
}