const OVERDRIVE = {
    types: {
        type1: { cur: 'coin', div: 1, mul: 1, unl: () => true },
        type2: { cur: 'prestige', div: 1e8, mul: 1, unl: () => SHOP_SPECIAL_UPGRADES.checkAmount(1) },
        type3: { cur: 'supercoin', div: 1, mul: 10, unl: () => SHOP_SPECIAL_UPGRADES.checkAmount(8) }
    },
    max_percent(t) {
        return (t === 'type1' && SHOP_SPECIAL_UPGRADES.checkAmount(7)) ? 500 + SHOP_BUYABLE_UPGRADES[7].hyper_effect() : 100 + SHOP_BUYABLE_UPGRADES[7].hyper_effect();
    },
    percent(t) {
        const consumed = new Decimal(player.overdrive.consumed[t] || 0);
        const { div, mul } = this.types[t];
        const raw = consumed.div(div).add(1).log10() * mul;
        const max = this.max_percent(t);

        if (raw > 100) return 100 + (raw - 100) / 2;
        return Math.min(raw, max);
    },
    cost(t) {
        const p = this.percent(t);
        const scale = p > 100 ? p - 100 : 0;
        if (t === 'type1') {
            return new Decimal(1000).add(new Decimal(10).pow(p + scale)).div(10);
        }
        if (t === 'type2') return new Decimal(0).add(Decimal.pow(10, p + scale + 8))
        return 100 + Math.pow(10, (p + scale) / 10) * 10;
    },
    effect(t) {
        const p = this.percent(t);
        if (p === 0) return 1;

        let eff = 1;
        if (t === 'type1') eff = 1 + Math.pow(Math.pow(2, p / 2.75) / 2, SHOP_BUYABLE_UPGRADES[7].effect())
        else if (t === 'type2') eff = Math.pow(Math.pow(1.75, p / 2), SHOP_BUYABLE_UPGRADES[7].effect())
        else eff = (1 + Math.pow(Math.pow(1.04, p), 1.75) / 50) * SHOP_BUYABLE_UPGRADES[7].effect();

        return eff;
    },
    toggle(t) {
        player.overdrive.active = player.overdrive.active || {};
        player.overdrive.active[t] = !player.overdrive.active[t];

        const num = t.replace('type', '');
        const activeBar = document.getElementById(`overdriveType${num}ProgressBarActive`);

        if (activeBar) {
            activeBar.classList.toggle('overdrive-blinking', Boolean(player.overdrive.active[t]));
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

            if (canAfford && this.percent(t) < this.max_percent(t)) {
                // Тратим 1% от текущего баланса
                if (typeof curVal.div === 'function') {
                    const sub = curVal.div(100);
                    player.overdrive.consumed[t] = new Decimal(player.overdrive.consumed[t] || 0).add(sub);
                    player[curKey].currency = player[curKey].currency.sub(sub);
                } else {
                    const sub = Number(curVal) / 100;
                    player.overdrive.consumed[t] = Number(player.overdrive.consumed[t] || 0) + sub;
                    player[curKey].currency = Number(player[curKey].currency) - sub;
                }
            }
        });
    },
    update() {
        const baseEl = document.querySelector('.overdriveContainer');
        const totalWidth = baseEl ? baseEl.getBoundingClientRect().width : 800;

        for (let i = 1; i <= 3; i++) {
            const t = `type${i}`;
            const width = `${(this.percent(t) / this.max_percent(t)) * totalWidth}px`;

            const bar = document.getElementById(`overdriveType${i}ProgressBar`);
            const barActive = document.getElementById(`overdriveType${i}ProgressBarActive`);

            if (bar) bar.style.width = width;
            if (barActive) barActive.style.width = width; 
        }
    },

    // 8. Единая инициализация событий
    init() {
        player.overdrive.active = player.overdrive.active || {};
        for (let i = 1; i <= 3; i++) {
            const t = `type${i}`;
            const btn = document.getElementById(`overdriveType${i}`);
            const barActive = document.getElementById(`overdriveType${i}ProgressBarActive`);
            if (btn) btn.onclick = () => this.toggle(t);
            if (barActive && player.overdrive.active[t]) {
                barActive.classList.add('overdrive-blinking');
            }
        }
    }
}
