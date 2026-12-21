const AUTOMATION = {
    single: new AutomationTask('single', function() {
        for (let i = 1; i <= 2; i++) {
            for (let j = 1; j <= 5; j++) {
                let id = i * 10 + j;
                let isBoughtBefore = COIN_SINGLE_UPGRADES.checkAmount(id);
                COIN_SINGLE_UPGRADES.buy(id);
                
                // Если мы только что что-то купили, уходим на перезарядку
                if (COIN_SINGLE_UPGRADES.checkAmount(id) !== isBoughtBefore) { 
                    this.misc.charged = false;
                    this.time = this.misc.activateTime();
                    return true; 
                }
            }
        }
        return false;
    }),

    buyable: new AutomationTask('buyable', function() {
        if (this.misc.time() > 50) COIN_BUYABLE_UPGRADES.buy_auto();
        else COIN_BUYABLE_UPGRADES.buyMax_auto(true);
    }),

    umultiplier: new AutomationTask('umultiplier', function() {
        if (this.misc.time() > 50 && !checkChallenge_Specific(null, [3])) UTILS_RESETS.umultiplier.doReset();
        else if (player.time.umultiplier >= player.automation.conditions.umultiplier && !checkChallenge_Specific(null, [3])) UTILS_RESETS.umultiplier.doReset();
    }),

    upower: new AutomationTask('upower', function() {
        if (this.misc.time() > 50 && !checkChallenge_Specific(null, [3]) && player.umultipliers >= 4) UTILS_RESETS.upower.doReset();
        else if (player.time.upower >= player.automation.conditions.upower.time && player.umultipliers >= player.automation.conditions.upower.x_of_umulti && !checkChallenge_Specific(null, [3])) UTILS_RESETS.upower.doReset();
    }),

    prestige: new AutomationTask('prestige', function() {
        if (this.misc.time() > 50 || !MILESTONES.has(14)) {
            PRESTIGE.doReset();
            return;
        }
        
        let mode = player.settings.whichPrestigeMode;
        let cond = player.automation.conditions.prestige;
        
        if (mode == 'time' && player.time.real.prestige.timer >= cond.time) PRESTIGE.doReset();
        else if (mode == 'coins' && player.coin.currency.gte(cond.coins)) PRESTIGE.doReset();
        else if (mode == 'prestige' && GAIN_PRESTIGE_RESETS.effect() >= cond.prestige) PRESTIGE.doReset();
        else if (mode == 'crystals' && Number(GAIN_PRESTIGE_CRYSTALS.effect()) >= cond.crystals) PRESTIGE.doReset();
    }),

    uadder: new AutomationTask('uadder', function() {
        if (this.misc.time() > 50 && !checkChallenge_Specific(null, [3]) && player.upowers >= 6) UTILS_RESETS.uadder.doReset();
        else if (player.time.uadder >= player.automation.conditions.uadder.time && player.upowers >= player.automation.conditions.uadder.x_of_upower && player.upowers >= 6 && !checkChallenge_Specific(null, [3])) UTILS_RESETS.uadder.doReset();
    }),

    ureducer: new AutomationTask('ureducer', function() {
        if (this.misc.time() > 50 && !checkChallenge_Specific(null, [3]) && player.uadders >= 4) UTILS_RESETS.ureducer.doReset();
        else if (player.time.ureducer >= player.automation.conditions.ureducer.time && player.uadders >= player.automation.conditions.ureducer.x_of_uadder && player.uadders >= 4 && !checkChallenge_Specific(null, [3])) UTILS_RESETS.ureducer.doReset();
    }),
}

const AUTOMATION_UPGRADES = {
    single: {
        divider: 1.6666667,
        cost: (x = player.automation.upgrades.single) => Math.pow(2, x), 
        time(x = player.automation.upgrades.single) { 
            let interval = Math.max(2000 / Math.pow(this.divider, x), 50)
            return interval
        }, 
        charged: false, 
        interval: '', 
        activateTime() { return Date.now() + this.time(); } 
    },
    buyable: { 
        divider: 1.6666667, 
        cost: (x = player.automation.upgrades.buyable) => Math.pow(2, x), 
        time(x = player.automation.upgrades.buyable) { 
            let interval = Math.max(1000 / Math.pow(this.divider, x), 50)
            return interval
        }, 
        bulk(x = player.automation.upgrades.buyable) { 
            return this.time() <= 50 ? Math.min(Math.pow(2, x - 6), 512) : 1; 
        }, 
        charged: false, 
        interval: '', 
        activateTime() { return Date.now() + this.time(); } 
    },
    umultiplier: { 
        divider: 1.6666667, 
        cost: (x = player.automation.upgrades.umultiplier) => Math.pow(2, x), 
        time(x = player.automation.upgrades.umultiplier) { 
            let interval = Math.max(15000 / Math.pow(this.divider, x), 50)
            return interval
        }, 
        charged: false, 
        interval: '', 
        activateTime() { 
            return Date.now() + this.time(); 
        } 
    },
    upower: { 
        divider: 1.6666667, 
        cost: (x = player.automation.upgrades.upower) => Math.pow(2, x), 
        time(x = player.automation.upgrades.upower) { 
            let interval = Math.max(30000 / Math.pow(this.divider, x), 50)
            return interval
        }, 
        charged: false, 
        interval: '', 
        activateTime() { 
            return Date.now() + this.time(); 
        } 
    },
    prestige: { 
        divider: 1.6666667, 
        cost: (x = player.automation.upgrades.prestige) => Math.pow(2, x), 
        time(x = player.automation.upgrades.prestige) { 
            let interval = Math.max(60000 / Math.pow(this.divider, x), 50)
            return interval
        }, 
        charged: false, 
        interval: '', 
        activateTime() { 
            return Date.now() + this.time(); 
        } 
    },
    uadder: { 
        divider: 1.5, 
        cost: (x = player.automation.upgrades.uadder) => 1e15 * Math.pow(100, x), 
        time(x = player.automation.upgrades.uadder) { 
            let interval = Math.max(30000 / Math.pow(this.divider, x), 50)
            return interval
        }, 
        charged: false, 
        interval: '', 
        activateTime() { 
            return Date.now() + this.time(); 
        } 
    },
    ureducer: { 
        divider: 2, 
        cost: (x = player.automation.upgrades.ureducer) => 1e50 * Math.pow(1000, x), 
        time(x = player.automation.upgrades.ureducer) { 
            let interval = Math.max(60000 / Math.pow(this.divider, x), 50)
            return interval
        }, 
        charged: false, 
        interval: '', 
        activateTime() { 
            return Date.now() + this.time(); 
        } 
    },
}

/**
 * Снижает интервал автоматизации путём увеличения количества "улучшений автоматизации"
 * @param {String} type - Тип автоматизации (umultiplier, ...)
 */
function decreaseInterval(type) {
    if (player.prestige.currency.gte(AUTOMATION_UPGRADES[type].cost()) && AUTOMATION_UPGRADES[type].time() !== 50) {
        player.prestige.currency = player.prestige.currency.sub(AUTOMATION_UPGRADES[type].cost());
        player.automation.upgrades[type]++;
        AUTOMATION[type].restart(); // Класс сам всё очистит и запустит заново!
    }
}

/**
 * Увеличивает оптовую покупку покупаемых улучшений (пока что только монет)
 * @param {String} type - Тип автоматизации (umultiplier, ...)
 */
function increaseBulkBuy(type) {
    if (player.prestige.currency.gte(AUTOMATION_UPGRADES[type].cost()) && AUTOMATION_UPGRADES[type].bulk() <= 512) {
        player.prestige.currency = player.prestige.currency.sub(AUTOMATION_UPGRADES[type].cost())
        player.automation.upgrades[type]++;
    }
}

/**
 * Перезапускает автоматизацию если к примеру игрок выполнил сброс Престижа.
 * @param {String} type - Тип автоматизации (umultiplier, prestige и т.д.)
 */
function resetAutomationTimer(type) {
    if (AUTOMATION_UPGRADES[type].charged) {
        AUTOMATION_UPGRADES[type].charged = false;
        AUTOMATION[type].time = AUTOMATION_UPGRADES[type].activateTime();
    }
    player.time[type] = 0;
}

/**
 * Меняет режим автопрестижа и автоматически меняет значение инпута.
 */
function changePrestigeMode() {
    const modes = ['crystals', 'coins', 'time', 'prestige'];
    const textReqs = [text.automation.coin_req, text.automation.time_req, text.automation.prestige_req, text.automation.crystal_req];
    
    let currentIndex = modes.indexOf(player.settings.whichPrestigeMode);
    let nextIndex = (currentIndex + 1) % modes.length;
    
    player.settings.whichPrestigeMode = modes[nextIndex];
    document.getElementById('autoPrestigeMode').innerHTML = textReqs[currentIndex]; // Вставляем текст следующего мода
    document.getElementById('autoPrestigeInput').value = formatNumber(Number(player.automation.conditions.prestige[modes[nextIndex]]));
}

const inputAutomationBindings = [
    {
        id: 'autoPrestigeInput',
        save: (val) => {
            if (val !== '') {
                const mode = player.settings.whichPrestigeMode;
                player.automation.conditions.prestige[mode] = val;
            }
        },
        restart: () => AUTOMATION.prestige.restart()
    },
    {
        id: 'autoUmultiInput',
        save: (val) => { player.automation.conditions.umultiplier = parseFloat(val) || 0; },
        restart: () => AUTOMATION.umultiplier.restart()
    },
    {
        id: 'autoUpowerInput',
        save: (val) => { player.automation.conditions.upower.time = parseFloat(val) || 0; },
        restart: () => AUTOMATION.upower.restart()
    },
    {
        id: 'autoUpowerInput2',
        save: (val) => { player.automation.conditions.upower.x_of_umulti = parseFloat(val) || 0; },
        restart: () => AUTOMATION.upower.restart()
    },
    {
        id: 'autoUadderInput',
        save: (val) => { player.automation.conditions.uadder.time = parseFloat(val) || 0; },
        restart: () => AUTOMATION.uadder.restart()
    },
    {
        id: 'autoUadderInput2',
        save: (val) => { player.automation.conditions.uadder.x_of_upower = parseFloat(val) || 0; },
        restart: () => AUTOMATION.uadder.restart()
    },
    {
        id: 'autoUreducerInput',
        save: (val) => { player.automation.conditions.ureducer.time = parseFloat(val) || 0; },
        restart: () => AUTOMATION.ureducer.restart()
    },
    {
        id: 'autoUreducerInput2',
        save: (val) => { player.automation.conditions.ureducer.x_of_uadder = parseFloat(val) || 0; },
        restart: () => AUTOMATION.ureducer.restart()
    }
];

inputAutomationBindings.forEach(({ id, save, restart }) => {
    const el = document.getElementById(id);
    if (!el) return;

    el.addEventListener("blur", () => {
        save(el.value);
        restart();
    });
});