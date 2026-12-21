function maxOrNo(type) {
    switch (type) {
        case 'coin':
            player.settings.buy_max_activate = !player.settings.buy_max_activate;
            break;
        case 'shard':
            player.settings.shard_buy_max_activate = !player.settings.shard_buy_max_activate;
            break;
        case 'balance':
            player.settings.balance_buy_max_activate = !player.settings.balance_buy_max_activate;
            break;
        case 'breakprestige':
            player.settings.breakprestige_buy_max_activate = !player.settings.breakprestige_buy_max_activate;
            break;
        default:
            break;
    }
}

/**
 * Считает, сколько уровней улучшения можно купить на текущую валюту (поддерживает Decimal любого размера).
 */
function upgradesPurchasableCustom(currentUpgrades, currencyAmount, costPerUpgrade, increaseRate) {
    const cur = toDecimal(currencyAmount);
    const cost = toDecimal(costPerUpgrade);
    const rate = typeof increaseRate === 'number' ? increaseRate : toDecimal(increaseRate).toNumber();

    // Если не хватает даже на 1 уровень — возвращаем 0 (или 1 для отображения базовой цены, если требуется)
    if (cur.lt(cost) || cost.lte(0)) return 0;

    // Если цена не растёт (линейная)
    if (rate <= 1) {
        const count = cur.div(cost).floor().toNumber();
        return Number.isFinite(count) ? Math.max(0, count) : 0;
    }

    // Считаем n по формуле суммы геометрической прогрессии: cost * (rate^n - 1) / (rate - 1) <= cur
    const rateDec = new Decimal(rate);
    const ratio = cur.div(cost).mul(rateDec.sub(1)).add(1);
    let bulk = Math.floor(ratio.log10() / Math.log10(rate));

    if (!Number.isFinite(bulk) || bulk < 1) bulk = 1;

    // Точная корректировка на +-1 уровень через реальную сумму прогрессии (убирает погрешность float логарифмов)
    if (toDecimal(totalCost(bulk, cost, rate)).gt(cur)) {
        bulk = Math.max(0, bulk - 1);
    } else if (toDecimal(totalCost(bulk + 1, cost, rate)).lte(cur)) {
        bulk += 1;
    }

    return bulk;
}

/**
 * Считает суммарную стоимость покупки numUpgrades штук (работает и с Number, и с Decimal > 1e308).
 */
function totalCost(numUpgrades, firstCost, ratio) {
    const isDec = (firstCost instanceof Decimal);
    if (numUpgrades <= 0) return isDec ? new Decimal(0) : 0;
    if (numUpgrades === 1) return firstCost;

    const costDec = toDecimal(firstCost);
    const ratioDec = new Decimal(ratio);

    let totalDec;
    if (ratioDec.lte(1)) {
        totalDec = costDec.mul(numUpgrades);
    } else {
        // firstCost * (ratio^numUpgrades - 1) / (ratio - 1)
        totalDec = costDec.mul(ratioDec.pow(numUpgrades).sub(1)).div(ratioDec.sub(1));
    }

    // Если исходная цена была Decimal или сумма перевалила за 1.79e308 — возвращаем Decimal
    if (isDec || totalDec.gte("1.79e308")) {
        return totalDec;
    }
    return totalDec.toNumber();
}

/**
 * Считает стоимость прокачки от уровня currentUpgrades до totalUpgrades.
 */
function totalCostFromCurrent(currentUpgrades, totalUpgrades, baseCost, ratio) {
    let count = totalUpgrades - currentUpgrades;
    if (count <= 0) return (baseCost instanceof Decimal) ? new Decimal(0) : 0;

    const baseDec = toDecimal(baseCost);
    const currentFirstCost = baseDec.mul(Decimal.pow(ratio, currentUpgrades));
    const res = totalCost(count, currentFirstCost, ratio);

    if (!(baseCost instanceof Decimal) && res instanceof Decimal && res.lt("1.79e308")) {
        return res.toNumber();
    }
    return res;
}

/**
 * Безопасно вычитает стоимость из свойства объекта (поддерживает Decimal и number).
 */
function deductFromState(targetObj, propKey, cost) {
    if (!targetObj || targetObj[propKey] === undefined) return;
    const cur = targetObj[propKey];
    const costDec = (cost instanceof Decimal) ? cost : new Decimal(cost || 0);

    if (cur instanceof Decimal) {
        targetObj[propKey] = Decimal.max(0, cur.sub(costDec));
    } else {
        const res = new Decimal(cur || 0).sub(costDec);
        targetObj[propKey] = Math.max(0, res.toNumber());
    }
}

/**
 * Безопасное сравнение: хватает ли валюты currency на сумму cost.
 */
function checkAffordable(currency, cost) {
    const curDec = (currency instanceof Decimal) ? currency : new Decimal(currency || 0);
    const costDec = (cost instanceof Decimal) ? cost : new Decimal(cost || 0);
    return curDec.gte(costDec);
}


/**
 * Обновление страницы игры после сброса игры.
 */
function reloadPage() { 
    location.reload(); 
    doHardReset(); 
}

/**
 * Обновление страницы игры.
 */
function reloadPage2() { 
    location.reload(); 
}

/**
 * Смена количества оптовой покупки в магазе.
 */
function changeInputValue(arg) {
    player.settings.shop_bulkbuy = arg;
}

/**
 * Включает или отключает(!) восклицательный знак над кнопкой.
 * @param {Array} badgeIds - Массив со знаками, писать в стиле: ['кнопка вкладки (настройки)', 'кнопка подвкладки (сохранение)', 'кнопка действия (экспорт)']
 * @param {Boolean} condition - Условие. Если вызвать с true то значок показывается, если вызвать с false то значок скроется, если он есть.
 */
function toggleBadges(badgeIds, condition) {
    let displayStyle = condition ? 'flex' : 'none';
    
    if (!Array.isArray(badgeIds)) {
        badgeIds = [badgeIds];
    }
    
    badgeIds.forEach(id => {
        let badge = document.getElementById(id);
        if (badge) badge.style.display = displayStyle;
    });
}

/**
 * Функция возвращает ключ в зависимости от того открыт ли Компьютер у игрока или нет.
 * Как использовать: "currency_"+updateBitToByteUI() вернёт currency_byte
 */
function updateBitToByteUI() {
    const isBytes = player.reflash.computer[3] >= 1;
    
    // 1. Меняем текст валюты везде, где в JSON завязаны биты/байты
    // Ищем элементы с определенными ключами или атрибутами
    document.querySelectorAll('[data-i18n="currency_bits"], [data-i18n="currency_bits.bit"], [data-i18n="currency_bits.byte"]').forEach(el => {
        el.textContent = isBytes ? i18next.t('currency_bits.byte') : i18next.t('currency_bits.bit');
    });
    return isBytes ? 'byte' : 'bit'
}

/**
 * Делает updateBitToByteUI() но менее глобально, лишь для 1 значения
 * @param {Number} number - Проверяет число (к примеру стоимость в БИТах), если оно >= 8, то возвращает Байты
 */
function getBitOrByteKey(number) {
    if (number >= 8) {
        return 'currency_bits.byte'; // Вернет "Bytes" / "Байтов"
    }
    return 'currency_bits.bit'; // Вернет "BITs" / "БИТов"
}

/**
 * Функция сбрасывает значения У-телей в зависимости от уровня, и принудительно всё сбрасывает внутри Испытаний, иначе, смотрит 41-44 улучшения Престижа.
 * @param {Number} level - Уровень сброса (1 - сброс У-множителей, 2 - сброс У-силителей, 3 - сброс У-сумматоров, 4 - сброс У-разнителей)
 */
function restoreSavedUtils(level) {
    if (level >= 1) player.umultipliers = 0;
    if (level >= 2) player.upowers = 0;
    if (level >= 3) player.uadders = 0;
    if (level >= 4) player.ureducers = 0;
    
    // Если мы НЕ внутри испытания проходимся по условиям
    if (!checkChallenge_AtAll()) {
        const actions = {
            41: () => { player.umultipliers = Math.max(player.umultipliers, 1) },
            42: () => { player.umultipliers = Math.max(player.umultipliers, 2) },
            43: () => { player.umultipliers = Math.max(player.umultipliers, 3) },
            44: () => { player.umultipliers = Math.max(player.umultipliers, 4); player.upowers = Math.max(player.upowers, 1) },
        };

        [41, 42, 43, 44].forEach(id => {
            if (PRESTIGE_SINGLE_UPGRADES.checkAmount(id)) {
                actions[id]();
            }
        });
    }
}

/**
 * Функция сбрасывает а затем выдаёт стартовые монеты в зависимости от условий
 */
function restoreCoins() {
    player.coin.currency = new Decimal("10");
    if (checkChallenge_AtAll()) return;

    switch (true) {
        case PRESTIGE_SINGLE_UPGRADES.checkAmount(11):
            player.coin.currency = new Decimal("1000");
            break;
        case MILESTONES.has(7):
            player.coin.currency = new Decimal("1e6");
            break;
        case MILESTONES.has(14):
            player.coin.currency = new Decimal("1e9");
            break;
        default:
            break;
    }
}

/**
 * Функция сбрасывает а затем выдаёт стартовые улучшения монет в зависимости от условий
 */
function restoreCoinUpgrades() {
    let keepCoins = PRESTIGE_SINGLE_UPGRADES.checkAmount(21) && !checkChallenge_AtAll();
    for (let i = 1; i <= 5; i++) {
        player.coin.upgrades[i] = keepCoins ? 1 : 0;
    }
    
    if (!MILESTONES.has(9) || checkChallenge_AtAll()) {
        player.coin.singleUpgrades = [];
    }
}

/**
 * Функция сбрасывает все значения в зависимости от уровня сброса
 * @param {Number} level - Уровень сброса (0 - сброс У-теля, 1 - сброс Престижа, 2 - сброс Перепрошивания)
 */
function layerReset(level) { // doForceReset() НО там есть форсированный сброс У-множителя который не должен время сбрасывать. А ещё поменять oReset() на это
    switch (level) {
        case 0:
            // СБРОС МОНЕТ
            restoreCoins()

            // СБРОС УЛУЧШЕНИЙ МОНЕТ
            restoreCoinUpgrades() 
            break
        case 1:
            // СБРОС ВООБЩЕ ВСЕХ УТЕЛЕЙ
            restoreSavedUtils(4); // Уровень 4: Сбрасывает вообще всё!

            // СБРОС МОНЕТ
            restoreCoins()

            // СБРОС УЛУЧШЕНИЙ МОНЕТ
            restoreCoinUpgrades() 

            // СБРОС ОВЕРДРАЙВА С УСЛОВИЯМИ
            if (!ACHS.has(55)) {
                player.overdrive.consumed.type1 = ACHS.has(40) ? Decimal.sqrt(player.overdrive.consumed.type1) : new Decimal(0);
            }

            if (checkChallenge_AtAll()) player.overdrive.consumed.type1 = new Decimal(0)

            // СБРОС ВРЕМЕНИ В ПРЕСТИЖЕ
            player.time.game.prestige.timer = 0;
            player.time.real.prestige.timer = 0;

            player.clicks.prestige = 0

            // СБРОС ТАЙМ ВАРПЕРОВ 
            player.shop.items.used[3] = 0;
            break;
        case 2:
            // СБРОС УТЕЛЕЙ
            player.umultipliers = 0;
            player.upowers = 0;
            player.uadders = 0;
            player.ureducers = 0;

            // СБРОС КЛИКОВ ПРЕСТИЖА
            player.clicks.prestige = 0;

            // СБРОС МОНЕТ И УЛУЧШЕНИЙ МОНЕТ (В ТОМ ЧИСЛЕ И СУПЕРУЛУЧШЕНИЙ)
            player.coin.currency = new Decimal("10");
            player.coin.this_reflash_currency = new Decimal("10");
            for (let i = 1; i <= 5; i++) player.coin.upgrades[i] = 0;
            player.coin.singleUpgrades = [];
            player.coin.superUpgrades = [];

            // СБРОС И СОХРАНЕНИЕ СУПЕРМОНЕТ ЕСЛИ ЕСТЬ ОПРЕДЕЛЕННЫЙ УЗЕЛ В ДРЕВЕ
            const keepSuperCoins = player.supercoin.this_reflash_currency * ALGORITHM_TREE.effect(34)
            player.supercoin.currency = keepSuperCoins
            player.supercoin.this_reflash_currency = keepSuperCoins;
            player.supercoin.spent_currency = 0;
            for (let i = 1; i <= 19; i++) {
                if (SHOP_BUYABLE_UPGRADES.checkHyper(i) == 0) player.shop.upgrades[i] = 0;
            }
            for (let i = 1; i <= 6; i++) {
                player.shop.items.amount[i] = 0;
                player.shop.items.used[i] = 0;
                player.shop.items.timer[i] = 0;
            }

            // СБРОС ПРЕСТИЖНЫХ ВАЛЮТ, УЛУЧШЕНИЙ
            player.prestige.currency = new Decimal(0);
            player.prestige.this_reflash_currency = new Decimal(0);
            player.prestige.broken_currency = new Decimal(0);
            player.prestige.table_resets = 0
            player.prestige.prestigeTable = getPrestigeTable()
            player.prestige.resets = 0;
            player.prestige.table_resets = 0
            player.prestige.prestigeTable = getPrestigeTable()
            player.prestige.upgrades[1] = 0;
            player.prestige.singleUpgrades = [];
            player.prestige.milestones = [];
            for (let i = 1; i <= 5; i++) player.prestige.break.buyables[i] = 0;
            player.prestige.break.singles = [];
            
            // СБРОС ОСКОЛКОВ, УЛУЧШЕНИЙ И ДОСТИЖЕНИЙ ОСКОЛКОВ
            player.shard.currency = 0;
            for (let i = 1; i <= 3; i++) player.shard.upgrades[i] = 0;
            player.shard.singleUpgrades = [];
            player.shard.unlockables = [];
            player.shard.consumed = { click: 0, second: 0, buyables: 0, singles: 0 };
            for (let i = 1; i <= 10; i++) player.shard.achievements[i] = 0;
            player.shard_achievements = []; 

            // СБРОС СУПЕРКРИСТАЛЛОВ И ИХ УЛУЧШЕНИЙ
            player.supercrystal.currency = 0;
            player.supercrystal.total_currency = 0;
            player.supercrystal.spent_currency_on_fortune_upgrades = 0;
            player.supercrystal.consumedShards = 0;
            player.supercrystal.upgrades = [];

            // СБРОС РУН И МИНЕРАЛОВ
            player.rune.currency = 0;
            player.rune.total_currency = 0;
            for (let i = 1; i <= 4; i++) player.minerals[i] = 0;

            // СБРОС ФОРТУНЫ
            player.fortune.tokens = 0;
            player.fortune.total_tokens = 0;
            player.fortune.spent_tokens = 0;
            player.fortune.daily_resets = 15
            player.fortune.converted = { coins: 0, crystals: 0 };
            for (let i = 1; i <= 3; i++) player.fortune.upgrades.buyables[i] = 0;
            player.fortune.upgrades.singles = [];
            for (let i = 1; i <= 12; i++) player.fortune.activatedBoosts[i] = { activated: false, effect: 0, time: 0 };
            player.fortune.activatedBoosts.list = [];

            // СБРОС БАЛАНСА
            player.balance.neutral = 0;
            player.balance.scales_of_balance = 0;
            player.balance.coins = { plus: 0, minus: 0 };
            player.balance.total_coins = { plus: 0, minus: 0 };
            for (let i = 1; i <= 3; i++) player.balance.upgrades.buyables[i] = 0;
            player.balance.upgrades.singles = [];

            // СБРОС ВЫПОЛНЕННЫХ ИСПЫТАНИЙ МОНЕТ
            player.challenge.completed = [];
            player.challenge.activated = 0;
            for (let i = 1; i <= 12; i++) {
                player.challenge.time[i] = getMaxTime();
                if (i === 12) player.challenge.time[i].times_completed = 0;
            }

            // СБРОС ВЫПОЛНЕННЫХ ИСПЫТАНИЙ ПРЕСТИЖА
            player.prestige.challenge.completed = [];
            player.prestige.challenge.activated = 0;
            for (let i = 1; i <= 8; i++) {
                player.prestige.challenge.time[i] = getMaxTime();
            }

            // СБРОС ОВЕРДРАЙВОВ
            player.overdrive.consumed = { type1: new Decimal(0), type2: new Decimal(0), type3: new Decimal(0) };

            // СБРОС АВТОМАТИЗАЦИИ
            const autoTypes = ACHS.has(75) ? [] : ACHS.has(66) ? ['uadder', 'ureducer'] : ['single', 'buyable', 'umultiplier', 'upower', 'prestige', 'uadder', 'ureducer'];
            autoTypes.forEach(type => {
                player.automation.checkbox[type] = false;
                player.automation.upgrades[type] = 0;
                const checkboxId = `auto${type.charAt(0).toUpperCase() + type.slice(1)}${type === 'single' || type === 'buyable' ? 'Upgrade' : ''}Checkbox`
                const checkboxEl = document.getElementById(checkboxId);
                if (checkboxEl) checkboxEl.checked = false;
                if (AUTOMATION[type] && AUTOMATION[type].stop) AUTOMATION[type].stop(); 
            });
            
            // СБРОС ВРЕМЕНИ В СЛОЯХ
            player.time.game.reflash = getZeroTime();
            player.time.game.prestige = getZeroTime();
            player.time.real.reflash = getZeroTime();
            player.time.game.fastestPrestige = getMaxTime();
            player.time.real.fastestPrestige = getMaxTime();

            // СБРОС ВРЕМЕНИ УТЕЛЕЙ
            player.time.umultiplier = 0;
            player.time.upower = 0;
            player.time.uadder = 0;
            player.time.ureducer = 0;

            // ТАК КАК ПРЕСТИЖЕЙ 0 ЧЕКАЕМ И ДЕАКТИВИРУЕМ ЭТАПЫ 
            MILESTONES.checkMilestones()
            checkCompletedChallenges()

            // СБРОС ВРЕМЕНИ В ПЕРЕПРОШИВАНИИ
            // player.time.game.reflash.timer = 0;
            // player.time.real.reflash.timer = 0;
            break;
        default:
            break;
    }
    updateUtilsTitles()
}

/**
 * Функция проверяет наличие NaN значений, если находит его то заменяет на начальное значение.
 */
function checkNaNs() {
    if (isNaN(player.coin.currency)) player.coin.currency = new Decimal("10");
    if (isNaN(player.coin.total_currency)) player.coin.total_currency = new Decimal("10");
    if (isNaN(player.prestige.currency)) { player.prestige.total_currency = new Decimal(0); player.prestige.currency = new Decimal(0); }
    if (isNaN(player.shard.currency) || player.shard.currency < 0) player.shard.currency = 0;

    if (player.supercoin.total_currency > 1e10) {
        player.supercoin.total_currency = player.supercoin.spent_currency + player.supercoin.currency;
    }
}

/**
 * Если игрок не делал Перепрошивания и сохранение старое то всё время и вся валюта становится "валютой текущего Перепроишвания"
 */
function moveReflashVariables() {
    if (player.reflash.total_currency == 0) {
        player.coin.this_reflash_currency = player.coin.total_currency;
        player.supercoin.this_reflash_currency = player.supercoin.total_currency;
        player.prestige.this_reflash_currency = player.prestige.total_currency;
        player.time.game.reflash = player.time.game.total;
        player.time.real.reflash = player.time.real.total;
    }
}

/**
 * Генерация или сброс таблицы с 10 последними престижами
 */
const getPrestigeTable = () => {
    let table = {};
    for (let i = 0; i <= 9; i++) table[i] = { crystals: '', prestiges: '', time: { game: getEmptyTime(), real: getEmptyTime() } };
    return table;
};
/**
 * Генерация или сброс таблицы с 10 последними перепрошиваниями
 */
const getReflashTable = () => {
    let table = {};
    for (let i = 0; i <= 9; i++) table[i] = { currency: '', resets: '', time: { game: getEmptyTime(), real: getEmptyTime() } };
    return table;
};
/**
 * Генерация или сброс времени в испытаниях
 */
const getChallengeTime = () => {
    let table = {};
    for (let i = 1; i <= 11; i++) table[i] = getMaxTime();
    table[12] = { ...getMaxTime(), times_completed: 0 };
    return table;
};
/**
 * Генерация или сброс массива с усилениями фортуны (в том числе активации, времени и эффекта)
 */
const getFortuneBoosts = () => {
    let table = { list: [] };
    for (let i = 1; i <= 12; i++) table[i] = { activated: false, effect: 0, time: 0 };
    return table;
};
/**
 * Генерация или сброс купленных или активированных предметов суперлавки
 */
const getShopItems = () => {
    let amount = {}, used = {}, timer = {};
    for (let i = 1; i <= 6; i++) { amount[i] = 0; used[i] = 0; timer[i] = 0; }
    return { amount, used, timer };
};
/**
 * Генерация пустого объекта для последующего его заполнения (к примеру текст глав, текст помощи)
 */
const generateEmptyObj = (count, hasStart = false) => {
    let obj = hasStart ? { start: '' } : {};
    for (let i = 1; i <= count; i++) obj[i] = '';
    return obj;
};
/**
 * Генерация или сброс автомеханизмов
 */
const getAutoMechanisms = () => {
    let checked = {};
    for (let i = 1; i <= 16; i++) { checked[i] = false; }
    return { checked };
};
/**
 * Генерация или сброс интервалов автомеханизмов
 */
const getAutoMechanisms_2 = () => {
    let interval = {};
    for (let i = 1; i <= 16; i++) { interval[i] = ''; }
    return { interval };
};

/**
 * Чуть упрощенная версия которая затем направляет на ослабление типа DECIMAL.
 * @param {Object} obj - вывод функций подсчёта старта и силы ослабления. Должен быть объектом из 2 переменных.
 * @returns - Возвращает число которое прошло процедуру в softCapDecimal().
 */
const applyDecimalSoftcap = (obj) => {
    const { softcap_start, softcap_power } = obj.softcap();
    return softCapDecimal(obj.W, softcap_start, softcap_power);
};

/**
 * Выполняет ослабление дохода данного ресурса
 * @param {Number} resource - ресурс, доход которого нужно ослабить, к примеру GAIN_COIN_CLICK
 * @param {Number} conditionCount - начало ослабления, к примеру доход 1е25 а старт с 1е20. Оставшиеся 1е5 будут ослаблены.
 * @param {Number} softCapPower - сила ослабления, чем меньше сила, тем больше будет ослабление дохода.
 * @returns Проще говоря: минимум из ресурса или conditionCount + ослабленный ресурс.
 */
function softCap(resource, conditionCount, softCapPower) {
    return resource >= conditionCount ?
    conditionCount * Math.pow(resource / conditionCount, softCapPower) : 
    resource;
}

/**
 * Выполняет ослабление дохода данного ресурса если он типа DECIMAL
 * @param {Number} resource - ресурс, доход которого нужно ослабить, к примеру GAIN_COIN_CLICK
 * @param {Number} conditionCount - начало ослабления, к примеру доход 1е25 а старт с 1е20. Оставшиеся 1е5 будут ослаблены.
 * @param {Number} softCapPower - сила ослабления, чем меньше сила, тем больше будет ослабление дохода.
 * @returns Проще говоря: минимум из ресурса или conditionCount + ослабленный ресурс.
 */
function softCapDecimal(resource, conditionCount, softCapPower) {
    if (resource.gte(conditionCount)) {
        return new Decimal(conditionCount).mul(resource.div(conditionCount).pow(softCapPower));
    }
    return resource;
}

/**
 * Функция конвертирует элемент timer (общее время в секундах) в секунды, минуты и т.д.
 * @param {String} type - тип времени (real/game)
 * @param {String} layer - слой (prestige, total, average, ...)
 */
function convert_time(type, layer) {
    let t = Math.floor(player.time[type][layer].timer); 
    
    player.time[type][layer].seconds = t % 60;
    player.time[type][layer].minutes = Math.floor(t / 60) % 60;
    player.time[type][layer].hours = Math.floor(t / 3600) % 24;
    player.time[type][layer].days = Math.floor(t / 86400);
}

/**
 * Функция берёт указанное число секунд и конвертирует его в секунды, минуты и т.д.
 * @param {Number} time - Количество общего времени в секундах которое нужно конвертировать 
 * @returns {Object} 5 значений: seconds, minutes, hours, days, timer
 */
function convert_time_temp(time) {
    let seconds = time % 60;
    let minutes = (time / 60) % 60;
    let hours = (time / 3600) % 24;
    let days = time / 86400;
    let timer = time
    return { seconds, minutes, hours, days, timer };
}

function toDecimal(value) {
    return (value instanceof Decimal) ? value : new Decimal(value || 0);
}

// Универсальный биндинг кнопок удержания (прощайте 30 строк копипасты!)
function bindHoldButton(elId, startFn, stopFn) {
    const el = document.getElementById(elId);
    if (!el) return;
    ['mousedown', 'touchstart'].forEach(evt => el.addEventListener(evt, startFn, {passive: true}));
    ['mouseup', 'mouseleave', 'touchend', 'touchcancel'].forEach(evt => el.addEventListener(evt, stopFn, {passive: true}));
}

/**
 * Функция вызывает всплывающий текст типа "+10" поверх event.
 * @param {Event} event - без понятия немножко что это, ивент какой-то.
 * @param {String} text - текст, который будет отображаться.
 * @param {Boolean} isCrit - булевая переменная которая красит текст в красный если он критический.
 * @param {String} cssClass - название класса стиля основного текста для отображения (типа "supercoin").
 * @returns 
 */
function spawnFloatingText(e, text, isCrit, type, cssClass) {
    if (player.cosmetics.fonts.current === 'option11') return 0;

    const evt = e || window.event;
    const x = (evt && evt.clientX !== undefined) ? evt.clientX : window.innerWidth / 2;
    const y = (evt && evt.clientY !== undefined) ? evt.clientY : window.innerHeight / 2;

    const el = document.createElement('div');
    el.classList.add('floatingText');

    // Небольшой разброс вокруг курсора, чуть выше него
    el.style.left = `${x + randomNumber(-25, 25)}px`;
    el.style.top  = `${y - 30 + randomNumber(-15, 15)}px`;

    const resolvedClass = isCrit
        ? (type === 'super' ? 'supercriticalText' : 'criticalText')
        : cssClass;
    if (resolvedClass) el.classList.add(resolvedClass);

    el.textContent = text;
    document.body.appendChild(el);

    requestAnimationFrame(() => {
        el.classList.add('show');
        setTimeout(() => {
            el.classList.replace('show', 'hide');
            setTimeout(() => el.remove(), 300);
        }, 500);
    });
}

function convertToDecimals() {
    player.coin.currency = toDecimal(player.coin.currency)
    player.coin.total_currency = toDecimal(player.coin.total_currency)
    player.coin.this_reflash_currency = toDecimal(player.coin.this_reflash_currency)

    player.prestige.currency = toDecimal(player.prestige.currency)
    player.prestige.total_currency = toDecimal(player.prestige.total_currency)
    player.prestige.this_reflash_currency = toDecimal(player.prestige.this_reflash_currency)
    player.prestige.broken_currency = toDecimal(player.prestige.broken_currency)

    player.overdrive.consumed.type1 = toDecimal(player.overdrive.consumed.type1)
    player.overdrive.consumed.type2 = toDecimal(player.overdrive.consumed.type2)
}

// function separateTooltipGeneration() {
//     const tooltipElementIds = ['bitsCount'];
//     tooltipElementIds.forEach(id => {
//         const el = document.getElementById(id);
//         const tooltip = document.getElementById('tooltip-' + id);
//         if (!el || !tooltip) return;
//         const popperInstance = Popper.createPopper(el, tooltip, { 
//             modifiers: [{ name: 'offset', options: { offset: [0, 8] } }], 
//             placement: 'bottom' 
//         });
//         ['mouseenter', 'focus'].forEach(evt => {
//             el.addEventListener(evt, () => { 
//                 tooltip.setAttribute('data-show', ''); 
//                 popperInstance.update(); 
//             });
//         });
//         ['mouseleave', 'blur'].forEach(evt => {
//             el.addEventListener(evt, () => {
//                 tooltip.removeAttribute('data-show');
//             });
//         });
//     });
// }  

// function nextShopPage(direction) {
//     const isRight = direction === 'right';
//     firstShopRow.style.display = isRight ? 'none' : 'flex';
//     secondShopRow.style.display = isRight ? 'none' : 'flex';
//     rightShopArrowDiv.style.display = isRight ? 'none' : 'flex';
//     firstItemRow.style.display = isRight ? 'flex' : 'none';
//     secondItemRow.style.display = isRight ? 'flex' : 'none';
//     leftShopArrowDiv.style.display = isRight ? 'flex' : 'none';
//     shoppingDiv.style.borderRadius = isRight ? '0px 0px 5px 0px' : '0px 0px 0px 5px';
// }

// COIN_BUYABLE_UPGRADES.checkAmount(1) => эта функция по идее подсчитывает количетсов улучшений (писать вместо player.coin.upgrades)
// COIN_SINGLE_UPGRADES.checkAmount(11) => эта функция по идее чекает купили ли улучшение или нет

function shakeScreen(duration = 400) {
    if (!player.settings.shake) return 0
    const target = document.getElementById('wholeGame');
    if (!target) return;

    target.classList.remove('shake-effect');
    void target.offsetWidth; 
    target.style.animationDuration = `${duration}ms`;
    target.classList.add('shake-effect');

    clearTimeout(target._shakeTimer);
    target._shakeTimer = setTimeout(() => {
        target.classList.remove('shake-effect');
    }, duration);
}

function scaledLogCost(baseLog, stepLog, x, { capLog = null, mode = 'none', mult = 1, step = 0, maxMult = 1e6 } = {}) {
    if (x <= 0) return baseLog;

    const factor = (n) => {
        if (mode === 'linear') return Math.min(mult + step * n, maxMult);
        if (mode === 'exp')    return Math.min(mult * Math.pow(step || 1, n), maxMult);
        if (mode === 'pow')    return Math.min(mult * Math.pow(n + 1, step || 1), maxMult);
        return mult;
    };

    if (capLog == null || stepLog <= 0) {
        return baseLog + x * stepLog * factor(x);
    }

    const capLevel = Math.floor((capLog - baseLog) / stepLog);
    if (x <= capLevel) return baseLog + x * stepLog;

    const over = x - capLevel;
    return (baseLog + capLevel * stepLog) + over * stepLog * factor(over);
}

function bulkByLogCost(costLogFn, currency, level, maxSteps = 1e6) {
    const curDec = (typeof toDecimal === 'function') ? toDecimal(currency) : new Decimal(currency);
    const curLog = curDec.lte(0) ? -Infinity : Number(curDec.log10());

    if (!Number.isFinite(curLog) || costLogFn(level) > curLog) return 0;

    let lo = 0, hi = 1;
    while (hi < maxSteps && costLogFn(level + hi) <= curLog) {
        lo = hi;
        hi *= 2;
    }
    hi = Math.min(hi, maxSteps);

    while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (costLogFn(level + mid) <= curLog) lo = mid;
        else hi = mid - 1;
    }

    return lo + 1;
}

function totalLogCost(costLogFn, level, bulk) {
    if (bulk <= 0) return new Decimal(0);
    let maxLog = -Infinity;
    for (let i = 0; i < bulk; i++) {
        const l = costLogFn(level + i);
        if (l > maxLog) maxLog = l;
    }
    return Decimal.pow(10, maxLog);
}