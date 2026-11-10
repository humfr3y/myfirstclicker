//REFLASH_BUYABLE_UPGRADES
const REFLASH_BUYABLE_UPGRADES = new UniversalBuyablesManager('reflash', [
    {
        id: 1, power: 6, basePrice: 4, elementId: 'rBuyableU1',
        effect: function(x = REFLASH_BUYABLE_UPGRADES.checkAmount(1)) { return Math.pow(2, x); }
    },
])

//REFLASH_SINGLES_UPGRADES
const REFLASH_SINGLES_UPGRADES = new UniversalSinglesManager('reflash', 'singleUpgrades', [
    { id: 11, elementId: 'rSingleU1', basePrice: 2, effect: function(x = this.unl()) {
        if (x == 0) return 1;
        let eff = Math.pow(1 + player.reflash.resets, 7);
        return eff;
    }},
    { id: 12, elementId: 'rSingleU2', basePrice: 16, effect: function(x = this.unl()) {
        if (x == 0) return 1;
        let eff = 1 + Math.pow(player.time.game.reflash.timer, 0.5);
        return eff;
    }},
    { id: 13, elementId: 'rSingleU3', basePrice: 128 },
    { id: 21, elementId: 'rSingleU4', basePrice: 9999 },
    { id: 22, elementId: 'rSingleU5', basePrice: 9999 },
    { id: 23, elementId: 'rSingleU6', basePrice: 9999 },
])
