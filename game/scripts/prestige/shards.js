const GAIN_SHARD_CLICK = {
    effect() {
        let effect = new Decimal("1")
        const mults = [
            [true, SHARD_BUYABLE_UPGRADES[1].effect()],
            [true, SUPERCRYSTAL_UPGRADES[33].effect()],
            [true, ALGORITHM_TREE.effect(91)],
            [true, SHARD_EFFECT.effect()]
        ]
        mults.forEach(([cond, val]) => { if (cond) effect = effect.mul(val); });
        return Decimal.min(effect, new Decimal("1.79e308"))
    }
}

const GAIN_SHARD_SECOND = {
    effect() {
        if (!SHARD_UNLOCKABLES.checkUnlockable(2)) return 0;
        let effect = new Decimal("1")
        const mults = [
            [true, SHARD_BUYABLE_UPGRADES[2].effect()],
            [true, MINERALS[3].effect2()],
            [ACHS.has(39), 1.337],
            [true, ACHS.effect.shard()],
            [player.shard.achievements[4], SHARD_ACHIEVEMENTS[4].effect()],
            [true, SHARD_EFFECT.effect()]
        ]
        mults.forEach(([cond, val]) => { if (cond) effect = effect.mul(val); });
        return Decimal.min(effect, new Decimal("1.79e308"))
    },
    offline(x, y) {
        if (x === undefined) x = calculateOfflineTime();
        if (y === undefined) y = this.effect();
        return x * y;
    }
}

const GAIN_SHARD = {
    effect() {
        let effect = new Decimal("1")
        const mults = [
            [true, SHOP_BUYABLE_UPGRADES[5].effect()],
            [true, FORTUNE_BOOSTS[3].effect()],
            [true, BREAKPRESTIGE_BUYABLE_UPGRADES[3].effect()],
            [true, SHARD_SINGLE_UPGRADES[23].effect()],
            [true, ALGORITHM_TREE.effect(42)],
            [true, ALGORITHM_TREE.effect(91)],
            [true, TREASURES.event.digitalization[5].permanent.effect()],
            [true, TREASURES.event.digitalization[5].temporary.effect()],
            [true, virusBoost(3)],
        ]
        mults.forEach(([cond, val]) => { if (cond) effect = effect.mul(val); });
    }
}

const GAIN_SHARD_BREAK = {
    min() { return SHARD_BUYABLE_UPGRADES[3].effect().min },
    max() { return 100 * SHARD_BUYABLE_UPGRADES[3].effect().max },
    effect() {
        let effect = new Decimal("1")
        const mults = [
            [true, SUPERCRYSTAL_UPGRADES[33].effect()],
            [true, SHOP_BUYABLE_UPGRADES[19].effect()],
            [true, SHARD_EFFECT.effect()]
        ]
        mults.forEach(([cond, val]) => { if (cond) effect = effect.mul(val); });
        return Decimal.min(effect, new Decimal("1.79e308")) 
    }
}

const SHARD_EFFECT = {
    base_effect() {
        let effect = new Decimal("1").add(player.shard.currency / 100)
        const mults = [
            [ACHS.has(30), Math.pow(player.prestige.resets + 1, 0.3)],
            [true, PRESTIGE_CHALLENGE[3].effect()],
            [true, SHARD_SINGLE_UPGRADES[21].effect()]
        ]
        mults.forEach(([cond, val]) => { if (cond) effect = effect.mul(val); });

        if (checkChallenge_Specific([5,6,7,11])) effect = effect.sqrt()
        if (checkChallenge_Specific([3,8])) effect = effect.pow(0.25)
        if (checkChallenge_SeparateType('prestige')) effect = effect.pow(0.25)
        if (checkChallenge_Specific(null, [1, 7])) effect = new Decimal("0.01").sqrt().sqrt()
        if (checkChallenge_Specific(null, [2, 7])) effect = effect.sqrt().pow(0.25).pow(0.02);
        
        return effect
    },
    softcap_start() {
        return SUPERCRYSTAL_UPGRADES[23].effect()
    },
    softcap_power() {
        return SHOP_PERMANENT_UPGRADES[3].effect()
    },
    post_softcap_effect() {
        return CHALLENGE[7].effect()
    },
    effect() {
        let baseEffect = this.base_effect()
        let softcapStart = this.softcap_start(), softcapPower = this.softcap_power()
        let postSoftcapEffect = this.post_softcap_effect()
        let finalEffect = softCapDecimal(baseEffect, softcapStart, softcapPower)

        return checkChallenge_Specific(null, [8]) ? 1 : finalEffect.mul(postSoftcapEffect)
    }
}

//SHARD_BUYABLE_UPGRADES
const SHARD_BUYABLE_UPGRADES = new UniversalBuyablesManager('shard', [
    {
        id: 1, power: 2.6, basePrice: 1000, elementId: 'shBuyableU1',
        customCostMod: function() { return player.shard.singleUpgrades.includes(13) ? 1 / SHARD_SINGLE_UPGRADES[13].effect() : 1; },
        effect: function(x = player.shard.upgrades[1]) {
            let eff = Math.pow(2, x);
            if (player.shard.singleUpgrades.includes(12)) eff *= SHARD_SINGLE_UPGRADES[12].effect();
            return eff;
        },
    },
    {
        id: 2, power: 4.6, basePrice: 1000, elementId: 'shBuyableU2',
        customCostMod: function() { return player.shard.singleUpgrades.includes(13) ? 1 / SHARD_SINGLE_UPGRADES[13].effect() : 1; },
        effect: function(x = player.shard.upgrades[2]) {
            let eff = Math.pow(3, x);
            if (player.shard.singleUpgrades.includes(12)) eff *= SHARD_SINGLE_UPGRADES[12].effect();
            return eff;
        },
    },
    {
        id: 3, power: 62, basePrice: 5000, elementId: 'shBuyableU3',
        customCostMod: function() { return player.shard.singleUpgrades.includes(13) ? 1 / SHARD_SINGLE_UPGRADES[13].effect() : 1; },
        effect: function(x = player.shard.upgrades[3]) {
            let min = Math.pow(2, x);
            let max = Math.pow(1.7, x);
            if (player.shard.singleUpgrades.includes(12)) {
                let eff12 = SHARD_SINGLE_UPGRADES[12].effect();
                min *= eff12;
                max *= eff12;
            }
            return { min, max }; // Класс спокойно вернет этот объект туда, где он нужен!
        },
    }
])

//SHARD_SINGLE_UPGRADES
const SHARD_SINGLE_UPGRADES = new UniversalSinglesManager('shard', 'singleUpgrades', [
    { id: 11, elementId: 'shSingleU1', basePrice: 500000, effect: function(x = this.unl()) { 
        let safeTotal = Math.min(player.shard.currency || 0, 1e308);
        return x == 0 ? 1 : 1 + Math.pow(safeTotal + 1, 0.04) * 6; } 
    },
    { id: 12, elementId: 'shSingleU2', basePrice: 1e12, effect: function(x = this.unl()) { return x == 0 ? 1 : 1 + Math.pow(player.prestige.broken_currency + 1, 0.055) * 3 } },
    { id: 13, elementId: 'shSingleU3', basePrice: 1e18, effect: function(x = this.unl()) { return x == 0 ? 1 : 1 + Math.pow(player.prestige.currency + 1, 0.0515) * 4; } },
    { id: 21, elementId: 'shSingleU4', basePrice: 1e24, effect: function(x = this.unl()) {
        if (x == 0) return 1;
        let eff = 1 + Math.pow(player.rune.total_currency, 1.5);
        if (ACHS.has(48)) eff *= 1.04;
        return eff;
    } },
    { id: 22, elementId: 'shSingleU5', basePrice: 1e100, effect: function(x = this.unl()) { return x == 0 ? 1 : 1 + player.supercrystal.total_currency * 0.0005; } },
    { id: 23, elementId: 'shSingleU6', basePrice: 1e200, effect: function(x = this.unl()) {
        if (x == 0) return 1
        let r = 1 + player.rune.total_currency * 1.25, s = 1 + player.supercrystal.total_currency * 1.75, p = 1 + Math.pow(player.prestige.resets, 0.225), c = 1 + Math.log10(player.prestige.this_reflash_currency+10)/1.2
        return r*s*p*c} 
    }
])

// UNL.shard.unlockables
const SHARD_UNLOCKABLES = {
    items: {
        1: { key: 'second', cost: 1000 },
        2: { key: 'click', cost: 1000 },
        3: { key: 'buyables', cost: 10000 },
        4: { key: 'singles', cost: 100000 }
    },
    intervals: {},
    cachedBars: {},

    checkUnlockable(id) {
        return player.shard.unlockables.includes(id);
    },

    percent(id) {
        const item = this.items[id];
        if (!item) return 0;
        const consumed = player.shard.consumed[item.key] || 0;
        return Math.min(100, Math.max(0, (consumed / item.cost) * 100));
    },

    startHold(id) {
        this.stopHold(id); // глушим старый, если висел
        if (this.checkUnlockable(id)) return;

        const item = this.items[id];
        const sub = item.cost / 500;

        this.intervals[id] = setInterval(() => {
            const cur = player.shard.currency;
            const p = this.percent(id);

            if (cur >= sub) {
                const amount = sub * (1 + p / 20);
                player.shard.currency -= amount;
                player.shard.consumed[item.key] += amount;

                // Проверяем завершение
                if (this.percent(id) >= 100) {
                    // Возврат излишка
                    const refund = player.shard.consumed[item.key] - item.cost;
                    if (refund > 0) player.shard.currency += refund;
                    player.shard.consumed[item.key] = item.cost;

                    if (!this.checkUnlockable(id)) {
                        player.shard.unlockables.push(id);
                    }
                    this.stopHold(id);
                }
            }
        }, 50);
    },

    stopHold(id) {
        if (this.intervals[id]) {
            clearInterval(this.intervals[id]);
            delete this.intervals[id];
        }
    },

    update() {
        for (let id = 1; id <= 4; id++) {
            const bar = this.cachedBars[id];
            if (bar) {
                bar.style.width = `${this.percent(id)}%`;
            }
        }
    },

    init() {
        const startEvents = ['mousedown', 'touchstart'];
        const stopEvents = ['mouseup', 'mouseleave', 'touchend', 'touchcancel'];

        for (let id = 1; id <= 4; id++) {
            const baseBtn = document.getElementById(`shardUnlockableBase${id}`);
            this.cachedBars[id] = document.getElementById(`shardUnlock${id}`);

            if (baseBtn) {
                startEvents.forEach(evt => 
                    baseBtn.addEventListener(evt, () => this.startHold(id), { passive: true })
                );
                stopEvents.forEach(evt => 
                    baseBtn.addEventListener(evt, () => this.stopHold(id), { passive: true })
                );
            }
        }
    }
};

//SHARD_ACHIEVEMENTS
const SHARD_ACHIEVEMENTS = {
    checkUnlocked(id) {
        return player.shard_achievements.includes(id)
    },
    max() {
        return ALGORITHM_TREE.checkAmount(93) ? 100 : 10
    },
    // это функция прибавления ДОСТИЖЕНИЯ ОСКОЛКОВ
    upgrade(x) {
        if (player.shard.achievements[x] >= this.max() || !SHOP_SPECIAL_UPGRADES.checkAmount(3)) return 0
        if (this[x].current() >= this[x].goal()) player.shard.achievements[x]++
    },
    _barsCache: null,
    check() {
        if (!this._barsCache) this._barsCache = document.getElementsByClassName('shardAchBar');
        let decimalAchs = [true, false, true, true, false, false, false, false, false, false]
        for (let i = 1; i <= 10; i++) {
            this.upgrade(i);
            if (this._barsCache[i - 1]) this._barsCache[i - 1].style.clipPath = `inset(0 ${100 - this.ratio(i, decimalAchs[i-1])}% 0 0)`;
        }
    },
    effectCalculation(id, baseEffect, isAdditive) {
        let unlockableLevel = Math.ceil(id / 2)
        if (!(SHOP_SPECIAL_UPGRADES.checkAmount(3) && this.checkUnlocked(unlockableLevel))) return 1;
        let effect = 1
        const mults = [
            [true, FORTUNE_BOOSTS[9].effect()],
            [true, SHARD_ACHIEVEMENTS[10].effect()],
            [true, virusBoost(5)],
            [true, ALGORITHM_TREE.effect(92)]

        ]
        mults.forEach(([cond, val]) => { if (cond) effect *= val; });
        return isAdditive ? 1 + effect : effect
    },
    goal(isDecimal=false, x, isMultiplicative=false) {
        let base = this[x].base(), scale = this[x].scale()
        let amount = player.shard.achievements[this[x].id]
        switch (true) {
            case isDecimal:
                return (base.mul(scale.pow(amount))).pow(ALGORITHM_TREE.effect(93))
            case isMultiplicative:
                return base + scale * amount
            default:
                return Math.pow(base * Math.pow(scale, amount), ALGORITHM_TREE.effect(93))
                break;
        }
    },
    ratio(x, isDecimal=false) { 
        if (isDecimal) return findRatioDecimal(this[x].current(), this[x].goal())
        return findRatio(this[x].current(), this[x].goal())
    },
    1: {
        id: 1,
        current() { return player.coin.this_reflash_currency },
        base() {
            return new Decimal("1e50")
        },
        scale() {
            return new Decimal("1e20")
        },
        goal() {
            return SHARD_ACHIEVEMENTS.goal(true, this.id)
        },
        effect() {
            let amount = player.shard.achievements[this.id]
            let baseEffect = Math.pow(8, amount)
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, this.baseEffect, false)
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, ALGORITHM_TREE.effect(92))
        }
    },
    2: {
        id: 2,
        current() { return player.supercoin.this_reflash_currency },
        base() {
            return 1000
        },
        scale() {
            return 2
        },
        goal() {
            return SHARD_ACHIEVEMENTS.goal(false, this.id)
        },
        effect() {
            let amount = player.shard.achievements[this.id]
            let baseEffect = amount / 50
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, this.baseEffect, true)
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, ALGORITHM_TREE.effect(92))
        }
    },
    3: {
        id: 3,
        current() { return player.prestige.this_reflash_currency },
        base() {
            return new Decimal("1e10")
        },
        scale() {
            return new Decimal("1e10")
        },
        goal() {
            return SHARD_ACHIEVEMENTS.goal(true, this.id)
        },
        effect() {
            let amount = player.shard.achievements[this.id]
            let baseEffect = Math.pow(4.33, amount)
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, this.baseEffect, false)
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, ALGORITHM_TREE.effect(92))
        }
    },
    4: {
        id: 4,
        current() { return player.shard.currency },
        base() {
            return new Decimal("1e25")
        },
        scale() {
            return new Decimal("1e25")
        },
        goal() {
            return SHARD_ACHIEVEMENTS.goal(true, this.id)
        },
        effect() {
            let amount = player.shard.achievements[this.id]
            let baseEffect = Math.pow(10, amount)
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, this.baseEffect, false)
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, ALGORITHM_TREE.effect(92))
        }
    },
    5: {
        id: 5,
        current() { return player.achievements.length },
        base() {
            return 10
        },
        scale() {
            return 10
        },
        goal() {
            return SHARD_ACHIEVEMENTS.goal(false, this.id, true)
        },
        effect() {
            let amount = player.shard.achievements[this.id]
            let baseEffect = Math.pow(1.95, amount)
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, this.baseEffect, true)
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, ALGORITHM_TREE.effect(92))
        }
    },
    6: {
        id: 6,
        current() { return player.time.real.total.days },
        base() {
            return 1
        },
        scale() {
            return 2
        },
        goal() {
            return SHARD_ACHIEVEMENTS.goal(false, this.id)
        },
        effect() {
            let amount = player.shard.achievements[this.id]
            let baseEffect = 0.002 * amount
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, this.baseEffect, true)
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, ALGORITHM_TREE.effect(92))
        }
    },
    7: {
        id: 7,
        current() { return player.prestige.resets },
        base() {
            return 1e6
        },
        scale() {
            return 10
        },
        goal() {
            return SHARD_ACHIEVEMENTS.goal(false, this.id)
        },
        effect() {
            let amount = player.shard.achievements[this.id]
            let baseEffect = Math.pow(2.1, amount)
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, this.baseEffect, true)
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, ALGORITHM_TREE.effect(92))
        }
    },
    8: {
        id: 8,
        current() { return player.clicks.simulated },
        base() {
            return 1000
        },
        scale() {
            return 2
        },
        goal() {
            return SHARD_ACHIEVEMENTS.goal(false, this.id)
        },
        effect() {
            let amount = player.shard.achievements[this.id]
            let baseEffect = 0.04 * amount
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, this.baseEffect, true)
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, ALGORITHM_TREE.effect(92))
        }
    },
    9: {
        id: 9,
        current() { return player.clicks.critical },
        base() {
            return 100
        },
        scale() {
            return 2
        },
        goal() {
            return SHARD_ACHIEVEMENTS.goal(false, this.id)
        },
        effect() {
            let amount = player.shard.achievements[this.id]
            let baseEffect = Math.pow(1.25, amount)
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, this.baseEffect, true)
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, ALGORITHM_TREE.effect(92))
        }
    },
    10: {
        id: 10,
        current() { let sum = 0; for (let i = 1; i <= 10; i++) sum += player.shard.achievements[i]; return sum },
        base() {
            return 10
        },
        scale() {
            return 10
        },
        goal() {
            return SHARD_ACHIEVEMENTS.goal(false, this.id, true)
        },
        effect() {
            let amount = player.shard.achievements[this.id]
            let baseEffect = Math.pow(1.1, amount)
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, this.baseEffect, true)
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, ALGORITHM_TREE.effect(92))
        }
    },
}

function maxBuyAllShards() {
    SHARD_BUYABLE_UPGRADES.buyMax(true)
}

const howMuchCrystalsInput = document.getElementById('howMuchCrystalsInput')
howMuchCrystalsInput.addEventListener("keydown", function(event) {
    if (event.key == "Enter") submitTheBreak();
});

/**
 * Функция отправки запроса на разбитие кристаллов чтобы получить осколки.
 */
function submitTheBreak() {
    function breakError() {
        document.getElementById('falseBrokeCrystals').innerHTML = i18next.t('didNotBreakCrystal');
        openWindow('falseSubmit', true);
    }
    function breakSuccess() {
        document.getElementById('brokeCrystals').innerHTML = i18next.t('didBreakCrystal', {
            crystals: formatNumber(broken_crystals),
            shards: formatNumber(gain)
        });
        openWindow('submit', true);
        if (checkActiveVirus(3)) player.virus.current++
    }
    const rawValue = howMuchCrystalsInput.value.trim();
    const amount = rawValue.includes('e') ? convert(rawValue) : parseInt(parseFloat(rawValue));
    let broken_crystals = amount, temp = 0, gain = 0

    // Проверяем: поле не пустое, спарсилось число, число конечное и строго больше нуля
    const isValid = rawValue !== '' && Number.isFinite(amount) && amount > 0 && amount > player.prestige.currency;
    if (!isValid) {
        breakError();
        return; 
    }
    
    const type = rawValue.includes('%') ? 'percent' : 'number'

    // БЛОК ПРОВЕРКИ СМОЖЕМ ЛИ МЫ ОТНЯТЬ КРИСТАЛЛЫ, ЕСЛИ ДА ТО ОТНИМАЕМ
    // ТУТ МЫ ВЫЧЛЕНЯЕМ КОЛИЧЕСТВО КРИСТАЛЛОВ КОТОРЫЕ МЫ РАЗБИЛИ
    if (type === 'percent' && amount <= 100) {
        temp = Math.floor(player.prestige.currency - (player.prestige.currency * (amount / 100)));
        broken_crystals = player.prestige.currency - temp;
        player.prestige.currency = Math.floor(temp);
    }
    else if (type === 'number' && amount <= player.prestige.currency) {
        player.prestige.currency -= amount
    }
    else {
        breakError()
        return
    }

    // БЛОК НАЧИСЛЕНИЯ ДОХОДА ОСКОЛКОВ
    // ТУТ КАЖДЫЙ РАЗБИТЫЙ КРИСТАЛЛ ГЕНЕРИРУЕТ СЛУЧАЙНОЕ ЧИСЛО ОСКОЛКОВ И СУММИРУЕТСЯ
    if (broken_crystals < 1e4) {
        for (let i = 0; i < broken_crystals; i++) {
            gain += randomNumber(GAIN_SHARD_BREAK.min(), GAIN_SHARD_BREAK.max());
            if (player.prestige.broken_currency === 0) gain += 100;
        }
    } 
    else {
        gain = ((GAIN_SHARD_BREAK.min() + GAIN_SHARD_BREAK.max()) / 2) * broken_crystals;
    }

    gain *= GAIN_SHARD_BREAK.effect()
    breakSuccess();
    player.shard.currency += gain;
    player.prestige.broken_currency += broken_crystals;
}

function getShardPerClick(e) {
    if (clicksPerSecond >= 10 || SHARD_UNLOCKABLES.checkUnlockable(2)) return;

    const shardClicker = document.getElementById('shardClicker')

    if (!shardClicker.dataset.enterHandler) {
        shardClicker.dataset.enterHandler = '1';
        shardClicker.addEventListener("keydown", (evt) => { if (evt.key === "Enter") evt.preventDefault(); });
    }
    
    player.clicks.real++; clicksPerSecond++;
    
    for (let i = 1; i <= SIMULATION.effect(); i++) {
        player.clicks.simulated++;
        let shardGain = GAIN_SHARD_CLICK.effect();
        let getCrit = false;
        
        if (getCriticalClick() && SUPERCRYSTAL_UPGRADES.checkAmount(32)) {
            shardGain = shardGain.mul(CRITICAL_MULTIPLIER.effect()); 
            getCrit = true; 
            player.clicks.critical++;
        }

        player.shard.currency = Math.min(player.shard.currency + shardGain, 1.79e308)

        spawnFloatingText(e, "+" + formatNumber(shardGain), getCrit, 'shardText');
    }
}

function unlockShardAch(id) {
    if (player.supercrystal.currency >= 1 && !SHARD_ACHIEVEMENTS.checkUnlocked(id)) {
        player.supercrystal.currency--;
        if (checkActiveVirus(5)) player.virus.current++
        player.shard_achievements.push(id);
    }
}