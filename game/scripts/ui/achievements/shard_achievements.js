//SHARD_ACHIEVEMENTS
const SHARD_ACHIEVEMENTS = {
    checkUnlocked(id) {
        return player.shard_achievements.includes(id);
    },
    max() {
        return (typeof ALGORITHM_TREE !== 'undefined' && ALGORITHM_TREE.checkAmount(93)) ? 999 : 10;
    },
    // Функция прокачки уровня достижения осколков
    upgrade(x) {
        if (player.shard.achievements[x] >= this.max() || !SHOP_SPECIAL_UPGRADES.checkAmount(3)) return 0;
        
        const cur = this[x].current();
        const goal = this[x].goal();

        const isReady = (cur instanceof Decimal) 
            ? cur.gte(goal) 
            : ((goal instanceof Decimal) ? goal.lte(cur) : cur >= goal);

        if (isReady) {
            player.shard.achievements[x]++;
        }
    },
    _barsCache: null,
    check() {
        if (!this._barsCache || this._barsCache.length === 0) {
            this._barsCache = document.getElementsByClassName('shardAchBar');
        }
        
        const decimalAchs = [true, false, true, false, false, false, false, false, false, false];
        
        for (let i = 1; i <= 10; i++) {
            this.upgrade(i);

            const bar = this._barsCache[i - 1];
            if (bar) {
                let r = this.ratio(i, decimalAchs[i - 1]);
                if (!Number.isFinite(r) || isNaN(r)) r = 0;
                r = Math.min(100, Math.max(0, r));

                // Устанавливаем заполнение через width и дублируем clipPath для совместимости
                bar.style.width = `${r}%`;
                bar.style.clipPath = `inset(0 ${100 - r}% 0 0)`;
            }
        }
    },
    effectCalculation(id, baseEffectVal, isAdditive) {
        let unlockableLevel = Math.ceil(id / 2);
        if (!(SHOP_SPECIAL_UPGRADES.checkAmount(3) && this.checkUnlocked(unlockableLevel))) return 1;
        let effect = baseEffectVal ?? 1;
        const mults = [
            [true, FORTUNE_BOOSTS[9].effect()],
            [true, virusBoost(5)],
        ];
        mults.forEach(([cond, val]) => { if (cond) effect *= val; });
        if (id != 10) effect *= this[10].effect()
        return isAdditive ? 1 + effect : effect;
    },
    goal(isDecimal = false, x, isMultiplicative = false, stepGrowth = 0) {
        let base = this[x].base();
        let scale = this[x].scale();
        let amount = player.shard.achievements[this[x].id] || 0;
        let algoEff = (typeof ALGORITHM_TREE !== 'undefined') ? ALGORITHM_TREE.effect(93) : 1;

        if (isDecimal) {
            base = toDecimal(base);
            scale = toDecimal(scale);

            // amount=0 -> 0, amount=1 -> 1, amount=2 -> 2 + stepGrowth, amount=3 -> 3 + 3*stepGrowth...
            const steps = amount + stepGrowth * (amount * (amount - 1)) / 2;
            const scaleLog = Number(scale.log10()) * steps;
            return base.mul(Decimal.pow(10, scaleLog)).pow(algoEff);
        }

        if (isMultiplicative) {
            return base + scale * amount;
        }

        return Math.pow(base * Math.pow(scale, amount), algoEff);
    },
    ratio(x, isDecimal = false) { 
        let cur = this[x].current();
        let goal = this[x].goal();

        if (isDecimal || (cur instanceof Decimal) || (goal instanceof Decimal)) {
            cur = toDecimal(cur);
            goal = toDecimal(goal);
            if (goal.lte(0)) return 0;
            if (cur.gte(goal)) return 100;
            let logCur = cur.add(1).log10();
            let logGoal = goal.add(1).log10();
            return logGoal > 0 ? Math.min(100, Math.max(0, (logCur / logGoal) * 100)) : 0;
        }

        if (goal <= 0) return 0;
        return Math.min(100, Math.max(0, (cur / goal) * 100));
    },
    1: {
        id: 1,
        current() { return player.coin.this_reflash_currency; },
        base() { return new Decimal("1e50"); },
        scale() { return new Decimal("1e20"); },
        goal() { return SHARD_ACHIEVEMENTS.goal(true, this.id, false, 1); },
        effect() {
            let amount = player.shard.achievements[this.id];
            let baseEffect = Math.pow(8, amount);
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, baseEffect, false);
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, typeof ALGORITHM_TREE !== 'undefined' ? ALGORITHM_TREE.effect(92) : 1);
        }
    },
    2: {
        id: 2,
        current() { return player.supercoin.this_reflash_currency; },
        base() { return 1000; },
        scale() { return 2; },
        goal() { return SHARD_ACHIEVEMENTS.goal(false, this.id, false, 0.5); },
        effect() {
            let amount = player.shard.achievements[this.id];
            let baseEffect = amount / 80;
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, baseEffect, true);
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, typeof ALGORITHM_TREE !== 'undefined' ? ALGORITHM_TREE.effect(92) : 1);
        }
    },
    3: {
        id: 3,
        current() { return player.prestige.this_reflash_currency; },
        base() { return new Decimal("1e10"); },
        scale() { return new Decimal("1e10"); },
        goal() { return SHARD_ACHIEVEMENTS.goal(true, this.id, false, 0.5); },
        effect() {
            let amount = player.shard.achievements[this.id];
            let baseEffect = Math.pow(4.33, amount);
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, baseEffect, false);
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, typeof ALGORITHM_TREE !== 'undefined' ? ALGORITHM_TREE.effect(92) : 1);
        }
    },
    4: {
        id: 4,
        current() { return player.shard.currency; },
        base() { return new Decimal("1e25"); },
        scale() { return new Decimal("1e25"); },
        goal() { return SHARD_ACHIEVEMENTS.goal(false, this.id); },
        effect() {
            let amount = player.shard.achievements[this.id];
            let baseEffect = Math.pow(10, amount);
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, baseEffect, false);
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, typeof ALGORITHM_TREE !== 'undefined' ? ALGORITHM_TREE.effect(92) : 1);
        }
    },
    5: {
        id: 5,
        current() { return player.achievements.length; },
        base() { return 10; },
        scale() { return 10; },
        goal() { return SHARD_ACHIEVEMENTS.goal(false, this.id, true); },
        effect() {
            let amount = player.shard.achievements[this.id];
            let baseEffect = Math.pow(1.95, amount);
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, baseEffect, false);
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, typeof ALGORITHM_TREE !== 'undefined' ? ALGORITHM_TREE.effect(92) : 1);
        }
    },
    6: {
        id: 6,
        current() { 
            const totalSec = player.time?.real?.total?.timer || 0;
            return Math.floor(totalSec / 86400); 
        },
        base() { return 1; },
        scale() { return 2; },
        goal() { return SHARD_ACHIEVEMENTS.goal(false, this.id); },
        effect() {
            let amount = player.shard.achievements[this.id];
            let baseEffect = 0.0015 * amount;
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, baseEffect, true);
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, typeof ALGORITHM_TREE !== 'undefined' ? ALGORITHM_TREE.effect(92) : 1);
        }
    },
    7: {
        id: 7,
        current() { return player.prestige.resets; },
        base() { return 1e6; },
        scale() { return 10; },
        goal() { return SHARD_ACHIEVEMENTS.goal(true, this.id, false, 0.4); },
        effect() {
            let amount = player.shard.achievements[this.id];
            let baseEffect = Math.pow(2.1, amount);
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, baseEffect, false);
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, typeof ALGORITHM_TREE !== 'undefined' ? ALGORITHM_TREE.effect(92) : 1);
        }
    },
    8: {
        id: 8,
        current() { return player.clicks.simulated; },
        base() { return 1000; },
        scale() { return 2; },
        goal() { return SHARD_ACHIEVEMENTS.goal(false, this.id); },
        effect() {
            let amount = player.shard.achievements[this.id];
            let baseEffect = 0.04 * amount;
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, baseEffect, true);
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, typeof ALGORITHM_TREE !== 'undefined' ? ALGORITHM_TREE.effect(92) : 1);
        }
    },
    9: {
        id: 9,
        current() { return player.clicks.critical; },
        base() { return 100; },
        scale() { return 2; },
        goal() { return SHARD_ACHIEVEMENTS.goal(false, this.id); },
        effect() {
            let amount = player.shard.achievements[this.id];
            let baseEffect = Math.pow(1.25, amount);
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, baseEffect, false);
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, typeof ALGORITHM_TREE !== 'undefined' ? ALGORITHM_TREE.effect(92) : 1);
        }
    },
    10: {
        id: 10,
        current() { 
            let sum = 0; 
            for (let i = 1; i <= 10; i++) sum += (player.shard.achievements[i] || 0); 
            return sum; 
        },
        base() { return 10; },
        scale() { return 10; },
        goal() { return SHARD_ACHIEVEMENTS.goal(false, this.id, true); },
        effect() {
            let amount = player.shard.achievements[this.id];
            let baseEffect = 1 + 0.05 * amount;
            let effect = SHARD_ACHIEVEMENTS.effectCalculation(this.id, baseEffect, false);
            return checkChallenge_Specific(null, [8]) ? 1 : Math.pow(effect, typeof ALGORITHM_TREE !== 'undefined' ? ALGORITHM_TREE.effect(92) : 1);
        }
    }
};

function respecShardAchs() {
    player.supercrystal.currency += player.shard_achievements.length
    player.shard_achievements = []
}