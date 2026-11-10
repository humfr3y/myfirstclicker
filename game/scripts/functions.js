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
 * Считает, сколько уровней улучшения можно купить на текущую валюту.
 * (Параметр currentUpgrades оставлен для совместимости с вызовами в classes.js)
 */
function upgradesPurchasableCustom(currentUpgrades, currencyAmount, costPerUpgrade, increaseRate) {
    if (currencyAmount < costPerUpgrade || costPerUpgrade <= 0) return 1; // Возвращаем 1 для отображения [+1] в UI
    if (increaseRate <= 1) return Math.floor(currencyAmount / costPerUpgrade);

    // Считаем отношение (currency * (rate - 1) / cost) безопасно, чтобы не пробить 1.79e308
    let ratio = (currencyAmount / costPerUpgrade) * (increaseRate - 1);
    if (!isFinite(ratio)) return 0;

    // Math.log1p(x) считает ln(1 + x), а +1e-12 защищает от бага 2.9999999999999996 -> 2
    let bulk = Math.floor((Math.log1p(ratio) / Math.log(increaseRate)) + 1e-12);

    return isFinite(bulk) ? Math.max(bulk, 1) : 0;
}

/**
 * Считает суммарную стоимость покупки numUpgrades штук.
 */
function totalCost(numUpgrades, firstCost, ratio) {
    if (numUpgrades <= 0) return 0;
    if (numUpgrades === 1) return firstCost;
    if (ratio === 1) return firstCost * numUpgrades;

    let cost = firstCost * ((Math.pow(ratio, numUpgrades) - 1) / (ratio - 1));
    return isFinite(cost) ? cost : 1.79e308;
}

/**
 * Считает стоимость прокачки от уровня currentUpgrades до totalUpgrades
 * без вычитания гигантских чисел (через сдвиг стартовой цены).
 */
function totalCostFromCurrent(currentUpgrades, totalUpgrades, baseCost, ratio) {
    let count = totalUpgrades - currentUpgrades;
    if (count <= 0) return 0;
    let currentFirstCost = baseCost * Math.pow(ratio, currentUpgrades);
    return totalCost(count, currentFirstCost, ratio);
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
    const isComputerUnlocked = player && player.reflash && player.reflash.computer && player.reflash.computer[3] >= 1;
    
    if (isComputerUnlocked && number >= 8) {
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

        if (PRESTIGE_SINGLE_UPGRADES.checkAmount(id) && actions[id]) {
            actions[id]();
        }
    }
}

/**
 * Функция сбрасывает а затем выдаёт стартовые монеты в зависимости от условий
 */
function restoreCoins() {
    player.coin.currency = 10;
    if (checkChallenge_AtAll()) return;

    switch (true) {
        case PRESTIGE_SINGLE_UPGRADES.checkAmount(11):
            player.coin.currency = 1000;
            break;
        case MILESTONES.has(7):
            player.coin.currency = 1e6;
            break;
        case MILESTONES.has(14):
            player.coin.currency = 1e9;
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
        player.coin.upgrades(i) = keepCoins ? 1 : 0;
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
                player.overdrive.consumed.type1 = ACHS.has(40) ? Math.sqrt(player.overdrive.consumed.type1) : 0;
            }

            // СБРОС ВРЕМЕНИ В ПРЕСТИЖЕ
            player.time.game.prestige.timer = 0;
            player.time.real.prestige.timer = 0;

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
            player.coin.currency = 10;
            player.coin.this_reflash_currency = 10;
            for (let i = 1; i <= 5; i++) player.coin.upgrades(i) = 0;
            player.coin.singleUpgrades = [];
            player.coin.superUpgrades = [];

            // СБРОС И СОХРАНЕНИЕ СУПЕРМОНЕТ ЕСЛИ ЕСТЬ ОПРЕДЕЛЕННЫЙ УЗЕЛ В ДРЕВЕ
            const keepSuperCoins = player.supercoin.this_reflash_currency * ALGORITHM_TREE.effect(8)
            player.supercoin.currency = keepSuperCoins
            player.supercoin.this_reflash_currency = keepSuperCoins;
            player.supercoin.spent_currency = 0;
            for (let i = 1; i <= 19; i++) player.shop.upgrades[i] = 0;
            for (let i = 1; i <= 6; i++) {
                player.shop.items.amount[i] = 0;
                player.shop.items.used[i] = 0;
                player.shop.items.timer[i] = 0;
            }

            // СБРОС ПРЕСТИЖНЫХ ВАЛЮТ, УЛУЧШЕНИЙ
            player.prestige.currency = 0;
            player.prestige.this_reflash_currency = 0;
            player.prestige.broken_currency = 0;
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
            SUPERCRYSTAL_UPGRADES.checkAmount = [];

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
            player.overdrive.consumed = { type1: 0, type2: 0, type3: 0 };

            // СБРОС АВТОМАТИЗАЦИИ
            const autoTypes = ACHS.has(75) ? [] : ACHS.has(66) ? ['uadder', 'ureducer'] : ['single', 'buyable', 'umultiplier', 'upower', 'prestige', 'uadder', 'ureducer'];
            autoTypes.forEach(type => {
                player.automation.checkbox[type] = false;
                player.automation.upgrades[type] = 0;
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

            // СБРОС ВРЕМЕНИ В ПЕРЕПРОШИВАНИИ
            // player.time.game.reflash.timer = 0;
            // player.time.real.reflash.timer = 0;
            break;
        default:
            break;
    }
}

/**
 * Функция проверяет наличие NaN значений, если находит его то заменяет на начальное значение.
 */
function checkNaNs() {
    if (isNaN(player.coin.currency)) player.coin.currency = 10;
    if (isNaN(player.coin.total_currency) || player.coin.total_currency < 0) player.coin.total_currency = 10;
    if (isNaN(player.prestige.currency)) { player.prestige.total_currency = 0; player.prestige.currency = 0; }
    if (isNaN(player.shard.currency) || player.shard.currency < 0) player.shard.currency = 0;

    if (player.supercoin.total_currency > 1e7) {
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
function spawnFloatingText(e, text, isCrit, cssClass) {
    if (player.cosmetics.fonts.current === 'option11') { return 0 }
    const evt = e || window.event;

    const x = (evt && evt.clientX !== undefined) ? evt.clientX : window.innerWidth / 2;
    const y = (evt && evt.clientY !== undefined) ? evt.clientY : window.innerHeight / 2;

    const el = document.createElement('div');
    el.classList.add("floatingText")
    el.style.left = (x - 50 - randomNumber(-30, 30)) + "px";
    el.style.top = (y - 20 - randomNumber(-30, 30)) + "px";
    el.classList.add(isCrit ? 'criticalText' : cssClass);
    el.innerHTML = text;
    document.body.appendChild(el);
    setTimeout(() => {
        el.classList.add('show');
        setTimeout(() => {
            el.classList.replace('show', 'hide');
            setTimeout(() => el.remove(), 300);
        }, 0);
    }, 0);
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