//COIN_BUYABLE_UPGRADES
const COIN_BUYABLE_UPGRADES = new UniversalBuyablesManager('coin', [
    {
        id: 1,
        super_id: 11,
        power: 1.1,
        basePrice: 10,
        elementId: 'buyableU1',
        superCost: 100,
        customCostMod: function() { 
            return ACHS.has(47) ? 0.96 : 1; 
        },
        effect: function() {
            let x = new Decimal(COIN_BUYABLE_UPGRADES.checkAmount(1)).add(FREE_COIN_BUYABLE_UPGRADES[1]());
            let eff = x.mul(COIN_BUYABLE_UPGRADES[2].effect());
            if (checkChallenge_Specific(null, [5])) eff = eff.pow(0.1);
            return eff;
        },
        effect_super: function(x = this.unl_super(), y = COIN_BUYABLE_UPGRADES.checkAmount(1)) {
            if (x == 0) return 0;
            return y * 3;
        }
    },
    {
        id: 2,
        super_id: 12,
        power: 1.35,
        basePrice: 100,
        elementId: 'buyableU2',
        superCost: 250,
        effect: function(x = new Decimal(COIN_BUYABLE_UPGRADES.checkAmount(2)).add(FREE_COIN_BUYABLE_UPGRADES[2]())) {
            let eff = new Decimal(x).div(10).mul(COIN_SINGLE_UPGRADES[14].effect()).add(1);
            if (ACHS.has(16)) eff = eff.mul(1.1);
            eff = eff.mul(this.effect_super());
            if (checkChallenge_Specific(null, [5])) eff = eff.pow(0.1);
            return eff;
        },
        effect2: function() {
            let x = new Decimal(COIN_BUYABLE_UPGRADES.checkAmount(2));
            let eff = x.div(10).mul(COIN_SINGLE_UPGRADES[14].effect()).add(1);
            if (ACHS.has(16)) eff = eff.mul(1.1);
            return eff;
        },
        effect_super: function(x = this.unl_super(), y = this.effect2()) {
            if (x == 0) return new Decimal(1);
            return new Decimal(1 + new Decimal(y).add(1).log10());
        }
    },
    {
        id: 3,
        super_id: 13,
        power: 11,
        basePrice: 500,
        elementId: 'buyableU3',
        superCost: 500,
        effect: function() {
            let x = COIN_BUYABLE_UPGRADES.checkAmount(3);
            let eff = Decimal.pow(2, x);
            if (checkChallenge_Specific(null, [5])) eff = eff.pow(0.1);
            return eff;
        },
        effect_super: function(x = this.unl_super(), y = COIN_BUYABLE_UPGRADES.checkAmount(3)) {
            if (x == 0) return 1;
            return 1 + Math.log2(y + 1);
        }
    },
    { 
        id: 4,
        super_id: 14,
        power: 1.95,
        basePrice: 1000,
        elementId: 'buyableU4',
        superCost: 750,
        effect: function() {
            let x = new Decimal(COIN_BUYABLE_UPGRADES.checkAmount(4)).add(FREE_COIN_BUYABLE_UPGRADES[4]());
            let base = PRESTIGE_SINGLE_UPGRADES.checkAmount(22) ? 1.075 : 1.05;
            let eff = Decimal.pow(base, x);
            eff = eff.mul(COIN_SINGLE_UPGRADES[15].effect());
            eff = eff.mul(this.effect_super());
            if (checkChallenge_Specific(null, [5])) eff = eff.pow(0.1);
            return eff;
        },
        effect_super: function(x = this.unl_super()) {
            if (x == 0) return new Decimal(1);
            return Decimal.pow(1.2, player.umultipliers);
        }
    },
    {
        id: 5,
        super_id: 15,
        power: 20,
        basePrice: 10000,
        elementId: 'buyableU5',
        superCost: 1000,
        effect: function() {
            let x = COIN_BUYABLE_UPGRADES.checkAmount(5);
            let eff = new Decimal(x);
            if (checkChallenge_Specific(null, [5])) eff = eff.pow(0.1);
            return eff;
        },
        effect_super: function(x = this.unl_super()) {
            if (x == 0) return new Decimal(1);
            return Decimal.pow(this.effect(), 2);
        }
    }
]);

//COIN_SINGLE_UPGRADES
const COIN_SINGLE_UPGRADES = new UniversalSinglesManager('coin', 'singleUpgrades', [
    {
        id: 11, super_id: 21, elementId: 'singleU1', basePrice: 100000, cost_super: 1500,
        effect: function(x = this.unl()) {
            if (x == 0) return new Decimal(1);
            let eff = new Decimal(1 + new Decimal(player.coin.this_reflash_currency || 0).add(10).log10());
            eff = eff.mul(this.effect_super());
            eff = eff.pow(COIN_SINGLE_UPGRADES[24].effect());
            if (checkChallenge_Specific(null, [5])) eff = eff.pow(0.1);
            return eff;
        },
        effect_super: function(x = this.unl_super() && this.unl()) {
            if (x == 0) return new Decimal(1);
            return new Decimal(1 + new Decimal(player.coin.currency || 0).add(10).log10());
        }
    },
    {
        id: 12, super_id: 22, elementId: 'singleU2', basePrice: 3e6, cost_super: 2000,
        base: function() { return ACHS.has(19) ? 1.135 : 1.125; },
        effect: function(x = this.unl()) {
            if (x == 0) return new Decimal(1);
            let eff = new Decimal(Math.log1p(Math.pow(Math.pow(player.clicks.simulated, 2.8), this.base())));
            eff = eff.mul(this.effect_super());
            if (checkChallenge_Specific(null, [5])) eff = eff.pow(0.1);
            return eff;
        },
        effect_super: function(x = this.unl_super() && this.unl()) {
            if (x == 0) return 1;
            return Math.log1p(Math.pow(Math.pow(player.clicks.real, 2.8), this.base()));
        }
    },
    {
        id: 13, super_id: 23, elementId: 'singleU3', basePrice: 5e6, cost_super: 2500,
        effect: function(x = this.unl()) {
            if (x == 0) return 1;
            let eff = 2;
            if (checkChallenge_Specific(null, [5])) eff = Math.pow(eff, 0.1);
            return eff;
        },
        effect_super: function(x = this.unl_super() && this.unl()) { return x == 0 ? 1 : 2; }
    },
    {
        id: 14, super_id: 24, elementId: 'singleU4', basePrice: 2.5e7, cost_super: 3000,
        effect: function(x = this.unl()) {
            if (x == 0) return new Decimal(1);
            let eff = new Decimal(1 + Math.pow(Math.log10(COIN_BUYABLE_UPGRADES.checkAmount(1) + 10), 2));
            eff = eff.mul(this.effect_super());
            if (checkChallenge_Specific(null, [5])) eff = eff.pow(0.1);
            return eff;
        },
        effect_super: function(x = this.unl_super() && this.unl()) {
            if (x == 0) return 1;
            return 1 + Math.pow(Math.log10(COIN_BUYABLE_UPGRADES.checkAmount(2) + 10), 2.15);
        }
    },
    {
        id: 15, super_id: 25, elementId: 'singleU5', basePrice: 6.5e8, cost_super: 4000,
        effect: function(x = this.unl()) {
            if (x == 0) return new Decimal(1);
            let eff = new Decimal(Math.pow(Math.log10(COIN_BUYABLE_UPGRADES.checkAmount(4) + 10), 2));
            if (checkChallenge_Specific(null, [5])) eff = eff.pow(0.1);
            return eff;
        },
        effect_super: function(x = this.unl_super() && this.unl()) {
            if (x == 0) return new Decimal(0);
            return new Decimal(this.effect()).mul(33);
        }
    },
    {
        id: 21, super_id: 31, elementId: 'singleU6', basePrice: 5e9, cost_super: 5000,
        effect: function(x = this.unl()) {
            if (x == 0) return new Decimal(1);
            let eff = new Decimal(new Decimal(GAIN_COIN_CLICK.effect()).add(10).log10()).mul(1.09);
            eff = eff.mul(this.effect_super());
            if (checkChallenge_Specific(null, [5])) eff = eff.pow(0.1);
            return eff;
        },
        effect_super: function(x = this.unl_super() && this.unl()) {
            if (x == 0) return new Decimal(1);
            return new Decimal(CRITICAL_MULTIPLIER.effect());
        }
    },
    { 
        id: 22, super_id: 32, elementId: 'singleU7', basePrice: 5e10, cost_super: 7500,
        softcap_start: function() { return this.unl_super() ? this.effect_super() : 100; },
        effect: function(x = this.unl()) {
            if (x == 0) return new Decimal(1);
            let eff = new Decimal(COIN_BUYABLE_UPGRADES.totalAmount() + COIN_SINGLE_UPGRADES.totalAmount() + 1).div(50);
            let power = PRESTIGE_SINGLE_UPGRADES[23].effect()
            eff = eff.mul(this.effect_super());
            eff = eff.pow(power)
            if (ACHS.has(17)) eff = eff.mul(1 + (0.2 * player.time.game.total.timer / 86400));
            if (checkChallenge_Specific(null, [5])) eff = eff.pow(0.1);
            return eff
        },
        effect_super: function(x = this.unl_super() && this.unl()) { 
            if (x == 0) return 1;
            return 1 + Math.pow(totalUtilsAmount(), 2)
        }
    },
    {
        id: 23, super_id: 33, elementId: 'singleU8', basePrice: 7e11, cost_super: 10000,
        effect: function(x = this.unl()) {
            if (x == 0) return new Decimal(1);
            let eff = Decimal.pow(player.achievements.length * 50, 0.4);
            eff = eff.pow(this.effect_super());
            if (checkChallenge_Specific(null, [5])) eff = eff.pow(0.1);
            return eff;
        },
        effect_super: function(x = this.unl_super() && this.unl()) {
            if (x == 0) return 1;
            return 1 + player.achievement_rows.length / 2;
        }
    }, 
    {
        id: 24, super_id: 34, elementId: 'singleU9', basePrice: 2e12, cost_super: 15000,
        effect: function(x = this.unl()) {
            if (x == 0) return 1;
            let eff = 1 + (player.time.game.total.timer / 1200000);
            eff = Math.min(eff, 1.25 * this.effect_super());
            if (checkChallenge_Specific(null, [5])) eff = Math.pow(eff, 0.1);
            return eff;
        },
        effect_super: function(x = this.unl_super() && this.unl()) { return x == 0 ? 1 : 1.6; }
    },
    {
        id: 25, super_id: 35, elementId: 'singleU10', basePrice: 1e13, cost_super: 25000,
        effect: function(x = this.unl()) {
            if (x == 0) return 1;
            let eff = 1.5;
            if (checkChallenge_Specific(null, [5])) eff = Math.pow(eff, 0.1);
            return eff;
        },
        effect_super: function(x = this.unl_super() && this.unl()) { return x == 0 ? 1 : 1; }
    }
]);

const FREE_COIN_BUYABLE_UPGRADES = {
    1() {
        let effect = comCh(4) ? CHALLENGE[4].effect() : 0
        effect += COIN_BUYABLE_UPGRADES[1].effect_super();
        effect += MINERALS[2].effect3();
        return checkChallenge_Specific(null, [8]) ? 0 : effect * MINERALS[4].effect2()
    },
    2() {
        let effect = comPch(4) ? PRESTIGE_CHALLENGE[4].effect() : 0
        return checkChallenge_Specific(null, [8]) ? 0 : effect * MINERALS[4].effect2()
    },
    4() {
        let effect = COIN_SINGLE_UPGRADES[15].effect_super()
        return checkChallenge_Specific(null, [8]) ? 0 : effect * MINERALS[4].effect2()
    }
}
























const UPGRADE_REGISTRY = {
    coinBuyable:   { manager: () => COIN_BUYABLE_UPGRADES,             maxKey: 'buy_max_activate',                 supportsSuper: true     },
    coinSingle:    { manager: () => COIN_SINGLE_UPGRADES,                                                          supportsSuper: true     },
    shop:          { manager: () => SHOP_BUYABLE_UPGRADES,             alwaysMax: true,                             supportsHypercharge: true },
    digital:       { manager: () => DIGITAL_BUYABLE_UPGRADES                                                                                },
    shard:         { manager: () => SHARD_BUYABLE_UPGRADES,            maxKey: 'shard_buy_max_activate'                                    },
    breakPrestige: { manager: () => BREAKPRESTIGE_BUYABLE_UPGRADES,   maxKey: 'breakprestige_buy_max_activate'                            },
    balance:       { manager: () => BALANCE_BUYABLE_UPGRADES,          maxKey: 'balance_buy_max_activate'                                  }
};

/**
 * Универсальный метод покупки любого улучшения
 * @param {string} category - Категория из словаря UPGRADE_REGISTRY
 * @param {number|string} x - ID улучшения
 */
function buyUpgrade(category, x) {
    const config = UPGRADE_REGISTRY[category];
    if (!config) return;

    const manager = config.manager();

    // 1. Если включена супер-модернизация и менеджер её поддерживает
    if (config.supportsHypercharge && player.settings.hypercharge_activated && typeof manager.buy_hypercharge === 'function') {
        manager.buy_hypercharge(x);
    }
    else if (config.supportsSuper && player.settings.modernization_activated && typeof manager.buy_super === 'function') {
        manager.buy_super(x);
    } 
    // 2. Если включен режим «Купить макс» для этой вкладки или это магазин
    else if (config.alwaysMax || (config.maxKey && player.settings[config.maxKey])) {
        manager.max(x);
    } 
    // 3. Обычная покупка 1 штуки
    else {
        manager.buy(x);
    }
}

function maxBuyCoinUpgradesAll() {
    for (let i = 1; i <= 2; i++) {
        for (let j = 1; j <= 5; j++) {
            let id = i * 10 + j;
            COIN_SINGLE_UPGRADES.buy(id);
        }
    }
    COIN_BUYABLE_UPGRADES.buyMax(true)
}

let modernizeBlink = '';

function modernize() {
    player.settings.modernization_activated = !player.settings.modernization_activated;
    const isMod = player.settings.modernization_activated;

    // Собираем элементы один раз
    const allUpgrades = [
        ...COIN_BUYABLE_UPGRADES._keys.map(id => COIN_BUYABLE_UPGRADES[id]),
        ...COIN_SINGLE_UPGRADES._keys.map(id => COIN_SINGLE_UPGRADES[id])
    ];

    allUpgrades.forEach(upgrade => {
        const el = upgrade.element;
        if (!el) return;

        // 1. Управляем базовыми классами кнопок
        const baseClass = upgrade.id < 10 ? 'buyableButton' : 'singleButton';
        el.classList.toggle(baseClass, !isMod);

        // 2. Управляем классами модернизации
        if (isMod) {
            const isSuper = upgrade.unl_super();
            el.classList.toggle('modernize-bought', isSuper);
            el.classList.toggle('modernize-mode', !isSuper);
        } else {
            el.classList.remove('modernize-mode', 'modernize-bought');
        }
    });
}

function checkSuperUpgradesForTooltips() {
    let tooltipElements = document.getElementsByClassName('tooltipUpgrade');
    let index = 0;
    
    // Проходим по 3 рядам и 5 столбцам супер-улучшений
    for (let r = 1; r <= 3; r++) {
        for (let c = 1; c <= 5; c++) {
            if (player.coin.superUpgrades.includes(r * 10 + c)) {
                if (tooltipElements[index]) tooltipElements[index].style.opacity = '1';
            }
            index++;
        }
    }
}