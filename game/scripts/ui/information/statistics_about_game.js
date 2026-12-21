// LAST_10_AVERAGE
const LAST_10_AVERAGE = {
    prestige: {
    _getStat(valFunc, isDecimal = false) {
        let resets = player.prestige.table_resets;
        if (resets === 0) return isDecimal ? new Decimal(0) : 0;

        if (isDecimal) {
            let sum = new Decimal(0);
            for (let i = 0; i < resets; i++) {
                const row = player.prestige.prestigeTable[i];
                if (row && row.crystals !== '') {
                    sum = sum.add(valFunc(row));
                }
            }
            return sum.div(resets);
        }

        let sum = 0;
        for (let i = 0; i < resets; i++) sum += valFunc(player.prestige.prestigeTable[i]);
        return sum / resets;
    },
    prestiges() { return this._getStat(t => t.prestiges); },
    crystals() { return this._getStat(t => toDecimal(t.crystals), true); },
    game_time() { return this._getStat(t => t.time.game.timer); },
    real_time() { return this._getStat(t => t.time.real.timer); },
    prestiges_per_min() { return this._getStat(t => (t.prestiges * 60) / Math.max(t.time.real.timer, 0.1)); },
    crystals_per_min() { return this._getStat(t => toDecimal(t.crystals).mul(60).div(Math.max(t.time.real.timer, 0.1)), true); },
    },
    reflash: {
        _getStat(valFunc) {
            let sum = 0;
            let resets = player.reflash.table_resets; // Защита от деления на ноль
            if (resets === 0) return 0;
            for (let i = 0; i < resets; i++) sum += valFunc(player.reflash.resetTable[i]);
            return sum / resets;
        },
        resets() { return this._getStat(t => t.resets, 'reflash'); },
        currency() { return this._getStat(t => t.currency, 'reflash'); },
        game_time() { return this._getStat(t => t.time.game.timer, 'reflash'); },
        real_time() { return this._getStat(t => t.time.real.timer, 'reflash'); },
        resets_per_min() { return this._getStat(t => (t.resets * 60) / Math.max(t.time.real.timer, 0.1), 'reflash'); },
        currency_per_min() { return this._getStat(t => (t.currency * 60) / Math.max(t.time.real.timer, 0.1), 'reflash'); },
    }
}
