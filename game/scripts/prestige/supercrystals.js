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

    cost() {
        const bonusAlgo = (typeof ALGORITHM_TREE !== 'undefined' && ALGORITHM_TREE.effect) ? (ALGORITHM_TREE.effect(21) || 0) : 0;
        const total = Math.max(0, player.supercrystal.total_currency - bonusAlgo);
        
        const baseMult = 1000 - SHOP_PERMANENT_UPGRADES[4].effect()
        let cost = 1e15 * Math.pow(baseMult, total)
        
        cost /= MINERALS[3].effect3()
        cost /= PRESTIGE_CHALLENGE[6].effect()
        return cost;
    },

    percent() {
        const costVal = Math.log10(this.cost()+1);
        
        const consumed = Math.log10(player.supercrystal.consumedShards+1)
        if (consumed <= 0) return 0;

        const ratio = consumed / costVal * 100;

        if (!Number.isFinite(ratio) || ratio <= 0) return 0;
        return Math.min(100, Math.max(0, ratio));
    },

    tickFill() {
        const cost = this.cost();

        if (!cost || cost >= 1e308) {
            this.stop();
            return false;
        }

        const consumed = player.supercrystal.consumedShards
        const remaining = cost - consumed

        const currentShard = player.shard.currency

        const oomGrowthRate = Math.log(cost) / 20; 
        let addAmount = 10 + (consumed * oomGrowthRate);

        addAmount = Math.min(addAmount, currentShard, remaining);

        player.shard.currency = Math.max(0, currentShard - addAmount);

        const newConsumed = consumed + addAmount
        player.supercrystal.consumedShards = newConsumed;

        if (newConsumed >= cost) {
            const refund = newConsumed - cost
            if (refund > 0) {
                player.shard.currency += refund
            }

            player.supercrystal.consumedShards = 0;
            player.supercrystal.currency++;
            player.supercrystal.total_currency++;

            this.update();
            return true;
        }

        this.update();
        return true;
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
            const insetTop = Math.max(0, 100 - pct);
            this.cachedBar.style.clipPath = `inset(${insetTop}% 0 0 0)`;
        }

        if (this.cachedText) {
            if (pct <= 0) {
                this.cachedText.textContent = "0.0%";
            } else if (pct < 0.01) {
                this.cachedText.textContent = "< 0.01%";
            } else {
                this.cachedText.textContent = `${pct.toFixed(2)}%`;
            }
        }

        const pouredValEl = document.getElementById('sc_poured_val');
        const reqValEl = document.getElementById('sc_req_val');
        if (pouredValEl && reqValEl) {
            pouredValEl.textContent = formatNumber(player.supercrystal.consumedShards);
            reqValEl.textContent = formatNumber(this.cost());
        }
    },

    init() {
        const base = document.getElementById('superCrystalBarBase');
        if (base) {
            base.addEventListener('mousedown', () => this.start());
            base.addEventListener('mouseup', () => this.stop());
            base.addEventListener('mouseleave', () => this.stop());
            base.addEventListener('touchstart', (e) => { e.preventDefault(); this.start(); });
            base.addEventListener('touchend', () => this.stop());
        }
    }
};

function respecSuperCrystalSingles() {
    player.supercrystal.currency += SUPERCRYSTAL_UPGRADES.totalAmount();
    player.supercrystal.upgrades = [];
    layerReset(1)    
}
