const GAIN_SHARD_CLICK = {
    effect() {
        let effect = new Decimal("1")
        const mults = [
            [true, SHARD_BUYABLE_UPGRADES[1].effect()],
            [true, SUPERCRYSTAL_UPGRADES[33].effect()],
            [true, GAIN_SHARD.effect()]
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
            [true, GAIN_SHARD.effect()]
        ]
        mults.forEach(([cond, val]) => { if (cond) effect = effect.mul(val); });
        return Decimal.min(effect, new Decimal("1.79e308"))
    },
    offline(x, y) {
        if (x === undefined) x = calculateOfflineTime().gameTime;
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
            [true, DIGITAL_BUYABLE_UPGRADES[2].effect()],
            [true, REFLASH_SINGLES_UPGRADES[13].effect()],
            [true, virusBoost(3)],
        ]
        mults.forEach(([cond, val]) => { if (cond) effect = effect.mul(val); });
        return effect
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
            [true, GAIN_SHARD.effect()]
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
        let effect = 1 
        effect *= DIGITAL_BUYABLE_UPGRADES[2].effect()
        return effect * CHALLENGE[7].effect()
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
    { id: 12, elementId: 'shSingleU2', basePrice: 1e12, effect: function(x = this.unl()) { return x == 0 ? 1 : Decimal.pow(new Decimal(player.prestige.broken_currency).add(1), 0.055).mul(3) } },
    { id: 13, elementId: 'shSingleU3', basePrice: 1e18, effect: function(x = this.unl()) { return x == 0 ? 1 : Decimal.pow(new Decimal(player.prestige.currency).add(1), 0.0515).mul(4); } },
    { id: 21, elementId: 'shSingleU4', basePrice: 1e24, effect: function(x = this.unl()) {
        if (x == 0) return 1;
        let eff = 1 + Math.pow(player.rune.total_currency, 1.5);
        if (ACHS.has(48)) eff *= 1.04;
        return eff;
    } },
    { id: 22, elementId: 'shSingleU5', basePrice: 1e100, effect: function(x = this.unl()) { return x == 0 ? 1 : 1 + player.supercrystal.total_currency * 0.0005; } },
    { id: 23, elementId: 'shSingleU6', basePrice: 1e200, 
        effect: function(x = this.unl()) {
            if (x == 0) return 1;
            let r = 1 + player.rune.total_currency * 1.25;
            let s = 1 + player.supercrystal.total_currency * 1.75;
            let p = 1 + Math.pow(player.prestige.resets, 0.225);
            let c = 1 + new Decimal(player.prestige.this_reflash_currency).add(10).log10() / 1.2;
            return r * s * p * c;
        }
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

                if (this.percent(id) >= 100) {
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
    function breakSuccess(broken_crystals, gain) {
        document.getElementById('brokeCrystals').innerHTML = i18next.t('didBreakCrystal', {
            crystals: formatNumber(broken_crystals),
            shards: formatNumber(gain)
        });
        openWindow('submit', true);
        if (checkActiveVirus(3)) player.virus.current++;
    }

    const rawValue = howMuchCrystalsInput.value.trim();
    if (rawValue === '') {
        breakError();
        return;
    }

    const isPercent = rawValue.includes('%');
    const cleanStr = rawValue.replace('%', '').trim();
    const amountDec = isPercent
        ? new Decimal(parseFloat(cleanStr) || 0)
        : (cleanStr.includes('e') ? convert(cleanStr) : new Decimal(Math.floor(parseFloat(cleanStr) || 0)));

    const curCrystals = new Decimal(player.prestige.currency);

    if (amountDec.lte(0) || !Number.isFinite(amountDec.mantissa)) {
        breakError();
        return;
    }

    let broken_crystals = new Decimal(0);

    if (isPercent) {
        if (amountDec.gt(100)) {
            breakError();
            return;
        }
        const remaining = curCrystals.sub(curCrystals.mul(amountDec.div(100))).floor();
        broken_crystals = curCrystals.sub(remaining);
        if (broken_crystals.lte(0)) {
            breakError();
            return;
        }
        player.prestige.currency = remaining;
    } else {
        if (amountDec.gt(curCrystals)) {
            breakError();
            return;
        }
        broken_crystals = amountDec;
        player.prestige.currency = curCrystals.sub(broken_crystals).floor();
    }

    let gain = new Decimal(0);
    const minBreak = GAIN_SHARD_BREAK.min();
    const maxBreak = GAIN_SHARD_BREAK.max();

    if (broken_crystals.lt(1e4)) {
        const count = broken_crystals.toNumber();
        for (let i = 0; i < count; i++) {
            gain = gain.add(randomNumber(minBreak, maxBreak));
            if (new Decimal(player.prestige.broken_currency).eq(0) && i === 0) gain = gain.add(100);
        }
    } else {
        const avg = new Decimal(minBreak).add(maxBreak).div(2);
        gain = avg.mul(broken_crystals);
        if (new Decimal(player.prestige.broken_currency).eq(0)) gain = gain.add(100);
    }

    const CAP = 1.79e308;
    gain = Decimal.min(gain.mul(GAIN_SHARD_BREAK.effect()), CAP);

    breakSuccess(broken_crystals, gain);

    const add = Math.min(Number(gain) || CAP, CAP);
    player.shard.currency = Math.min((Number(player.shard.currency) || 0) + add, CAP);
    player.prestige.broken_currency = new Decimal(player.prestige.broken_currency).add(broken_crystals);
}

function getShardPerClick(e) {
    if (clicksPerSecond >= 10 || !SHARD_UNLOCKABLES.checkUnlockable(2)) return;

    const shardClicker = document.getElementById('shardClicker')

    if (!shardClicker.dataset.enterHandler) {
        shardClicker.dataset.enterHandler = '1';
        shardClicker.addEventListener("keydown", (evt) => { if (evt.key === "Enter") evt.preventDefault(); });
    }
    
    player.clicks.real++; clicksPerSecond++; player.clicks.prestige++;

    let shardGain = Number(GAIN_SHARD_CLICK.effect())
    
    for (let i = 1; i <= SIMULATION.effect(); i++) {
        player.clicks.simulated++;
        let getCrit = false;
        
        if (getCriticalClick() && SUPERCRYSTAL_UPGRADES.checkAmount(32)) {
            shardGain = shardGain * CRITICAL_MULTIPLIER.effect(); 
            getCrit = true; 
            player.clicks.critical++;
        }

        player.shard.currency = Math.min(player.shard.currency + shardGain, 1.79e308)

        spawnFloatingText(e, "+" + formatNumber(shardGain), getCrit, null, 'shardText');
    }
}

function unlockShardAch(id) {
    if (player.supercrystal.currency >= 1 && !SHARD_ACHIEVEMENTS.checkUnlocked(id)) {
        player.supercrystal.currency--;
        if (checkActiveVirus(5)) player.virus.current++
        player.shard_achievements.push(id);
    }
}