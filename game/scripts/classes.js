class UniversalBuyableUpgrade {
    constructor(config, layerName, arrayName = 'upgrades') {
        this.layer = layerName;
        this.arrayName = arrayName;
        this._path = arrayName.split('.'); // Разбиваем путь один раз при создании!

        this.id = config.id;
        this.power = config.power;
        this.basePrice = config.basePrice;
        this.elementId = config.elementId;
        this.super_id = config.super_id; 
        this._superCost = config.superCost;

        // Привязываем функции из upgrades2.0.js к этому улучшению
        this.customEffect = config.effect ? config.effect.bind(this) : () => 1;
        this.customEffect2 = config.effect2 ? config.effect2.bind(this) : null;
        this.customCost = config.cost ? config.cost.bind(this) : null;
        this.customCostMod = config.customCostMod ? config.customCostMod.bind(this) : () => 1;
        this.customBulk = config.bulk ? config.bulk.bind(this) : null;
        this.customSuperEffect = config.effect_super ? config.effect_super.bind(this) : null;
    }

    // --- ГЕТТЕРЫ (Умные ссылки) ---
    get state() { return player[this.layer]; }

    get targetArray() { 
        const root = player[this._path[0]] ? player : this.state;
        return this._path.reduce((obj, key) => obj[key], root); 
    }

    get element() { return document.getElementById(this.elementId); }

    // --- ВСПОМОГАТЕЛЬНЫЙ МЕТОД ДЛЯ ИСПЫТАНИЯ 5 ---
    _getEffectiveLevel(x = this.targetArray[this.id]) {
        if (this.layer === 'coin' && x === this.targetArray[this.id]) {
            if (player.challenge.activated == 5 || player.prestige.challenge.activated == 1 || player.prestige.challenge.activated == 7) {
                const u = player.coin.upgrades;
                return u[1] + u[2] + u[3] + u[4] + u[5];
            }
        }
        return x;
    }

    // --- РАСЧЕТ ЦЕНЫ ---
    cost(x = this.targetArray[this.id]) {
        x = this._getEffectiveLevel(x);
        if (this.customCost) return this.customCost(x); 

        // Базовая формула через логарифмы: log10(basePrice * power^x)
        let logCost = Math.log10(this.basePrice) + x * Math.log10(this.power);
        
        let costMod = this.customCostMod(this.basePrice, x); 
        if (costMod > 0 && costMod !== 1) logCost += Math.log10(costMod);

        // Скидки и штрафы для конкретных слоев
        if (this.layer === 'coin') {
            let div1 = MINERALS[4].effect1();
            let div2 = BREAKPRESTIGE_BUYABLE_UPGRADES[4].effect();
            let div3 = BALANCE_EFFECTS.plus.buff.upgradePriceDivisor();
            let mult1 = BALANCE_EFFECTS.minus.nerf.upgradePriceMultiplier();
            logCost = logCost - Math.log10(div1) - Math.log10(div2) - Math.log10(div3) + Math.log10(mult1);
        } else if (this.layer === 'prestige' && this.arrayName === 'break.buyables' && ALGORITHM_TREE.checkAmount(43)) {
            logCost *= 0.98; // Вместо Math.pow(finalCost, 0.98) в 5 апгрейдах подряд!
        } else if (this.layer === 'balance' && ALGORITHM_TREE.checkAmount(62)) {
            logCost *= ALGORITHM_TREE.effect(15); // Вместо кастомного cost в 3 апгрейдах Баланса!
        }

        let finalCost = Math.pow(10, logCost);
        if (this.layer === 'reflash') finalCost = Math.round(finalCost);
        finalCost = Math.max(0, finalCost);
        return isFinite(finalCost) ? finalCost : 1.79e308;
    }

    // --- ЭФФЕКТЫ ---
    // Теперь x по умолчанию равен текущему уровню улучшения!
    effect(x = this.targetArray[this.id], ...args) { return this.customEffect(x, ...args); }
    effect2(x = this.targetArray[this.id], ...args) { return this.customEffect2 ? this.customEffect2(x, ...args) : null; }

    // --- ОПТОВАЯ ПОКУПКА (BULK) ---
    bulk(x = this.state.currency, y = this.targetArray[this.id], forceBulk = false) {
        y = this._getEffectiveLevel(y);

        let affordable = upgradesPurchasableCustom(y, x, this.cost(), this.power);

        // Лимит в 25 улучшений для Испытания 10 (и престижных 2, 7)
        if (this.layer === 'coin' && (player.challenge.activated == 10 || player.prestige.challenge.activated == 2 || player.prestige.challenge.activated == 7)) {
            let upgradesLeft = 25 - (COIN_BUYABLE_UPGRADES.totalAmount() + COIN_SINGLE_UPGRADES.totalAmount());
            if (upgradesLeft <= 0) return 0;
            affordable = Math.min(affordable, upgradesLeft);
        }

        if (this.customBulk) {
            return Math.max(Math.min(this.customBulk(x, y), affordable), 0);
        }

        // Словарь настроек кнопки Max Buy вместо цепочки if
        const maxMap = {
            coin: 'buy_max_activate',
            prestige: 'breakprestige_buy_max_activate',
            shard: 'shard_buy_max_activate',
            balance: 'balance_buy_max_activate'
        };
        let isMaxActive = maxMap[this.layer] ? player.settings[maxMap[this.layer]] : true;

        if (!isMaxActive && !forceBulk) {
            return affordable >= 1 ? 1 : 0;
        }

        return Math.max(affordable, 0);
    }

    // --- СУПЕР-МОДЕРНИЗАЦИЯ ---
    unl_super() { return Boolean(this.state.superUpgrades && this.state.superUpgrades.includes(this.super_id)); }
    cost_super() { return this._superCost; }
    effect_super(x = this.unl_super(), y = this.targetArray[this.id]) { 
        return this.customSuperEffect ? this.customSuperEffect(x, y) : 1; 
    }
}

class UniversalBuyablesManager {
    constructor(layerName, upgradesArray, arrayName = 'upgrades') {
        this.layer = layerName;
        this.arrayName = arrayName;
        this._max = upgradesArray.length;
        this._keys = [];

        upgradesArray.forEach(upg => {
            this[upg.id] = new UniversalBuyableUpgrade(upg, layerName, arrayName);
            this._keys.push(upg.id);
        });
    }

    get state() { return player[this.layer]; }
    get targetArray() { 
        let keys = this.arrayName.split('.');
        // Если путь начинается с глобального ключа (например 'fortune...'), ищем от корня player. Иначе - от текущего слоя.
        return player[keys[0]] ? keys.reduce((obj, key) => obj[key], player) : keys.reduce((obj, key) => obj[key], this.state); 
    }
    _forEachBuyable(fn) { this._keys.forEach(x => fn(x)); }

    canAfford(x) {
        let canAffordBase = this.state.currency >= this[x].cost();
        if (this.layer === 'coin') {
            if (player.challenge.activated == 1 || player.challenge.activated == 11 || player.prestige.challenge.activated == 1 || player.prestige.challenge.activated == 2 || player.prestige.challenge.activated == 7) return false;
            if ((player.challenge.activated == 10 || player.prestige.challenge.activated == 2 || player.prestige.challenge.activated == 7) && (COIN_BUYABLE_UPGRADES.totalAmount() + COIN_SINGLE_UPGRADES.totalAmount()) >= 25) return false;
        }
        if (this[x].cost() >= 1.7e308) return false
        return canAffordBase;
    }

    canAfford_super(x) { return player.supercoin.currency >= this[x].cost_super() && (!this.state.superUpgrades || !this.state.superUpgrades.includes(this[x].super_id)); }

    buy(x) {
        if (this.canAfford(x)) {
            this.state.currency -= this[x].cost();
            this.targetArray[x]++;
            if (player.event.digitalization.activated && this.layer === 'coin') {
                if (!player.event.digitalization.quests.weekly.completed.includes(5)) player.event.digitalization.quests.weekly.progress[4]++
            }
        }
    }

    buy_super(x) {
        if (this.canAfford_super(x)) {
            player.supercoin.currency -= this[x].cost_super();
            if (!this.state.superUpgrades.includes(this[x].super_id)) {
                this.state.superUpgrades.push(this[x].super_id);
            }
        }
    }

    max(x, forceBulk = false) {
        if (this.canAfford(x)) {
            let bulk = this[x].bulk(undefined, undefined, forceBulk);
            this.state.currency -= totalCost(bulk, this[x].cost(), this[x].power);
            this.targetArray[x] += bulk;
            if (player.event.digitalization.activated && this.layer === 'coin') {
                if (!player.event.digitalization.quests.weekly.completed.includes(5)) player.event.digitalization.quests.weekly.progress[4] += bulk
            }
        }
    }

    buy_auto() { [...this._keys].reverse().forEach(x => this.buy(x)); }
    buyMax(forceBulk = false) { [...this._keys].reverse().forEach(x => this.max(x, forceBulk)); }
    buyMax_auto(forceBulk = false) { [...this._keys].reverse().forEach(x => this.max_auto(x, forceBulk)); }

    max_auto(x, forceBulk = false) {
        if (this.canAfford(x)) {
            let bulk = Math.min(this[x].bulk(undefined, undefined, forceBulk), AUTOMATION_UPGRADES.buyable.bulk());
            this.state.currency -= totalCost(bulk, this[x].cost(), this[x].power);
            this.targetArray[x] += bulk;
            if (player.event.digitalization.activated && this.layer === 'coin') {
                if (!player.event.digitalization.quests.weekly.completed.includes(5)) player.event.digitalization.quests.weekly.progress[4] += bulk
            }
        }
    }

    bulk_cost(x) {
        if (this.canAfford(x)) {
            let bulk = this[x].bulk();
            return totalCost(bulk, this[x].cost(), this[x].power);
        }
        return this[x].cost();
    }

    disable(x) {
        const upg = this[x];
        if (!upg) return;
        const el = upg.element;
        if (!el) return;

        if (this.layer === 'coin' && player.settings.modernization_activated) {
            const can = this.canAfford_super(x) || (this.state.superUpgrades && this.state.superUpgrades.includes(upg.super_id));
            el.disabled = !can;
        } else {
            el.disabled = !this.canAfford(x);
        }
    }

    checkDisable() { this._forEachBuyable(x => this.disable(x)); }
    checkPurchased() {
        this._forEachBuyable(y => {
            if (this[y].unl_super && this[y].unl_super()) {
                if (this[y].element) this[y].element.classList.add('superPurchased');
            }
            else if (this[y].element) this[y].element.classList.remove('superPurchased')
        }); 
    }

    checkAmount(x) {
        return this.targetArray[x]
    }
    checkSuperAmount(x) {
        return player.coin.superUpgrades.includes(x)
    }

    totalAmount() {
        let amount = 0
        this._forEachBuyable(x => {
            amount += this.checkAmount(x)
        })
        return amount
    }
}

class UniversalSingleUpgrade {
    constructor(config, layerName, arrayName = 'singleUpgrades') {
        this.layer = layerName;
        this.arrayName = arrayName;
        this.id = config.id;
        this.super_id = config.super_id;
        this.elementId = config.elementId;
        this.basePrice = config.basePrice; 
        
        this.customCost = config.cost ? config.cost.bind(this) : null;
        this.customEffect = config.effect ? config.effect.bind(this) : () => 1;
        
        this._superCost = config.cost_super;
        this.customSuperEffect = config.effect_super ? config.effect_super.bind(this) : null;
        
        if (config.base) this.base = config.base.bind(this);
        if (config.softcap_start) this.softcap_start = config.softcap_start.bind(this);
        this.req = config.req ? config.req.bind(this) : null; 
    }

    get state() { return player[this.layer]; }
    get targetArray() { 
        let keys = this.arrayName.split('.');
        // Если путь начинается с глобального ключа (например 'fortune...'), ищем от корня player. Иначе - от текущего слоя.
        return player[keys[0]] ? keys.reduce((obj, key) => obj[key], player) : keys.reduce((obj, key) => obj[key], this.state); 
    }
    get element() { return document.getElementById(this.elementId); }

    unl() { return this.targetArray && this.targetArray.includes(this.id); }
    
    cost() { 
        if (this.customCost) return this.customCost();
        if (this.basePrice !== undefined && this.layer === 'coin') {
            let cost = this.basePrice;
            if (player.challenge.activated == 5 || player.prestige.challenge.activated == 1 || player.prestige.challenge.activated == 7) cost *= Math.pow(10, (COIN_BUYABLE_UPGRADES.totalAmount() + COIN_SINGLE_UPGRADES.totalAmount()));
            if (player.challenge.activated == 1 || player.prestige.challenge.activated == 1 || player.prestige.challenge.activated == 7) cost /= Math.pow(Math.log10(10 + player.clicks.prestige), Math.log10(10 + player.clicks.prestige * player.clicks.prestige));
            if (player.prestige.challenge.activated == 4) cost = Math.pow(cost, 2);
            return cost;
        }
        return this.basePrice || 0;
    }

    effect(...args) { return this.customEffect(...args); }
    unl_super() { return this.state.superUpgrades && this.state.superUpgrades.includes(this.super_id); }
    cost_super() { return typeof this._superCost === 'function' ? this._superCost() : this._superCost; }
    effect_super(...args) { 
        if (!this.customSuperEffect) return 1;
        return this.customSuperEffect(...args); 
    }
}

class UniversalSinglesManager {
    constructor(layerName, arrayName, upgradesArray) {
        this.layer = layerName;
        this.arrayName = arrayName;
        this._keys = [];
        
        upgradesArray.forEach(upg => {
            this[upg.id] = new UniversalSingleUpgrade(upg, layerName, arrayName);
            this._keys.push(upg.id);
        });
    }

    get state() { return player[this.layer]; }
    get targetArray() { 
        let keys = this.arrayName.split('.');
        // Если путь начинается с глобального ключа (например 'fortune...'), ищем от корня player. Иначе - от текущего слоя.
        return player[keys[0]] ? keys.reduce((obj, key) => obj[key], player) : keys.reduce((obj, key) => obj[key], this.state); 
    }

    canAfford(x) {
        if (this[x].req) return player.supercrystal.total_currency >= this[x].req() && !this[x].unl();
        let bool = this.state.currency >= this[x].cost() && !this[x].unl();
        
        if (this.layer === 'coin') {
            if (checkChallenge_Specific([10], [2, 7]) && (COIN_BUYABLE_UPGRADES.totalAmount() + COIN_SINGLE_UPGRADES.totalAmount()) >= 25) bool = false;
            if (checkChallenge_Specific([6, 11], [1, 2, 7])) bool = false;
        } 
        // ДОБАВИЛИ ПРОВЕРКУ МАССИВА: применяем логику рядов ТОЛЬКО для базовых синглов престижа
        else if (this.layer === 'prestige' && this.arrayName === 'singleUpgrades') {
            if (!this.targetArray.includes(x - 1) && x % 10 !== 1) bool = false;
        }
        
        return bool;
    }

    canAfford_super(x) { return player.supercoin.currency >= this[x].cost_super() && (!this.state.superUpgrades || !this.state.superUpgrades.includes(this[x].super_id)); }

    buy(x) {
        if (this.canAfford(x)) {
            this.state.currency -= this[x].cost();
            if (player.virus.activated && player.virus.type == 5 && this.layer === 'supercrystal') player.virus.current++
            if (!this[x].unl()) this.targetArray.push(x);
        }
    }

    buy_super(x) {
        if (this.canAfford_super(x)) {
            player.supercoin.currency -= this[x].cost_super();
            if (!this.state.superUpgrades.includes(this[x].super_id)) {
                this.state.superUpgrades.push(this[x].super_id);
            }
        }
    }

    disable(x) {
        if (this.layer === 'coin' && player.settings.modernization_activated) {
            this[x].element.disabled = !(this.canAfford_super(x) || this[x].unl_super());
        } else {
            this[x].element.disabled = !(this.canAfford(x) || this[x].unl());
        }
        
    }

    checkDisable() { this._keys.forEach(x => this.disable(x)); }
    checkPurchased() {
        this._keys.forEach(id => {
            if (this.layer === 'coin') {
                if (this[id].unl() && !this[id].unl_super()) {
                    this[id].element.classList.add('purchased');
                    this[id].element.classList.remove('superPurchased', 'superPurchasedBuyable');
                } else if (this[id].unl() && this[id].unl_super()) {
                    this[id].element.classList.add('superPurchased');
                    this[id].element.classList.remove('superPurchasedBuyable', 'purchased');
                } else if (!this[id].unl() && this[id].unl_super()) {
                    this[id].element.classList.add('superPurchasedBuyable');
                    this[id].element.classList.remove('superPurchased', 'purchased');
                } else {
                    this[id].element.classList.remove('purchased', 'superPurchased', 'superPurchasedBuyable');
                }
            } else {
                if (this[id].unl()) this[id].element.classList.add('purchased');
                else this[id].element.classList.remove('purchased');
            }
        });
    }

    checkAmount(x) {
        return this.targetArray.includes(x)
    }
    checkSuperAmount(x) {
        return this.state.superUpgrades.includes(x)
    }
    totalAmount() {
        return this.targetArray.length
    }
    totalSuperAmount() {
        return this.state.superUpgrades.length
    }
}

// --- КЛАССЫ ДЛЯ МАГАЗИНА ---

// Улучшение магазина с лимитом и прогнозом эффекта
class ShopBuyableUpgrade extends UniversalBuyableUpgrade {
    constructor(config, layerName, arrayName) {
        super(config, layerName, arrayName);
        this.maxAmount = config.maxAmount;
        this.customNextEffect = config.next_effect ? config.next_effect.bind(this) : null;
    }

    next_effect(...args) { return this.customNextEffect ? this.customNextEffect(...args) : null; }
    
    // Встроенный bulk с учетом поля ввода и лимита
    bulk(x = player.supercoin.currency, y = this.targetArray[this.id]) {
        // Сколько мы ВООБЩЕ можем позволить себе купить по деньгам
        let maxAffordable = upgradesPurchasableCustom(y, x, this.cost(), this.power);
        
        // Сколько мы ХОТИМ купить (из поля ввода)
        let bulkBuyAmount = parseInt(player.settings.shop_bulkbuy);
        if (isNaN(bulkBuyAmount) || bulkBuyAmount < 1) bulkBuyAmount = 1;
        
        // Сколько нам ОСТАЛОСЬ купить до максимума
        let leftToMax = this.maxAmount - y;
        
        // Берем самое маленькое из трех: что можем, что хотим, и что осталось
        let finalBulk = Math.min(maxAffordable, bulkBuyAmount, leftToMax);
        
        // Если ничего купить не можем (уперлись в цену или лимит), возвращаем 0
        return Math.max(finalBulk, 0);
    }
}

// Менеджер покупаемых улучшений магазина (учитывает spent_currency и respec)
class ShopBuyablesManager extends UniversalBuyablesManager {
    constructor(layerName, upgradesArray, arrayName = 'upgrades') {
        super(layerName, upgradesArray, arrayName);
        upgradesArray.forEach(upg => { this[upg.id] = new ShopBuyableUpgrade(upg, layerName, arrayName); });
    }

    canAfford(x) { return this.targetArray[x] < this[x].maxAmount && player.supercoin.currency >= this[x].cost(); }

    buy(x) {
        if (this.canAfford(x)) {
            let cost = this[x].cost();
            player.supercoin.currency -= cost;
            player.supercoin.spent_currency += cost;
            if (player.virus.activated && player.virus.type == 4) player.virus.current += cost
            this.targetArray[x]++;
        }
    }

    max(x) {
        if (this.canAfford(x)) {
            let bulk = this[x].bulk();
            let cost = totalCost(bulk, this[x].cost(), this[x].power);
            player.supercoin.currency -= cost;
            player.supercoin.spent_currency += cost;
            if (player.virus.activated && player.virus.type == 4) player.virus.current += cost
            this.targetArray[x] += bulk;
        }
    }

    reset(x) { if (this.targetArray[x] >= 1) this.targetArray[x] = 0; }
    
    respec() {
        this._forEachBuyable(x => this.reset(x));
        player.supercoin.currency += player.supercoin.spent_currency;
        player.spentSuperCoins = 0; 
        player.supercoin.spent_currency = 0; // Для безопасности
    }

    disable(x) { this[x].element.disabled = !(this.canAfford(x) || this.targetArray[x] == this[x].maxAmount); }
}

// Менеджер перманентных улучшений (похож на buyables, но без возврата валюты)
class ShopPermanentManager extends ShopBuyablesManager {
    buy(x) {
        if (this.canAfford(x)) {
            player.supercoin.currency -= this[x].cost();
            this.targetArray[x]++;
            if (x == 8) player.fortune.daily_resets += 5
        }
    }
    max(x) {
        if (this.canAfford(x)) {
            let bulk = this[x].bulk();
            player.supercoin.currency -= totalCost(bulk, this[x].cost(), this[x].power);
            this.targetArray[x] += bulk;
        }
    }
    respec() { /* Перманентные не сбрасываются */ }
}

// Менеджер разблокировок (синглы)
class ShopSpecialManager extends UniversalSinglesManager {
    canAfford(x) { return player.supercoin.currency >= this[x].cost() && !this.targetArray.includes(x); }
    buy(x) {
        if (this.canAfford(x)) {
            player.supercoin.currency -= this[x].cost();
            this.targetArray.push(x);
        }
    }
}

// Класс для расходуемых предметов
class ShopItemUpgrade {
    constructor(config) {
        this.id = config.id;
        this.maxAmount = config.maxAmount;
        this.elementId = config.elementId;
        this.customCost = config.cost;
        this.customEffect = config.effect;
    }
    
    get element() { return document.getElementById(this.elementId); }
    cost() { return this.customCost(); }
    effect() { return this.customEffect(); }
    
    canUseItem(x = player.shop.items.amount[this.id], y = player.shop.items.used[this.id]) {
        if (player.challenge.activated != 0 || player.prestige.challenge.activated != 0) return false
        if (x == 0 || y == this.maxAmount || SHOP_ITEMS_limit()) return false
        let used_array = []
        for (let i = 1; i <= 6; i++) {
            if (player.shop.items.used[i] >= 1) used_array.push(i)
        }
        if (used_array.includes(this.id)) {
            return true
        }
        else return !SHOP_ITEMS_limit()
    }
    
    useItem(auto=false) {
        if (this.canUseItem() && !SHOP_ITEMS_limit()) {
            if (this.id != 3) player.shop.items.timer[this.id] = 60
            player.shop.items.amount[this.id]--;
            player.shop.items.used[this.id]++;
            this.effect();
            auto ? 0 : notify(text.notification.used_item + text.itemNames[this.id - 1], "limegreen", "550px");
        } else if (player.shop.items.used[this.id] == this.maxAmount) {
            auto ? 0 : notify(text.notification.limit_item + this.maxAmount + " " + text.itemNames[this.id - 1] + text.notification.limit_item_2, "red", "550px");
        } else if (player.challenge.activated != 0 || player.prestige.challenge.activated != 0) {
            auto ? 0 : notify(text.notification.challenge_item + text.itemNames[this.id - 1] + "!", "red", "550px");
        } else if (SHOP_ITEMS_limit()) {
            auto ? 0 : notify(text.notification.total_limit_item + text.itemNames[this.id - 1] + "!", "red", "550px");
        } else {
            auto ? 0 : notify(text.notification.dont_have_item + text.itemNames[this.id - 1] + "!", "red", "550px");
        }
    }
}

// Менеджер предметов
class ShopItemsManager {
    constructor(itemsArray) {
        this._keys = [];
        itemsArray.forEach(item => {
            this[item.id] = new ShopItemUpgrade(item);
            this._keys.push(item.id);
        });
    }
    canAfford(x) { return player.shop.items.amount[x] < this[x].maxAmount && player.supercoin.currency >= this[x].cost(); }
    buy(x) {
        if (this.canAfford(x)) {
            player.supercoin.currency -= this[x].cost();
            player.shop.items.amount[x]++;
        }
    }
    disable(x) { this[x].element.disabled = !(this.canAfford(x) || player.shop.items.amount[x] == this[x].maxAmount); }
    checkDisable() { this._keys.forEach(x => this.disable(x)); }

    temporaryBonuses() { 
        const used = player.shop.items.used;
        let total = 0;
        
        // Перебираем ключи предметов через this._keys вместо жесткого цикла 1..6
        for (let i = 1; i <= 6; i++) {
            if (used[i] > 0 && i !== 3) {
                total++;
            }
        }
        return total;
    }

    items_limit() {
        return this.temporaryBonuses() >= 3;
    }

    respec_items() {
        for (let i = 1; i <= 6; i++) {
            player.shop.items.used[i] = 0;
            player.shop.items.timer[i] = 0;
        }
    }

    checkAmount(x) {
        return player.shop.items.amount[x]
    }

    checkActiveItem(x) {
        if (player.shop.items.used[x] > 0 && player.shop.items.timer[x] < 0) {
            player.shop.items.used[x] = 0
        } 
    }

    checkAllActiveItems() {
        for (let i = 1; i <= 6; i++) {
            if (i !== 3) { this.checkActiveItem(i) }
        }
    }
}

// --- КЛАССЫ ДЛЯ МИНЕРАЛОВ ---

class MineralUpgrade {
    constructor(config) {
        this.id = config.id;
        this.elementId = config.elementId;
        this.customCost1 = config.cost1.bind(this);
        this.customCost2 = config.cost2.bind(this);
        this.customEffect1 = config.effect1.bind(this);
        this.customEffect2 = config.effect2.bind(this);
        this.customEffect3 = config.effect3.bind(this);
    }

    get element() { return document.getElementById(this.elementId); }
    
    cost1(x = player.minerals[this.id]) { return this.customCost1(x); }
    cost2(x = player.minerals[this.id]) { return this.customCost2(x); }

    // Универсальный метод, который заменяет 12 одинаковых проверок из старого кода!
    applyMods(eff) {
        if (BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(23)) eff *= BREAKPRESTIGE_SINGLE_UPGRADES[23].effect();
        if (player.fortune.activatedBoosts[7].activated) eff *= FORTUNE_BOOSTS[7].effect();
        if (player.shard.singleUpgrades.includes(22)) eff = Math.pow(eff, SHARD_SINGLE_UPGRADES[22].effect());
        if (ALGORITHM_TREE.checkAmount(63)) eff = Math.pow(eff, ALGORITHM_TREE.effect(16));
        if (player.prestige.challenge.activated == 5) eff = Math.pow(eff, 0.1);
        return eff;
    }

    effect1(x = player.minerals[this.id]) { return this.customEffect1(x); }
    effect2(x = player.minerals[this.id]) { return this.customEffect2(x); }
    effect3(x = player.minerals[this.id]) { return this.customEffect3(x); }

    // Вшитая функция массовой покупки, которая сама берет нужные формулы цены
    bulk(x = player.minerals[this.id]) {
        let rawBulkLimit = player.settings.minerals_bulkbuy;
        let isZeroOrInvalid = (!rawBulkLimit || rawBulkLimit <= 0);
        let costLimit = isZeroOrInvalid ? 1 : Math.min(100, rawBulkLimit);
        
        let bulk1 = 0, bulk2 = 0;
        let it1 = 0, it2 = 0;

        // 1. Считаем, сколько уровней можем купить по рунам
        let tempRuneCurrency = player.rune.currency;
        for (let i = 0; i < costLimit; i++) {
            let currentCost1 = this.cost1(x + i);
            if (bulk1 + currentCost1 > tempRuneCurrency) break;
            bulk1 += currentCost1;
            it1++;
        }

        // Если не хватает даже на 1 уровень или лимит 0 — показываем цену ровно 1 минерала для информации
        if (it1 === 0) {
            return { 
                bulk1: this.cost1(x), 
                bulk2: this.cost2(x), 
                iter: 0 
            };
        }

        // 2. Считаем по осколкам для доступных по рунам уровней
        let tempShardCurrency = player.shard.currency;
        for (let i = 0; i < it1; i++) {
            let currentCost2 = this.cost2(x + i);
            if (bulk2 + currentCost2 > tempShardCurrency) break;
            bulk2 += currentCost2;
            it2++;
        }

        let iter = it2;

        // Если по итогу из-за лимита (0) или нехватки осколков iter стал равен 0, 
        // но на 1 уровень рун хватало — на всякий случай тоже показываем ценник 1 штуки
        if (iter === 0) {
            return { 
                bulk1: this.cost1(x), 
                bulk2: this.cost2(x), 
                iter: 0 
            };
        }

        // 3. Пересчитываем точный суммарный расход рун строго под итоговый iter
        bulk1 = 0;
        for (let i = 0; i < iter; i++) {
            bulk1 += this.cost1(x + i);
        }

        return { bulk1, bulk2, iter };
    }
}
class MineralManager {
    constructor(upgradesArray) {
        this._keys = [];
        upgradesArray.forEach(upg => {
            this[upg.id] = new MineralUpgrade(upg);
            this._keys.push(upg.id);
        });
    }

    canAfford(x) { return player.rune.currency >= this[x].cost1() && player.shard.currency >= this[x].cost2(); }

    buy(x) {
        if (this.canAfford(x)) {
            player.rune.currency -= this[x].cost1();
            player.shard.currency -= this[x].cost2();
            player.minerals[x]++;
        }
    }

    reset(x) { if (player.minerals[x] >= 1) player.minerals[x] = 0; }

    respec() {
        player.rune.currency = ALGORITHM_TREE.checkAmount(31) ? 2 : 0
        player.rune.total_currency = ALGORITHM_TREE.checkAmount(31) ? 2 : 0;
        this._keys.forEach(x => this.reset(x));
    }

    disable(x) { this[x].element.disabled = !this.canAfford(x); }
    checkDisable() { this._keys.forEach(x => this.disable(x)); }

    checkAmount() { return player.minerals[this.id] }

    sum_of_minerals() {
        let total = 0
        for (let i = 1; i <= 4; i++) {
            total += player.minerals[i]
        }
        return total
    }
}

class FortuneBoost {
    constructor(config) {
        this.id = config.id;
        this.customMin = config.min;
        this.customMax = config.max;
        this.generatorType = config.generatorType; // 'digits', 'float2', 'float3', 'int'
    }

    min() { return this.customMin(); }
    max() { return this.customMax(); }
    get element() { return document.getElementsByClassName('fortuneBoost')[this.id - 1]; }
    get element2() { return document.getElementsByClassName('fortune-img')[this.id - 1]; }
    effect() { return player.fortune.activatedBoosts[this.id].activated ? player.fortune.activatedBoosts[this.id].effect : 1; }

    generateNumber() {
        if (BALANCE_SINGLE_UPGRADES.checkAmount(33)) return this.max();
        let min = this.min(), max = this.max();
        if (min > max) return min
        
        if (this.generatorType === 'digits') {
            let minD = Math.floor(Math.log10(min)), maxD = Math.floor(Math.log10(max));
            let digit = randomNumber(minD, maxD);
            return randomNumber(Math.max(min, 10 ** digit), Math.min(max, 10 ** (digit + 1) - 1));
        }
        if (this.generatorType === 'float2') return randomNumber(min, max, 2);
        if (this.generatorType === 'float3') return randomNumber(min, max, 3);

        return randomNumber(min, max); // int
    }
}

class FortuneBoostsManager {
    constructor(boostsArray) {
        this._keys = [];
        boostsArray.forEach(b => {
            this[b.id] = new FortuneBoost(b);
            this._keys.push(b.id);
        });
    }

    checkActivated(x) { return player.fortune.activatedBoosts[x].activated == true; }
    
    reset(x, forced=false) {
        if ((player.fortune.activatedBoosts[x].time < 0 || forced == true) && player.fortune.activatedBoosts[x].activated) {
            player.fortune.activatedBoosts[x].activated = false;
            player.fortune.activatedBoosts[x].time = 0;
            if (player.fortune.spent_tokens > 0) { player.fortune.tokens += 1; player.fortune.spent_tokens -= 1; }
            notify(i18next.t('fortuneBoostNotification'), 'hotpink'); 
            let idx = player.fortune.activatedBoosts.list.indexOf(x);
            if (idx > -1) player.fortune.activatedBoosts.list.splice(idx, 1);
        }
    }
    
    respec(free=false) { 
        if (player.fortune.daily_resets == 0 && free == false) return 0;
        if (player.fortune.activatedBoosts.list.length != 0) {
            this._keys.forEach(x => this.reset(x, true));
            free ? null : player.fortune.daily_resets -= 1;
        }
    }
    
    finishedBoost(x) { if (player.fortune.activatedBoosts[x].time < 0) this.reset(x); }
    
    disable(x) {
        if (this.checkActivated(x)) this.finishedBoost(x);
        if (this.checkActivated(x)) {
            this[x].element.classList.remove('disabled');
            this[x].element2.classList.remove('disabled');
        } else {
            this[x].element.classList.add('disabled');
            this[x].element2.classList.add('disabled');
        }
    }
    
    checkDisable() { this._keys.forEach(x => this.disable(x)); }
    
    activate(x) {
        player.fortune.activatedBoosts[x].activated = true;
        player.fortune.activatedBoosts[x].time = 60 * FORTUNE_BUYABLE_UPGRADES[3].effect();
        player.fortune.activatedBoosts[x].effect = this[x].generateNumber();
        if (player.prestige.challenge.activated == 8) player.fortune.activatedBoosts[x].effect = 1;
        if (x == 12) fortuneBoost12Multiplier();
    }

    activateTheBoost() {
        let x = BALANCE_SINGLE_UPGRADES.checkAmount(13) ? 2 : 1;
        if (player.fortune.tokens == 0 || player.fortune.activatedBoosts.list.length == 12) return 0;
        for (let i = 1; i <= x; i++) {
            if (player.fortune.activatedBoosts.list.length == 12) return 0;
            player.achievement_conditions[70] = false;
            let max_rarity_number = 80;
            if (FORTUNE_SINGLE_UPGRADES.checkAmount(12)) max_rarity_number = 90;
            if (FORTUNE_SINGLE_UPGRADES.checkAmount(21)) max_rarity_number = 98;
            if (FORTUNE_SINGLE_UPGRADES.checkAmount(32)) max_rarity_number = 100;
            
            let rarity_number = randomNumber(1, max_rarity_number);
            let rarity = null;
            let list = player.fortune.activatedBoosts.list;

            let has12 = FORTUNE_SINGLE_UPGRADES.checkAmount(12);
            let has21 = FORTUNE_SINGLE_UPGRADES.checkAmount(21);
            let has32 = FORTUNE_SINGLE_UPGRADES.checkAmount(32);
            let has33 = FORTUNE_SINGLE_UPGRADES.checkAmount(33);

            let b_full = [1, 2, 3].every(e => list.includes(e));
            let a_full = [1, 2, 3, 4, 5, 6].every(e => list.includes(e));
            let s_full = [1, 2, 3, 4, 5, 6, 7, 8, 9].every(e => list.includes(e));
            
            switch (true) {
                case has33: 
                    rarity = 'ALL'; 
                    break;
                case (rarity_number >= 1 && rarity_number <= 80 && !b_full): 
                    rarity = 'B'; 
                    break;
                case ((rarity_number >= 81 && rarity_number <= 90 && !a_full) || (b_full && !a_full && has12)): 
                    rarity = 'A'; 
                    break;
                case (
                    (rarity_number >= 91 && rarity_number <= 98 && !s_full) 
                    || (b_full && !has12 && (has21 || has32) && !s_full)
                    || (a_full && !has12 && (has21 || has32) && !s_full)
                ): 
                    rarity = 'S'; 
                    break;
                case (
                    (rarity_number >= 99 && rarity_number <= 100) 
                    || (s_full && has32)
                    || (has12 && has32 && !has21 && s_full)
                ): 
                    rarity = 'EX'; 
                    break;
                default: 
                    if (!b_full) rarity = 'B';
                    else if (!a_full && has12) rarity = 'A';
                    else if (!s_full && (has21 || has32)) rarity = 'S';
                    else rarity = 'EX';
            }
            
            let boost = 0;
            let getAvailableInRange = (min, max) => {
                let range = [];
                for (let n = min; n <= max; n++) {
                    if (!list.includes(n)) range.push(n);
                }
                return range;
            };

            switch (true) {
                case rarity == 'B': {
                    let range = getAvailableInRange(1, 3);
                    if (range.length > 0) boost = range[Math.floor(Math.random() * range.length)];
                    break;
                }
                case rarity == 'A': {
                    let range = getAvailableInRange(4, 6);
                    if (range.length > 0) boost = range[Math.floor(Math.random() * range.length)];
                    break;
                }
                case rarity == 'S': {
                    let range = getAvailableInRange(7, 9);
                    if (range.length > 0) boost = range[Math.floor(Math.random() * range.length)];
                    break;
                }
                case rarity == 'EX': {
                    let range = getAvailableInRange(10, 12);
                    if (range.length > 0) boost = range[Math.floor(Math.random() * range.length)];
                    break;
                }
                case rarity == 'ALL': {
                    let range = getAvailableInRange(1, 12);
                    if (range.length > 0) boost = range[Math.floor(Math.random() * range.length)];
                    break;
                }
            }

            if (boost === 0) {
                let range = getAvailableInRange(1, 12);
                if (range.length > 0) {
                    boost = range[Math.floor(Math.random() * range.length)];
                } else {
                    return 0;
                }
            }

            if (!list.includes(boost)) {
                list.push(boost);
            }

            if (rarity != null && boost > 0) {
                if (i == 1) {
                    player.fortune.tokens -= 1; 
                    player.fortune.spent_tokens += 1; 
                    if (player.virus.activated && player.virus.type == 6) player.virus.current++;
                }
                this.activate(boost);
            }
        }
    }

    achBoost(id) {
        return ACHS.has(id) ? 1.05 : 1; // Проще, чем Math.pow(1.1, Number(...))
    }

    maxMultipliers() {
        return FORTUNE_BOOSTS.achBoost(54) * FORTUNE_BOOSTS.achBoost(69) * PRESTIGE_CHALLENGE[5].effect()
    }
}

class FortuneBuyablesManager extends UniversalBuyablesManager {
    buy(x) {
        if (this.canAfford(x)) {
            let cost = this[x].cost();
            player.supercrystal.currency -= cost;
            player.supercrystal.spent_currency_on_fortune_upgrades += cost;
            if (player.virus.activated && player.virus.type == 5) player.virus.current += cost
            this.targetArray[x]++;
        }
    }
    reset(x) { if (this.targetArray[x] >= 1) this.targetArray[x] = 0; }
    respec() {
        this._forEachBuyable(x => this.reset(x));
        player.supercrystal.currency += player.supercrystal.spent_currency_on_fortune_upgrades;
        
        player.supercrystal.spent_currency_on_fortune_upgrades = 0;
    }
}

class FortuneSinglesManager extends UniversalSinglesManager {
    buy(x) {
        if (this.canAfford(x)) {
            this.state.currency -= this[x].cost(); // Для fortune это 0, так как валюта не списывается (только req)
            if (!this[x].unl()) {
                this.targetArray.push(x);
                if (x === 23) player.fortune.daily_resets += 15; // Уникальное событие покупки 23
            }
        }
    }
}

// --- КЛАССЫ ДЛЯ BALANCE ---

class BalanceBuyableUpgrade extends UniversalBuyableUpgrade {
    constructor(config, layerName, arrayName) {
        super(config, layerName, arrayName);
        this.elementIndex = config.elementIndex; // Запоминаем индекс вместо ID
    }

    // ФИКС: Переопределяем bulk, чтобы он смотрел в кошелек neutral, а не currency!
    bulk(x = player.balance.neutral, y = this.targetArray[this.id]) {
        return super.bulk(x, y); 
    }
}

class BalanceBuyablesManager extends UniversalBuyablesManager {
    constructor(layerName, upgradesArray, arrayName = 'upgrades') {
        super(layerName, upgradesArray, arrayName);
        this._keys = [];
        upgradesArray.forEach(upg => {
            this[upg.id] = new BalanceBuyableUpgrade(upg, layerName, arrayName);
            this._keys.push(upg.id);
        });
    }

    // Заменяем currency на neutral
    canAfford(x) { return player.balance.neutral >= this[x].cost(); }
    
    buy(x) {
        if (this.canAfford(x)) {
            player.balance.neutral -= this[x].cost();
            this.targetArray[x]++;
        }
    }

    // ФИКС: Добавляем забытый метод оптовой покупки для кнопки "Купить макс"
    max(x) {
        if (this.canAfford(x)) {
            let bulk = this[x].bulk();
            player.balance.neutral -= totalCost(bulk, this[x].cost(), this[x].power);
            this.targetArray[x] += bulk;
        }
    }

    // ФИКС: Добавляем метод оптовой покупки для Автоматизации (если она когда-то будет)
    max_auto(x) {
        if (this.canAfford(x)) {
            let bulk = Math.min(this[x].bulk(), AUTOMATION_UPGRADES.buyable.bulk());
            player.balance.neutral -= totalCost(bulk, this[x].cost(), this[x].power);
            this.targetArray[x] += bulk;
        }
    }
}

class BalanceSingleUpgrade extends UniversalSingleUpgrade {
    constructor(config, layerName, arrayName) {
        super(config, layerName, arrayName);
        this.elementIndex = config.elementIndex;
    }
}

class BalanceSinglesManager extends UniversalSinglesManager {
    constructor(layerName, arrayName, upgradesArray) {
        super(layerName, arrayName, upgradesArray);
        this._keys = [];
        upgradesArray.forEach(upg => {
            this[upg.id] = new BalanceSingleUpgrade(upg, layerName, arrayName);
            this._keys.push(upg.id);
        });
    }

    canAfford(x) { return player.balance.neutral >= this[x].cost() && !this[x].unl(); }
    buy(x) {
        if (this.canAfford(x)) {
            player.balance.neutral -= this[x].cost();
            if (!this[x].unl()) this.targetArray.push(x);
        }
    }
}

class AcceleratorBuyableUpgrade extends UniversalBuyableUpgrade {
    constructor(upg, layerName, arrayName) {
        super(upg, layerName, arrayName);
        
        // "Принудительно" назначаем функции из конфига методами этого экземпляра
        if (typeof upg.min_effect === 'function') {
            this.min_effect = upg.min_effect;
        }
        if (typeof upg.max_effect === 'function') {
            this.max_effect = upg.max_effect;
        }
    }

    cost(x = this.targetArray[this.id]) {
        if (this.id === 5) {
            return 25 * (x + 1);
        }
        return super.cost(x);
    }

    bulk(x, y = this.targetArray[this.id]) {
        if (this.id == 5) {
            x = player.uadders + player.ureducers + player.umultipliers + player.upowers;
        } else {
            // Убедись, что state.currency существует. 
            // Если он ссылается на player, возможно, лучше обращаться к нему напрямую:
            x = player.reflash.currency; 
        }
        return super.bulk(x, y);
    }
}

class AcceleratorManager extends UniversalBuyablesManager {
    constructor(layerName, upgradesArray, arrayName = 'upgrades') {
        super(layerName, upgradesArray, arrayName);
        this._keys = [];
        upgradesArray.forEach(upg => {
            this[upg.id] = new AcceleratorBuyableUpgrade(upg, layerName, arrayName);
            this._keys.push(upg.id);
        });
    }

    canAfford(x) {
        if (x == 5) return totalUtilsAmount() >= this[x].cost();
        return super.canAfford(x);
    }

    buy(x) {
        if (this.canAfford(x)) {
            if (x == 5) {
                this.targetArray[x]++;
            } else {
                super.buy(x);
            }
        }
    }

    max(x) {
        if (this.canAfford(x)) {
            if (x == 5) {
                let bulk = this[x].bulk();
                this.targetArray[x] += bulk;
            } else {
                super.max(x);
            }
        }
    }

    max_auto(x) {
        if (this.canAfford(x)) {
            if (x == 5) {
                let bulk = Math.min(this[x].bulk(), AUTOMATION_UPGRADES.buyable.bulk());
                this.targetArray[x] += bulk;
            } else {
                super.max_auto(x);
            }
        }
    }

    ratio() {
        return Math.min(totalUtilsAmount() / ACCELERATOR[5].cost() * 100, 100)
    }
}

class ComputerBuyableUpgrade extends UniversalBuyableUpgrade {
    constructor(config, layerName, arrayName) {
        super(config, layerName, arrayName);
        this.customConsumation = config.consumation ? config.consumation.bind(this) : () => 1;
        this.customNextEffect = config.next_effect ? config.next_effect.bind(this) : () => 0;
        this.customNextConsumation = config.next_consumation ? config.next_consumation.bind(this) : () => 0;
        this.maxAmount = config.maxAmount;
    }

    consumation(...args) { return this.customConsumation(...args); }
    next_effect(...args) { return this.customNextEffect(...args); }
    next_consumation(...args) { return this.customNextConsumation(...args); }
}

class ComputerManager extends UniversalBuyablesManager {
    constructor(layerName, upgradesArray, arrayName = 'upgrades') {
        super(layerName, upgradesArray, arrayName);
        this._keys = [];
        upgradesArray.forEach(upg => {
            this[upg.id] = new ComputerBuyableUpgrade(upg, layerName, arrayName);
            this._keys.push(upg.id);
        });
    }
    canAfford(x) {
        return this.state.currency >= this[x].cost() && 
        (sumWatt() + this[x].next_consumation() - this[x].consumation()) <= COMPUTER[2].effect() && 
        player.reflash.computer[x] < this[x].maxAmount &&
        player.reflash.computer[x] < COMPUTER[1].effect();
    }

    buy(x) {
        if (this.canAfford(x)) {
            this.state.currency -= this[x].cost(); 
            this.targetArray[x]++;
        }
    }

    disable(x) {
        let el = this[x].element;
        if (el) {
            let isDisabled = !this.canAfford(x);
            
            if (isDisabled) {
                el.classList.add('disabled');
            } else {
                el.classList.remove('disabled');
            }
        }
    }

    sum_watt() {
        let total = 0;
        for (let i = 1; i <= 5; i++) {
            if (i != 2) total += this[i].consumation();
        }
        return total;
    }

    sum_mechanisms() {
        return 4 + 2 * player.reflash.computer[4]
    }
}

// --- КЛАСС АВТОМАТИЗАЦИИ ---

class AutomationTask {
    constructor(type, activateLogic) {
        this.type = type;
        this.customActivate = activateLogic.bind(this);
        this.time = 0;
    }

    get misc() { return AUTOMATION_UPGRADES[this.type]; }

    charge() {
        if (!this.misc.charged) {
            if (Date.now() >= this.time) this.misc.charged = true;
        }
        if (this.misc.charged) this.activate();
    }

    activate() {
        // Если функция вернула true (как в случае с single), она сама обработала таймеры
        if (this.customActivate()) return; 
        
        this.misc.charged = false;
        this.time = this.misc.activateTime();
    }

    start() {
        this.stop(); // На всякий случай очищаем старый интервал
        this.misc.interval = setInterval(() => this.charge(), 50);
        this.time = this.misc.activateTime();
        player.automation.checkbox[this.type] = true;
    }

    stop() {
        if (this.misc.interval) {
            clearInterval(this.misc.interval);
            this.misc.interval = '';
        }
        player.automation.checkbox[this.type] = false;
    }

    restart() {
        // Перезапускаем только если автоматизация сейчас включена (checked)
        if (this.misc.interval !== '') this.start();
    }
}