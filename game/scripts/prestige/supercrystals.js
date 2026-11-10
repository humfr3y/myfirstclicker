//SUPERCRYSTAL
const SUPERCRYSTAL_UPGRADES = new UniversalSinglesManager('supercrystal', 'upgrades', [
    { id: 11, elementId: 'sCSingleU1', basePrice: 1, effect: function(x = this.unl()) { return x ? 1.5 : 1; } },
    { id: 12, elementId: 'sCSingleU2', basePrice: 1, effect: function(x = this.unl()) { return x ? 3 : 1; } },
    { id: 13, elementId: 'sCSingleU3', basePrice: 1, effect: function(x = this.unl()) { return x ? 2 : 1; } },
    { id: 21, elementId: 'sCSingleU4', basePrice: 1, effect: function(x = this.unl()) { return x ? 2 : 1; } },
    { id: 22, elementId: 'sCSingleU5', basePrice: 1, effect: function(x = this.unl()) { return x ? 3 : 1; } },
    { id: 23, elementId: 'sCSingleU6', basePrice: 1, effect: function(x = this.unl()) { return x ? 1e15 : 1e12; } },
    { id: 31, elementId: 'sCSingleU7', basePrice: 1, effect: function(x = this.unl()) { return x ? 5 : 1; } },
    { id: 32, elementId: 'sCSingleU8', basePrice: 1, effect: function(x = this.unl()) { return 1; } },
    { id: 33, elementId: 'sCSingleU9', basePrice: 1, effect: function(x = player.supercrystal.total_currency) { return Math.pow(2, x); } }
])

const SUPERCRYSTAL_BAR = {
    interval: null,
    cachedBar: null,
    cachedText: null,

    // Стоимость следующего кристалла (Decimal)
    cost() {
        const bonusAlgo = ALGORITHM_TREE.effect(21) || 0;
        const total = Math.max(0, player.supercrystal.total_currency - bonusAlgo);
        
        const baseMult = new Decimal("1000").sub(SHOP_PERMANENT_UPGRADES[4].effect());
        let cost = new Decimal("1e15").mul(baseMult.pow(total));
        
        cost = cost.div(MINERALS[3].effect3());
        cost = cost.div(PRESTIGE_CHALLENGE[6].effect());
        return cost;
    },

    // Текущий прогресс от 0 до 100%
    percent() {
        const costVal = this.cost();
        if (costVal.lte(0)) return 100;
        
        const consumed = new Decimal(player.supercrystal.consumedShards || 0);
        const ratio = consumed.div(costVal).toNumber() * 100;
        return Math.min(100, Math.max(0, ratio));
    },

    // Шаг наполнения за тик
    tickFill() {
        const cost = this.cost();

        if (!cost.isFinite() || cost.toNumber() === Infinity) {
            this.stop(); // сразу глушим интервал, чтобы не крутился вхолостую
            return false;
        }
        const consumed = player.supercrystal.consumedShards || 0;
        const remaining = cost.toNumber() - consumed;
        if (remaining <= 0) return false;

        const bonusAlgo = ALGORITHM_TREE.checkAmount(21) ? 3 : 0;
        const total = Math.max(0, player.supercrystal.total_currency - bonusAlgo);

        let addAmount = 100 + consumed * Math.pow(1.337, total);
        addAmount = Math.min(addAmount, player.shard.currency, remaining);

        if (addAmount <= 0 || player.shard.currency < addAmount) return false;

        player.shard.currency -= addAmount;
        player.supercrystal.consumedShards += addAmount;

        if (player.supercrystal.consumedShards >= cost.toNumber()) {
            const refund = player.supercrystal.consumedShards - cost.toNumber();
            if (refund > 0) player.shard.currency += refund;

            player.supercrystal.consumedShards = 0;
            player.supercrystal.currency++;
            player.supercrystal.total_currency++;

            this.update();
            return true;
        }

        return false;
    },

    start() {
        if (this.interval) return;
        this.interval = setInterval(() => this.tickFill(), 50);
    },

    stop() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
    },

    update() {
        const pct = this.percent();

        if (!this.cachedBar) this.cachedBar = document.getElementById('superCrystalBar');
        if (this.cachedBar) {
            const insetTop = Math.max(0, 100 - pct / 1.05);
            this.cachedBar.style.clipPath = `inset(${insetTop}% 0 0 0)`;
        }

        if (!this.cachedText) this.cachedText = document.getElementById('superCrystalPour');
        if (this.cachedText) {
            this.cachedText.textContent = `${pct.toFixed(1)}%`;
        }
    },

    init() {
        bindHoldButton(
            'superCrystalBarBase',
            () => this.start(),
            () => this.stop()
        );
    }
};

//Сброс улучшений Суперкристаллов
function respecSuperCrystalSingles() {
    player.supercrystal.currency += SUPERCRYSTAL_UPGRADES.totalAmount().length;
    SUPERCRYSTAL_UPGRADES.checkAmount = [];
    layerReset(1)    
}
