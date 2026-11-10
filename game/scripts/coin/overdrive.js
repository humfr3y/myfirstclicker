const OVERDRIVE = {
    types: {
        type1: { cur: 'coin', div: 1, mul: 1, unl: () => true },
        type2: { cur: 'prestige', div: 1e8, mul: 1, unl: () => SHOP_SPECIAL_UPGRADES.checkAmount(1) },
        type3: { cur: 'supercoin', div: 1, mul: 10, unl: () => SHOP_SPECIAL_UPGRADES.checkAmount(8) }
    },
    max_percent(t) {
        return (t === 'type1' && SHOP_SPECIAL_UPGRADES.checkAmount(7)) ? 500 : 100;
    },
    percent(t) {
        const consumed = new Decimal(player.overdrive.consumed[t] || 0);
        const { div, mul } = this.types[t];
        const raw = consumed.div(div).add(1).log10() * mul;
        const max = this.max_percent(t);

        if (max === 500 && raw > 100) return 100 + (raw - 100) / 2;
        return Math.min(raw, max);
    },
    cost(t) {
        const p = this.percent(t);
        if (t === 'type1') {
            const scale = this.max_percent('type1') === 500 && p > 100 ? p - 100 : 0;
            return 1000 + Math.pow(10, p + scale) / 10;
        }
        if (t === 'type2') return Math.pow(10, p + 8);
        return 100 + Math.pow(10, p / 10) * 10;
    },
    effect(t) {
        const p = this.percent(t);
        if (p === 0) return 1;

        let eff = 1;
        if (t === 'type1') eff = 1 + Math.pow(2, p / 2.75) / 2;
        else if (t === 'type2') eff = Math.pow(1.75, p / 2);
        else eff = 1 + Math.pow(Math.pow(1.0425, p), 2) / 50;

        return eff * SHOP_BUYABLE_UPGRADES[7].effect();
    },
    toggle(t) {
        const activeBar = document.getElementById(`overdrive${t.toUpperCase()}ProgressBarActive`);
        player.overdrive.active = player.overdrive.active || {};
        player.overdrive.active[t] = !player.overdrive.active[t];

        if (activeBar) {
            activeBar.classList.toggle('overdrive-blinking', !!player.overdrive.active[t]);
        }
    },
    tick() {
        if (!player.overdrive.active) return;

        Object.keys(this.types).forEach(t => {
            if (!player.overdrive.active[t]) return;

            const curKey = this.types[t].cur;
            const cost = this.cost(t);
            const curVal = player[curKey].currency;
            const canAfford = typeof curVal.gte === 'function' ? curVal.gte(cost) : curVal >= cost;

            if (canAfford && this.percent(t) < this.max_percent(t) && cost < 1e305) {
                // Тратим 1% от текущего баланса
                if (typeof curVal.div === 'function') {
                    const sub = curVal.div(100);
                    player.overdrive.consumed[t] = new Decimal(player.overdrive.consumed[t] || 0).add(sub);
                    player[curKey].currency = player[curKey].currency.sub(sub);
                } else {
                    const sub = curVal / 100;
                    player.overdrive.consumed[t] = (player.overdrive.consumed[t] || 0) + sub;
                    player[curKey].currency -= sub;
                }
            }
        });
    },
    update() {
        const baseEl = document.querySelector('.overdriveType');
        const totalWidth = baseEl ? baseEl.getBoundingClientRect().width : 800;

        for (let i = 1; i <= 3; i++) {
            const t = `type${i}`;
            const width = `${(this.percent(t) / this.max_percent(t)) * totalWidth}px`;

            const barActive = document.getElementById(`overdriveType${i}ProgressBarActive`);
            const bar = document.getElementById(`overdriveType${i}ProgressBar`);

            if (barActive) barActive.style.width = width;
            if (bar) bar.style.width = width;
        }
    },

    // 8. Единая инициализация событий
    init() {
        for (let i = 1; i <= 3; i++) {
            const t = `type${i}`;
            const btn = document.getElementById(`overdriveType${i}ProgressBarBase`);
            if (btn) btn.onclick = () => this.toggle(t);
        }
    }
}
