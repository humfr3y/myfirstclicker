const PRESTIGE_BUYABLE_UPGRADES = new UniversalBuyablesManager('prestige', [
    {
        id: 1, power: 10, basePrice: 10, elementId: 'pBuyableU1',
        effect: function(x = PRESTIGE_BUYABLE_UPGRADES.checkAmount(1)) { return Decimal.pow(2, x); }
    },
]);

//PRESTIGE_SINGLE_UPGRADES
const PRESTIGE_SINGLE_UPGRADES = new UniversalSinglesManager('prestige', 'singleUpgrades', [
    { id: 11, elementId: 'pSingleU1', basePrice: 1 },
    { id: 12, elementId: 'pSingleU2', basePrice: 1, effect: function(x = this.unl()) {
        if (x == 0 || checkChallenge_Specific(null, [8])) return 1;
        let eff = Math.pow(Math.log10(player.time.game.total.timer + 10), 0.02);
        if (player.shard.achievements[6]) eff *= SHARD_ACHIEVEMENTS[6].effect();
        return eff;
    }},
    { id: 13, elementId: 'pSingleU3', basePrice: 1, effect: function(x = this.unl()) { return x == 0 ? 1 : 1.5; } },
    { id: 14, elementId: 'pSingleU4', basePrice: 2 },
    { id: 21, elementId: 'pSingleU5', basePrice: 1 },
    { id: 22, elementId: 'pSingleU6', basePrice: 1 },
    { id: 23, elementId: 'pSingleU7', basePrice: 2, effect: function(x = this.unl()) {
        if (x == 0) 1;
        return 1.15;
    }},
    { id: 24, elementId: 'pSingleU8', basePrice: 4 },
    { id: 31, elementId: 'pSingleU9', basePrice: 1, effect: function(x = this.unl()) {
        if (x == 0 || checkChallenge_Specific(null, [8])) return 1;
        return !ACHS.has(27)
            ? Math.max(2 * (1 - (0.01 / 6.6666666667) * player.time.game.prestige.timer), 1)
            : Math.max(10 * (1 - (0.01 / 6.6666666667) * player.time.game.prestige.timer), 1);
    }},
    { id: 32, elementId: 'pSingleU10', basePrice: 1, effect: function(x = this.unl()) {
        if (x == 0 || checkChallenge_Specific(null, [8])) return 1;
        return Math.log10(player.time.game.prestige.timer + 10);
    }},
    { id: 33, elementId: 'pSingleU11', basePrice: 2 },
    { id: 34, elementId: 'pSingleU12', basePrice: 3, effect: function(x = this.unl()) {
        if (x == 0) return new Decimal(0);
        return toDecimal(LAST_10_AVERAGE.prestige.crystals_per_min()).div(100);
    }},
    { id: 41, elementId: 'pSingleU13', basePrice: 10 },
    { id: 42, elementId: 'pSingleU14', basePrice: 100 },
    { id: 43, elementId: 'pSingleU15', basePrice: 1000 },
    { id: 44, elementId: 'pSingleU16', basePrice: 10000 }
]);

function maxBuyAllPrestige() {
    PRESTIGE_BUYABLE_UPGRADES.buyMax(true)
}

let buyAllPrestige_interval = ''
/**
 * Включает и выключает автопокупку покупаемых улучшений Престижа И активирует её.
 * @param {Boolean} change - Если true то меняет состояние автопокупки, иначе просто активирует её при загрузке страницы.
 */
function enableMaxBuyAllPrestigeAutomation(change=true) {
    if (change) player.automation.small.prestige = !player.automation.small.prestige
    if (player.automation.small.prestige) {
        buyAllPrestige_interval = setInterval(() => PRESTIGE_BUYABLE_UPGRADES.buyMax(), 50)
    }
    else {
        clearInterval(buyAllPrestige_interval)
        buyAllPrestige_interval = null
    }
} 