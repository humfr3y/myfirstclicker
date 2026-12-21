//MINERALS
const MINERALS = new MineralManager([
    {
        id: 1, elementId: 'mineral1',
        cost1: x => 1 + Math.floor(x / 10) - ALGORITHM_TREE.effect(121),
        cost2: x => 1e15 * Math.pow(100, x) * (Math.pow(1000000, Math.floor(x / 10))),
        effect1: function(x) { return x == 0 || checkChallenge_Specific(null, [8]) ? 1 : 1 + this.applyMods(Math.log10(Math.log10(x + 1)+1)); },
        effect2: function(x) { return x == 0 || checkChallenge_Specific(null, [8]) ? 1 : 1 + this.applyMods(x / 3.5); },
        effect3: function(x) { return x == 0 || checkChallenge_Specific(null, [8]) ? 1 : 1 + this.applyMods(Math.log10(Math.log10(x + 1)+1)); }
    },
    {
        id: 2, elementId: 'mineral2',
        cost1: x => 1 + Math.floor(x / 10) - ALGORITHM_TREE.effect(121),
        cost2: x => 1e15 * Math.pow(100, x) * (Math.pow(1000000, Math.floor(x / 10))),
        effect1: function(x) { return x == 0 || checkChallenge_Specific(null, [8]) ? 1 : this.applyMods(1 + Math.pow(x * 8, 3)); },
        effect2: function(x) { return x == 0 || checkChallenge_Specific(null, [8]) ? 1 : this.applyMods(Math.pow(9, x / 1.525)); },
        effect3: function(x) { return x == 0 || checkChallenge_Specific(null, [8]) ? 0 : this.applyMods(Math.pow(x * 15, 2.215)); }
    },
    {
        id: 3, elementId: 'mineral3',
        cost1: x => 1 + Math.floor(x / 10) - ALGORITHM_TREE.effect(121),
        cost2: x => 1e15 * Math.pow(100, x) * (Math.pow(1000000, Math.floor(x / 10))),
        effect1: function(x) { return x == 0 || checkChallenge_Specific(null, [8]) ? 1 : this.applyMods(Math.pow(1.85, x / 1.25)); },
        effect2: function(x) { return x == 0 || checkChallenge_Specific(null, [8]) ? 1 : this.applyMods(Math.pow(3, x / 1.65)); },
        effect3: function(x) { return x == 0 || checkChallenge_Specific(null, [8]) ? 1 : this.applyMods(Math.pow(2, x / 3)); }
    },
    {
        id: 4, elementId: 'mineral4',
        cost1: x => 2 + Math.floor(x / 5) - ALGORITHM_TREE.effect(121),
        cost2: x => ACHS.has(68) ? 1e90 * Math.pow(100000, x) * (Math.pow(1000000, Math.floor(x / 10))) : 1e111 * Math.pow(100000, x) * (Math.pow(1000000, Math.floor(x / 10))),
        effect1: function(x) { return x == 0 || checkChallenge_Specific(null, [8]) ? 1 : this.applyMods(Math.pow(3, x / 1.7)); },
        effect2: function(x) { return x == 0 || checkChallenge_Specific(null, [8]) ? 1 : this.applyMods(Math.pow(1.045, x)); },
        effect3: function(x) { return x == 0 || checkChallenge_Specific(null, [8]) ? 1 : this.applyMods(x*33); }
    }
])

const RUNES = {
    cost(i = 0) {
        const totalCurrency = Number(player.rune.total_currency || 0) - Number(ALGORITHM_TREE.effect(31).rune || 0);
        const base = Math.max(1.000001, 10 - Number(SHOP_BUYABLE_UPGRADES[5].hyper_effect() || 0));
        const exponent = Math.max(0, i + totalCurrency);

        const logCost = 8 + exponent * Math.log10(base);
        return Decimal.pow(10, logCost);
    },
    max_cost() {
        let currency = toDecimal(player.prestige.currency);
        let totalCost = new Decimal(0);
        let bulk = 0;

        for (let i = 0; i < 9999; i++) {
            const currentPrice = toDecimal(this.cost(i));

            if (currency.gte(currentPrice)) {
                currency = currency.sub(currentPrice);
                totalCost = totalCost.add(currentPrice);
                bulk++;
            } else {
                break;
            }
        }

        if (bulk === 0) {
            totalCost = toDecimal(this.cost());
        }

        return { cost: totalCost, bulk };
    }
};

/**
 * Генерирует руны оптом.
 * @param {Number} number - Количество рун для генерации
 */
function generateRune(number) {
    for (let i = 0; i < number; i++) {
        let cost = RUNES.cost(); // Вынес переменную, чтобы не вызывать функцию дважды за цикл
        if (player.prestige.currency.gte(cost)) {
            player.prestige.currency = player.prestige.currency.sub(cost);
            player.rune.currency++;
            player.rune.total_currency++;
        } else break;
    }
}

/**
 * Создаёт минералы оптом в щависимости от значения mineralsBulkInput
 * @param {Number} x - Порядковый номер минерала
 */
function createMineral(x) {
    let bulk = MINERALS[x].bulk();

    if (bulk.iter > 0 && player.rune.currency >= bulk.bulk1 && player.shard.currency >= bulk.bulk2) {
        player.minerals[x] += bulk.iter;
        player.rune.currency -= bulk.bulk1;
        player.shard.currency -= bulk.bulk2;
    }
}

/**
 * Сбрасывает все минералы и форсит сброс Престижа
 */
function respecMinerals() { 
    MINERALS.respec(); // ООП магия: класс делает всё сам!
    layerReset(1)
}

const mineralsBulkInput = document.getElementById('mineralsBulkInput')
mineralsBulkInput.addEventListener("blur", () => {
    player.settings.minerals_bulkbuy = parseFloat(mineralsBulkInput.value);
});