const PRESTIGE_CHALLENGE = {
    checkCompletion(x) {
        return !checkChallenge_Specific(null, [8]) && comPch(x);
    },
    ach59Boost() {
        return ACHS.has(59) ? 1.1 : 1; // Проще, чем Math.pow(1.1, Number(...))
    },
    getEffect(id, formula) {
        if (!this.checkCompletion(id)) return 1;
        return formula(this.ach59Boost());
    },

    1: { effect: () => PRESTIGE_CHALLENGE.getEffect(1, b => 1e6 * b) },
    2: { effect: () => PRESTIGE_CHALLENGE.getEffect(2, b => 1 + b * (Math.log10(player.umultipliers + 1) / 10)) },
    3: { effect: () => PRESTIGE_CHALLENGE.getEffect(3, b => b * Math.pow(4, player.prestige.challenge.completed.length)) },
    4: { effect: () => PRESTIGE_CHALLENGE.getEffect(4, b => b * 13 * player.supercrystal.total_currency) },
    5: { effect: () => PRESTIGE_CHALLENGE.getEffect(5, b => 1 + b * (Math.pow(player.balance.scales_of_balance + 1, 0.005) - 1)) },
    6: { effect: () => PRESTIGE_CHALLENGE.getEffect(6, b => 1e12 * b) },
    7: { effect: () => PRESTIGE_CHALLENGE.getEffect(7, b => Math.pow(player.challenge.time[12].times_completed+1, 2.5) * b) },

    goals: {
        1: 1e26, 2: 1e24, 3: 1e89, 4: 1e89, 5: 1e76, 6: 1e95, 7: 5e21, 8: 1e15,
    }
};