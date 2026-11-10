//FORTUNE_BOOSTS
const FORTUNE_BOOSTS = new FortuneBoostsManager([
    { id: 1, generatorType: 'digits', 
        min: () => Math.pow(Math.pow(10, FORTUNE_BUYABLE_UPGRADES[1].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)), 
        max: () => Math.pow(Math.pow(1500, FORTUNE_BUYABLE_UPGRADES[2].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)) * FORTUNE_BOOSTS.maxMultipliers() },
    { id: 2, generatorType: 'digits', 
        min: () => Math.pow(Math.pow(1.5, FORTUNE_BUYABLE_UPGRADES[1].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)), 
        max: () => Math.pow(Math.pow(5, FORTUNE_BUYABLE_UPGRADES[2].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)) * FORTUNE_BOOSTS.maxMultipliers() },
    { id: 3, generatorType: 'digits', 
        min: () => Math.pow(Math.pow(2, FORTUNE_BUYABLE_UPGRADES[1].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)), 
        max: () => Math.pow(Math.pow(8, FORTUNE_BUYABLE_UPGRADES[2].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)) * FORTUNE_BOOSTS.maxMultipliers() },
    { id: 4, generatorType: 'float2', 
        min: () => Math.pow(Math.pow(1.01, FORTUNE_BUYABLE_UPGRADES[1].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)), 
        max: () => Math.pow(Math.pow(1.045, FORTUNE_BUYABLE_UPGRADES[2].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)) * FORTUNE_BOOSTS.maxMultipliers() },
    { id: 5, generatorType: 'float2', 
        min: () => Math.pow(Math.pow(1.01, FORTUNE_BUYABLE_UPGRADES[1].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)), 
        max: () => Math.pow(Math.pow(1.065, FORTUNE_BUYABLE_UPGRADES[2].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)) * FORTUNE_BOOSTS.maxMultipliers() },
    { id: 6, generatorType: 'digits', 
        min: () => Math.pow(Math.pow(1.5, FORTUNE_BUYABLE_UPGRADES[1].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)), 
        max: () => Math.pow(Math.pow(4, FORTUNE_BUYABLE_UPGRADES[2].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)) * FORTUNE_BOOSTS.maxMultipliers() },
    { id: 7, generatorType: 'float3', 
        min: () => Math.pow(Math.pow(1.015, FORTUNE_BUYABLE_UPGRADES[1].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)), 
        max: () => Math.pow(Math.pow(1.095, FORTUNE_BUYABLE_UPGRADES[2].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)) * FORTUNE_BOOSTS.maxMultipliers() },
    { id: 8, generatorType: 'float2', 
        min: () => Math.pow(Math.pow(2.5, FORTUNE_BUYABLE_UPGRADES[1].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)), 
        max: () => Math.pow(Math.pow(4.5, FORTUNE_BUYABLE_UPGRADES[2].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)) * FORTUNE_BOOSTS.achBoost(54) * FORTUNE_BOOSTS.achBoost(69) },
    { id: 9, generatorType: 'float3', 
        min: () => Math.pow(Math.pow(1.055, FORTUNE_BUYABLE_UPGRADES[1].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)), 
        max: () => Math.pow(Math.pow(1.115, FORTUNE_BUYABLE_UPGRADES[2].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)) * FORTUNE_BOOSTS.maxMultipliers() },
    { id: 10, generatorType: 'int', 
        min: () => 2, max: () => 2 },
    { id: 11, generatorType: 'float3', 
        min: () => Math.pow(Math.pow(1.005, FORTUNE_BUYABLE_UPGRADES[1].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)), 
        max: () => Math.pow(Math.pow(1.0125, FORTUNE_BUYABLE_UPGRADES[2].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)) * FORTUNE_BOOSTS.maxMultipliers() },
    { id: 12, generatorType: 'float3', 
        min: () => Math.pow(Math.pow(1.01, FORTUNE_BUYABLE_UPGRADES[1].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)), 
        max: () => Math.pow(Math.pow(1.03, FORTUNE_BUYABLE_UPGRADES[2].effect() * SHOP_BUYABLE_UPGRADES[13].effect()), ALGORITHM_TREE.effect(14)) * FORTUNE_BOOSTS.achBoost(54) * FORTUNE_BOOSTS.achBoost(69) }
])
//FORTUNE_BUYABLE_UPGRADES
const FORTUNE_BUYABLE_UPGRADES = new FortuneBuyablesManager('supercrystal', [
    { 
        id: 1, basePrice: 1, elementId: 'fortuneBuyableU1', 
        cost: function(x = FORTUNE_BUYABLE_UPGRADES.checkAmount(1)) { return this.basePrice + x - FORTUNE_SINGLE_UPGRADES.checkAmount(13); }, 
        effect: function(x = FORTUNE_BUYABLE_UPGRADES.checkAmount(1)) { return x == 0 ? 1 : 1 + x * 0.5; } 
    },
    { 
        id: 2, basePrice: 1, elementId: 'fortuneBuyableU2', 
        cost: function(x = FORTUNE_BUYABLE_UPGRADES.checkAmount(2)) { return this.basePrice + x - FORTUNE_SINGLE_UPGRADES.checkAmount(13); }, 
        effect: function(x = FORTUNE_BUYABLE_UPGRADES.checkAmount(2)) { return x == 0 ? 1 : 1 + x * 0.15; } 
    },
    { 
        id: 3, basePrice: 2, elementId: 'fortuneBuyableU3', 
        cost: function(x = FORTUNE_BUYABLE_UPGRADES.checkAmount(3)) { return this.basePrice + x - FORTUNE_SINGLE_UPGRADES.checkAmount(13); }, 
        effect: function(x = FORTUNE_BUYABLE_UPGRADES.checkAmount(3)) { return x == 0 ? 1 : Math.pow(2, x); } 
    }
], 'fortune.upgrades.buyables')

//FORTUNE_SINGLE_UPGRADES
const FORTUNE_SINGLE_UPGRADES = new FortuneSinglesManager('supercrystal', 'fortune.upgrades.singles', [
    { id: 11, elementId: 'fortuneSingleU1', req: () => 27 },
    { id: 12, elementId: 'fortuneSingleU2', req: () => 30 },
    { id: 13, elementId: 'fortuneSingleU3', req: () => 32 },
    { id: 21, elementId: 'fortuneSingleU4', req: () => 34 },
    { id: 22, elementId: 'fortuneSingleU5', req: () => 36 },
    { id: 23, elementId: 'fortuneSingleU6', req: () => 38 },
    { id: 31, elementId: 'fortuneSingleU7', req: () => 40 },
    { id: 32, elementId: 'fortuneSingleU8', req: () => 45 },
    { id: 33, elementId: 'fortuneSingleU9', req: () => 50 }
])

const FORTUNE_CONVERT_COST = {
    coin: (x = player.fortune.converted.coins) => 1e100 * Math.pow(1e20, x), 
    crystal: (x = player.fortune.converted.crystals) => 1e50 * Math.pow(1e10, x), 
}

function convertToFortuneTokens(type) {
    if (type === 'coin' && player.coin.currency >= this.cost.coin()) {
        player.coin.currency -= FORTUNE_CONVERT_COST.coin();
        player.fortune.converted.coins++;
    } 
    else if (x === 'crystal' && player.prestige.currency >= this.cost.crystal()) {
        player.prestige.currency -= FORTUNE_CONVERT_COST.crystal();
        player.fortune.converted.crystals++;
    } else {
        return 0;
    }
    player.fortune.tokens++;
    player.fortune.total_tokens++;
}

function fortuneBoost12Multiplier() {
    let mult = FORTUNE_BOOSTS[12].effect();
            
    for (let i = 1; i <= 9; i++) {
        if (player.fortune.activatedBoosts[i].activated) {
            // Отделяем бонус от базы (вычитаем 1), умножаем его на mult и возвращаем базу обратно
            player.fortune.activatedBoosts[i].effect = (player.fortune.activatedBoosts[i].effect - 1) * mult + 1;
        }
    }
    // 11-й буст тоже умножается по правильной формуле
    if (player.fortune.activatedBoosts[11].activated) {
        player.fortune.activatedBoosts[11].effect = (player.fortune.activatedBoosts[11].effect - 1) * mult + 1;
    }
}