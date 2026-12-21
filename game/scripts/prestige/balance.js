const GAIN_BALANCE_NEUTRAL = {
    scales_of_balance() {
        return Math.pow(BALANCE.scales_of_balance() + player.balance.scales_of_balance, 3)
    },
    effect() {
        let effect = this.scales_of_balance() * BALANCE_BUYABLE_UPGRADES[3].effect()
        const mults = [
            [true, virusBoost(6)], // Аналогичный фикс
            [true, SHOP_BUYABLE_UPGRADES[14].effect()],
            [true, ALGORITHM_TREE.effect(33)],
            [true, DIGITAL_BUYABLE_UPGRADES[4].effect()],
            [true, ACHS.effect.neutral()]
        ];
        mults.forEach(([cond, val]) => { if (cond) effect *= val; });

        effect = Math.pow(effect, ALGORITHM_TREE.effect(111))
        return effect;
    },
    offline(y = calculateOfflineTime().gameTime) {
        let x = this.effect()
        return x * y
    }
}

const GAIN_BALANCE_SCALES = {
    effect() {
        if (!BALANCE_SINGLE_UPGRADES.checkAmount(23)) return 0;
        let effect = BALANCE.scales_of_balance() / 15000
        if (ACHS.has(70)) effect *= 1.1
        effect *= SHOP_BUYABLE_UPGRADES[14].hyper_effect()
        effect *= DIGITAL_BUYABLE_UPGRADES[4].effect()
        return effect
    },
    offline(y = calculateOfflineTime().gameTime) {
        let x = this.effect()
        return BALANCE_SINGLE_UPGRADES.checkAmount(23) ? x * y : 0;
    }
}

//BALANCE_BUYABLE_UPGRADES
const BALANCE_BUYABLE_UPGRADES = new BalanceBuyablesManager('balance', [
    { id: 1, basePrice: 10, power: 1.125, elementIndex: 2, elementId: 'balanceBuyableU1',
        cost: function(x = player.balance.upgrades.buyables[1]) {
            let logCost = Math.log10(this.basePrice) + x * Math.log10(this.power);
            let finalCost = Math.pow(10, logCost);

            return finalCost
        },
        effect: function(x = player.balance.upgrades.buyables[1]) { return x == 0 ? 1 : 1 + x / 250; } },
    { id: 2, basePrice: 10, power: 1.15, elementIndex: 3, elementId: 'balanceBuyableU2', 
        cost: function(x = player.balance.upgrades.buyables[2]) {
            let logCost = Math.log10(this.basePrice) + x * Math.log10(this.power);
            let finalCost = Math.pow(10, logCost);

            return finalCost
        },
        effect: function(x = player.balance.upgrades.buyables[2]) { return x == 0 ? 1 : Math.min(1 + x / 400, 2); } },
    { id: 3, basePrice: 50, power: 1.15, elementIndex: 4, elementId: 'balanceBuyableU3',
        cost: function(x = player.balance.upgrades.buyables[3]) {
            let logCost = Math.log10(this.basePrice) + x * Math.log10(this.power);
            let finalCost = Math.pow(10, logCost);

            return finalCost
        },
        effect: function(x = player.balance.upgrades.buyables[3]) { return x == 0 ? 1 : Math.pow(1.05, x); } }
], 'upgrades.buyables')

//BALANCE_SINGLE_UPGRADES
const BALANCE_SINGLE_UPGRADES = new BalanceSinglesManager('balance', 'upgrades.singles', [
    { id: 11, elementIndex: 0, basePrice: 100000, elementId: 'balanceSingleU1' },
    { id: 12, elementIndex: 1, basePrice: 100000, elementId: 'balanceSingleU2' },
    { id: 13, elementIndex: 2, basePrice: 1000000, elementId: 'balanceSingleU3' },
    { id: 21, elementIndex: 3, basePrice: 2500000, elementId: 'balanceSingleU4' },
    { id: 22, elementIndex: 4, basePrice: 2500000, elementId: 'balanceSingleU5' },
    { id: 23, elementIndex: 5, basePrice: 1e7, elementId: 'balanceSingleU6' },
    { id: 31, elementIndex: 6, basePrice: 1e8, elementId: 'balanceSingleU7' },
    { id: 32, elementIndex: 7, basePrice: 1e8, elementId: 'balanceSingleU8' },
    { id: 33, elementIndex: 8, basePrice: 1e10, elementId: 'balanceSingleU9' }
])

const BALANCE = {
    respec() {
        player.fortune.tokens += player.balance.total_coins.minus + player.balance.total_coins.plus;
        player.balance.coins.minus = 0; player.balance.total_coins.minus = 0;
        player.balance.coins.plus = 0; player.balance.total_coins.plus = 0;
        layerReset(1);
    },
    maxLineHeight: 168,
    ratio(a = player.balance.coins.plus, b = player.balance.coins.minus) {
        const leftPercent = getLeftValue(a, b);
        const rightPercent = getRightValue(a, b);
        document.getElementById('plusCoinBlockLine').style.height = `${(leftPercent / 100) * this.maxLineHeight}px`;
        document.getElementById('minusCoinBlockLine').style.height = `${(rightPercent / 100) * this.maxLineHeight}px`;
        return { leftPercent, rightPercent };
    },
    scales_of_balance: (a = player.balance.coins.plus, b = player.balance.coins.minus) => Math.min(a, b)
}

const BALANCE_EFFECTS = {
    plus: {
        buff: {
            currency: () => { return player.balance.coins.plus },
            coinBuff() {
                if (checkChallenge_Specific(null, [8])) return 1
                return Math.pow(1000, this.currency() * BALANCE_BUYABLE_UPGRADES[1].effect() * ALGORITHM_TREE.effect(123))
            },
            coinGainSoftcapPusher() {
                if (!BALANCE_SINGLE_UPGRADES.checkAmount(11) || checkChallenge_Specific(null, [8])) return 1
                return Math.pow(200, this.currency() * BALANCE_BUYABLE_UPGRADES[1].effect() * ALGORITHM_TREE.effect(123))
            },
            upgradePriceDivisor() {
                if (!BALANCE_SINGLE_UPGRADES.checkAmount(21) || checkChallenge_Specific(null, [8])) return 1
                return Math.pow(3, this.currency() * BALANCE_BUYABLE_UPGRADES[1].effect() * ALGORITHM_TREE.effect(123))
            },
            chanceBuffer() {
                if (!BALANCE_SINGLE_UPGRADES.checkAmount(31) || checkChallenge_Specific(null, [8])) return 1
                return 1 + this.currency() / 200 * BALANCE_BUYABLE_UPGRADES[1].effect() * ALGORITHM_TREE.effect(123)
            }
        },
        nerf: {
            currency: () => { return player.balance.coins.plus },
            crystalGainNerf() {
                if (checkChallenge_Specific(null, [8])) return 1
                return Math.pow(2.2, subtractPercentage(this.currency(), BALANCE_BUYABLE_UPGRADES[2].effect()))
            },
            crystalSoftcapHarsher() {
                if (!BALANCE_SINGLE_UPGRADES.checkAmount(11) || checkChallenge_Specific(null, [8])) return 0
                return subtractPercentage(this.currency() / 500, BALANCE_BUYABLE_UPGRADES[2].effect())
            },
            utilsCostIncreaser() {
                if (!BALANCE_SINGLE_UPGRADES.checkAmount(21) || checkChallenge_Specific(null, [8])) return 1
                return 1 + subtractPercentage(this.currency() / 30, BALANCE_BUYABLE_UPGRADES[2].effect())
            },
        }
    },
    minus: {
        buff: { // Протестировать эти баффы а то я хардкод убрал
            currency: () => { return player.balance.coins.minus },
            crystalGainBuff() {
                if (checkChallenge_Specific(null, [8])) return 1
                return Math.pow(2.2, this.currency() * BALANCE_BUYABLE_UPGRADES[1].effect() * ALGORITHM_TREE.effect(123))
            },
            crystalSoftcapSofter() {
                if (!BALANCE_SINGLE_UPGRADES.checkAmount(11) || checkChallenge_Specific(null, [8])) return 0
                return this.currency() / 500 * BALANCE_BUYABLE_UPGRADES[1].effect() * ALGORITHM_TREE.effect(123)
            },
            utilsCostReducer() {
                if (!BALANCE_SINGLE_UPGRADES.checkAmount(21) || checkChallenge_Specific(null, [8])) return 1
                return 1 + this.currency() / 30 * BALANCE_BUYABLE_UPGRADES[1].effect() * ALGORITHM_TREE.effect(123)
            },
            crystalSoftcapPusher() {
                if (!BALANCE_SINGLE_UPGRADES.checkAmount(31) || checkChallenge_Specific(null, [8])) return 0
                return this.currency() != 0 ? 33 * Math.pow(3, this.currency() * BALANCE_BUYABLE_UPGRADES[1].effect() * ALGORITHM_TREE.effect(123)) : 1
            }
        },
        nerf: {
            currency: () => { return player.balance.coins.minus },
            coinNerf() {
                if (checkChallenge_Specific(null, [8])) return 1
                return Math.pow(1000, subtractPercentage(this.currency(), BALANCE_BUYABLE_UPGRADES[2].effect()))
            },
            coinGainSoftcapPuller() {
                if (!BALANCE_SINGLE_UPGRADES.checkAmount(11) || checkChallenge_Specific(null, [8])) return 1
                return Math.pow(200, subtractPercentage(this.currency(), BALANCE_BUYABLE_UPGRADES[2].effect()))
            },
            upgradePriceMultiplier() {
                if (!BALANCE_SINGLE_UPGRADES.checkAmount(21) || checkChallenge_Specific(null, [8])) return 1
                return Math.pow(3, subtractPercentage(this.currency(), BALANCE_BUYABLE_UPGRADES[2].effect()))
            },
        }
    }
}

function exchangeFortuneTokensToBalance(type) {
    if (player.fortune.tokens <= 0 || player.balance.coins[type] >= 10) return 0;
    player.balance.total_coins[type]++
    player.balance.coins[type]++
    player.fortune.tokens--;
    if (checkActiveVirus(6)) player.virus.current++
    player.achievement_conditions[69] = false
}

function maxBuyAllBalance() {
    BALANCE_BUYABLE_UPGRADES.buyMax(true)
}