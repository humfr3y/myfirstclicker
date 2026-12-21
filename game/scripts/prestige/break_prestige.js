//BREAKPRESTIGE_BUYABLE_UPGRADES
const BREAKPRESTIGE_BUYABLE_UPGRADES = new UniversalBuyablesManager('prestige', [
    {
        id: 1, power: 3.9, basePrice: 1e13, elementId: 'breakPBuyableU1',
        effect: function(x = BREAKPRESTIGE_BUYABLE_UPGRADES.checkAmount(1)) { 
            return Decimal.pow(new Decimal(x).mul(0.1).mul(BREAKPRESTIGE_BUYABLE_UPGRADES[2].effect()), ALGORITHM_TREE.effect(83)); 
        },
    },
    {
        id: 2, power: 7.85, basePrice: 1e15, elementId: 'breakPBuyableU2',
        effect: function(x = BREAKPRESTIGE_BUYABLE_UPGRADES.checkAmount(2)) { 
            return Decimal.pow(1 + x / 5, ALGORITHM_TREE.effect(83)); 
        },
    },
    {
        id: 3, power: 10000, basePrice: 5e17, elementId: 'breakPBuyableU3',
        effect: function(x = BREAKPRESTIGE_BUYABLE_UPGRADES.checkAmount(3)) { 
            return Decimal.pow(3, new Decimal(x).mul(ALGORITHM_TREE.effect(83))); 
        },
    },
    {
        id: 4, power: 16, basePrice: 1e20, elementId: 'breakPBuyableU4',
        effect: function(x = BREAKPRESTIGE_BUYABLE_UPGRADES.checkAmount(4)) { 
            return Decimal.pow(1.5, new Decimal(x).mul(ALGORITHM_TREE.effect(83))); 
        },
    },
    {
        id: 5, power: 10000, basePrice: 5e22, elementId: 'breakPBuyableU5',
        effect: function(x = BREAKPRESTIGE_BUYABLE_UPGRADES.checkAmount(5)) { 
            return Math.pow(1 + x / 10000, ALGORITHM_TREE.effect(83)) - 1; 
        },
    }
], 'break.buyables');

//BREAKPRESTIGE_SINGLE_UPGRADES
const BREAKPRESTIGE_SINGLE_UPGRADES = new UniversalSinglesManager('prestige', 'break.singles', [
    { 
        id: 11, elementId: 'breakPSingleU1', basePrice: 1e25, 
        effect: function(x = this.unl()) { 
            return x == 0 ? new Decimal(1) : new Decimal(1).add(Decimal.pow(new Decimal(player.prestige.this_reflash_currency).add(1).log10(), 1.5)); 
        } 
    },
    { 
        id: 12, elementId: 'breakPSingleU2', basePrice: 1e30, 
        effect: function(x = this.unl()) { 
            return x == 0 ? 1 : 1 + Math.log10(Math.log10(10 + player.clicks.critical / 2)); 
        } 
    },
    { id: 13, elementId: 'breakPSingleU3', basePrice: 1e35, effect: function(x = this.unl()) { return x == 0 ? 1 : 6; } },
    { 
        id: 14, elementId: 'breakPSingleU4', basePrice: 1e40, 
        effect: function(x = this.unl()) {
            if (x == 0) return 0;
            let timer = 0; 
            for (let i = 1; i <= 12; i++) timer += player.challenge.time[i].timer;
            return Math.pow(3600 / timer, 0.7);
        }
    },
    { id: 15, elementId: 'breakPSingleU5', basePrice: 1e45, effect: function(x = this.unl()) { return x == 0 ? 0 : FREE_UTILS.upower(); } },
    { 
        id: 21, elementId: 'breakPSingleU6', basePrice: 1e50, 
        effect: function(x = this.unl()) { 
            return x == 0 ? new Decimal(1) : Decimal.pow(1.25, player.supercrystal.total_currency); 
        } 
    },
    { id: 22, elementId: 'breakPSingleU7', basePrice: 1e60, effect: function(x = this.unl()) { return x == 0 ? 1 : 100; } },
    { 
        id: 23, elementId: 'breakPSingleU8', basePrice: 1e70, 
        effect: function(x = this.unl()) { 
            return x == 0 ? 1 : 1 + Math.log10(player.time.game.prestige.timer + 1) / 25; 
        } 
    },
    { id: 24, elementId: 'breakPSingleU9', basePrice: 1e100, effect: function(x = this.unl()) { return x == 0 ? 0 : 10; } },
    { id: 25, elementId: 'breakPSingleU10', basePrice: 1e15, effect: function(x = this.unl()) { return 1; } }
]);

function maxBuyAllBreakPrestige() {
    if (!BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(25)) return 0
    BREAKPRESTIGE_BUYABLE_UPGRADES.buyMax(true)
}