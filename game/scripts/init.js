/* =========================================================================== \
                                -= ACHIEVEMENTS =-
\ =========================================================================== */

function initAchievements() {
    const list = document.getElementById('achievementsList');
    const rows = [
        { id: 'firstAchievementRow', start: 11, end: 20 },
        { id: 'secondAchievementRow', start: 21, end: 30 },
        { id: 'thirdAchievementRow', start: 31, end: 40 },
        { id: 'fourthAchievementRow', start: 41, end: 50 },
        { id: 'fifthAchievementRow', start: 51, end: 60 },
        { id: 'sixthAchievementRow', start: 61, end: 70 },
        { id: 'seventhAchievementRow', start: 71, end: 80 }
    ];

    list.innerHTML = '';

    rows.forEach(row => {
        let rowHTML = `<div id="${row.id}" class="achRow">`;
        
        for (let i = row.start; i <= row.end; i++) {
            rowHTML += `
                <div id="ach${i}" class="ach">
                    <span id="achName${i}" class="achievementName"></span>
                </div>
                <div id="tooltip-ach${i}" class="tooltip" role="tooltip">
                    <span id="tooltipAch${i}" class="tooltipAch"></span>
                    <div class="arrow" data-popper-arrow></div>
                </div>
            `;
        }
        
        rowHTML += `</div>`;
        list.insertAdjacentHTML('beforeend', rowHTML);
    });
    for (let i = 11; i <= 80; i++) {
        const el = document.getElementById(`ach${i}`);
        if (el) el.style.backgroundImage = `url("./assets/images/icons/achievements/ach${i}.jpg")`;
    }
}

function renderSavedAchievements() {
    // 1. Красим уже полученные ачивки
    player.achievements.forEach(id => {
        let element = document.getElementsByClassName("ach")[id - 11];
        if (element) element.classList.add("completed", "completedBorder");
    });

    // 2. Красим уже собранные ряды
    player.achievement_rows.forEach(r => {
        let element2 = document.getElementsByClassName("achRow")[r - 1];
        if (element2) element2.classList.add("completed");
    });
}

/* =========================================================================== \
                                    -= LORE =-
\ =========================================================================== */

function renderSavedLore() {
    const allChapters = document.querySelectorAll(".left-lore-chapter, .right-lore-chapter");
    
    allChapters.forEach(btn => {
        const match = btn.getAttribute("onclick").match(/\[(\d+)\]/);
        const id = match ? parseInt(match[1]) : null;

        if (id !== null && player.settings.loreBoolean.includes(id)) {
            btn.classList.add("unlockedChapter");
        }
        let key = Math.max(...player.settings.loreBoolean)

        switch (true) {
            case (key >= 21):
                document.getElementsByClassName("rightLoreTitle")[2].style.display = "block";
            case (key >= 17):
                document.getElementsByClassName("leftLoreTitle")[2].style.display = "block";
            case (key >= 13):
                document.getElementsByClassName("rightLoreTitle")[1].style.display = "block";
            case (key >= 9):
                document.getElementsByClassName("leftLoreTitle")[1].style.display = "block";
            case (key >= 5):
                document.getElementsByClassName("rightLoreTitle")[0].style.display = "block";
            case (key >= 1):
                document.getElementsByClassName("leftLoreTitle")[0].style.display = "block";
                break;
            default:
                break;
        }
    });
    let maxPage = Math.ceil(Math.max(...player.settings.loreBoolean) / 8)
    if (maxPage > 1) document.getElementsByClassName("right-arrow")[0].style.display = "block";
}

/* =========================================================================== \
                                -= CHALLENGE =-
\ =========================================================================== */

function checkCompletedChallenges() {
    for (let i = 1; i <= 12; i++) {
        if (comCh(i)) window[`challenge${i}Start`].style.backgroundColor = '#09b909';
            else window[`challenge${i}Start`].style.backgroundColor = '';
        if (i < 9) {
            if (comPch(i)) window[`pChallenge${i}Start`].style.backgroundColor = '#09b909';
            else window[`pChallenge${i}Start`].style.backgroundColor = ''
        } 
    }
}

/* =========================================================================== \
                                -= ALGO TREE =-
\ =========================================================================== */

function initAlgoTree() {
    if (!player.reflash.algo) player.reflash.algo = [];
    const grid = document.getElementById('treeGrid');
    const grid2 = document.getElementById('treeGrid2');
    const container = document.getElementById('treeContainer');
    if (!grid) return;
    
    grid.innerHTML = '';
    grid2.innerHTML = '';

    // Берем данные из UPGS
    ALGORITHM_TREE.tree.forEach(node => {
        let btn = document.createElement('button');
        let div = document.createElement('div')
        btn.id = 'algoNode_' + node.id;
        btn.className = 'treeNode text little';

        div.id = 'algoNodeGhost_' + node.id;
        div.className = 'treeNodeGhost';
        
        btn.style.gridRow = node.row;
        div.style.gridRow = node.row;
        if (node.id === 11) {
            btn.style.gridColumn = '2 / 4';
            div.style.gridColumn = '2 / 4';
        }
        else {
            btn.style.gridColumn = node.col;
            div.style.gridColumn = node.col;
        }

        div.textContent = i18next.t('upg_algo_cpu_req', { cpu_lvl: node.cpu_req })

        btn.onclick = () => ALGORITHM_TREE.buy(node.id); 
        grid.appendChild(btn);
        grid2.appendChild(div)
    });

    if (container) treeObserver.observe(container);
    ALGORITHM_TREE.updateStates(); // Инициализация цветов
    if (player.reflash.respecTree) document.getElementById('respecTree').classList.add('active')
    else document.getElementById('respecTree').classList.remove('active')
}

function drawTreeLines() {
    const svg = document.getElementById('treeLines');
    const container = document.getElementById('treeContainer');
    if (!svg || !container) return;

    svg.innerHTML = ''; 
    const containerRect = container.getBoundingClientRect();

    // Берем данные из UPGS!
    ALGORITHM_TREE.tree.forEach(node => {
        // Проверяем кастомную переменную draw (массив ID родителей для отрисовки линий)
        if (!node.draw || !Array.isArray(node.draw) || node.draw.length === 0) return;

        const childBtn = document.getElementById('algoNode_' + node.id);
        if (!childBtn) return;
        const childRect = childBtn.getBoundingClientRect();

        const x2 = childRect.left - containerRect.left + container.scrollLeft + (childRect.width / 2);
        const y2 = childRect.top - containerRect.top + container.scrollTop + (childRect.height / 2);

        node.draw.forEach(parentId => {
            const parentBtn = document.getElementById('algoNode_' + parentId);
            if (!parentBtn) return;
            const parentRect = parentBtn.getBoundingClientRect();

            const x1 = parentRect.left - containerRect.left + container.scrollLeft + (parentRect.width / 2);
            const y1 = parentRect.top - containerRect.top + container.scrollTop + (parentRect.height / 2);

            let line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.id = `algoLine_${parentId}_${node.id}`; // Уникальный ID линии для закраски
            line.setAttribute('x1', x1);
            line.setAttribute('y1', y1);
            line.setAttribute('x2', x2);
            line.setAttribute('y2', y2);
            line.setAttribute('stroke-width', '20'); 
            svg.appendChild(line);
        });
    });
    
    if (ALGORITHM_TREE) {
        ALGORITHM_TREE.updateStates();
    }
}

/* =========================================================================== \
                                -= SAVE =-
\ =========================================================================== */

/**
 * Выгружает текст на кнопках слотов сохранений.
 */
function changeSaveSlotsText() {
    for (let i = 0; i < 5; i++) {
        let savedDataStr = localStorage.getItem(getSaveKey(i+1));
        let savedObj = savedDataStr ? JSON.parse(savedDataStr) : null;
        
        let coins = savedObj ? Number(savedObj.coin.currency) : 10;
        let crystals = savedObj ? Number(savedObj.prestige.currency) : 0;
        let bits = savedObj ? Number(savedObj.reflash.currency) : 0;
        let amount = bits >= 1 
        ? bits : crystals >= 1 
        ? crystals : coins;
        let isReflash = false
        if (amount === bits) isReflash = true
        document.getElementsByClassName('save_coin_amount')[i].textContent = formatNumber(amount, 'boost', null, isReflash);
        switch (amount) {
          case bits:
            document.getElementsByClassName('saveCurrency')[i].textContent = i18next.t('save_slots.currency.2', {ref_cur: i18next.t(getBitOrByteKey(amount))})
            break;
          case crystals:
            document.getElementsByClassName('saveCurrency')[i].textContent = i18next.t('save_slots.currency.1')
            break;
          case coins:
            document.getElementsByClassName('saveCurrency')[i].textContent = i18next.t('save_slots.currency.0')
            break;
          default:
            break;
        }

        let nameSpan = document.getElementById(`saveName${i+1}`);
        if (nameSpan) {
            let customName = (savedObj && savedObj.saveName) ? savedObj.saveName : '';
            nameSpan.textContent = customName !== '' ? customName : i18next.t(`save${i+1}`);
        }
    }
}

/**
 * Функция для конвертации старых сохранений, в 1.1.1 некоторые Постоянные улучшения суперлавки перешли в Покупаемые
 * Поэтому они как-бы сжимаются и новые улучшения занимают места старых.
 */
function convert_permanentUpgrades() {
    if (player.settings.version >= 111) return;

    let temp_object = player.shop.permanentUpgrades

    let array = [1, 3, 4, 11], array_perm = [2, 5, 6, 7, 8, 9, 10, 12]

    for (let i = 1; i <= 12; i++) {
        if (i == 1 || i == 3 || i == 4 || i == 11) {
            let array_num = array.indexOf(i)+1
            player.shop.upgrades[15+array_num] = temp_object[i]
        }
        else {
            let array_num = array_perm.indexOf(i)+1
            player.shop.permanentUpgrades[array_num] = temp_object[i]
        }
    }

    for (let i = 9; i <= 12; i++) {
        player.shop.permanentUpgrades[i] = 0
    } 

    player.settings.version = 111
}

function removeProgressBarGoals() {
  if (player.settings.version >= 1200) return;

  player.progressBarGoals = [0]

  player.settings.version = 1200
}

let newData = {};

/**
 * Конвертер древних сохранений чуть ли не с 0.9.
 */
function convert_save() {
    let savedStr = localStorage.getItem('datasaving');
    if (!savedStr) return;
    
    console.log('CONVERTING OLD SAVE FORMAT...');
    let p = JSON.parse(savedStr); 

    // Базовый скелет
    newData = {
        clicks: { real: 0, simulated: 0, critical: 0, prestige: 0 },
        achievements: [], achievement_rows: [], shard_achievements: [],
        progressBarGoals: [0], umultipliers: 0, upowers: 0, uadders: 0, ureducers: 0,
        coin: { upgrades: {1:0, 2:0, 3:0, 4:0, 5:0}, singleUpgrades: [], superUpgrades: [0], currency: 10, total_currency: 10 },
        supercoin: { currency: 0, total_currency: 0, spent_currency: 0 },
        prestige: { upgrades: {1:0, 2:0}, singleUpgrades: [], break: { buyables: {1:0, 2:0, 3:0, 4:0, 5:0}, singles: [] }, milestones: [], currency: 0, total_currency: 0, broken_currency: 0, resets: 0, prestigeTable: {}, table_resets: 1 },
        shard: { upgrades: {1:0, 2:0, 3:0}, singleUpgrades: [], currency: 0, unlockables: [], consumed: { click: 0, second: 0, buyables: 0, singles: 0 }, achievements: {1:0, 2:0, 3:0, 4:0, 5:0, 6:0, 7:0, 8:0, 9:0, 10:0} },
        shop: { upgrades: {1:0, 2:0, 3:0, 4:0, 5:0, 6:0, 7:0}, permanentUpgrades: {1:0, 2:0, 3:0, 4:0, 5:0, 6:0, 7:0}, special: [], items: { amount: {1:0, 2:0, 3:0, 4:0, 5:0, 6:0}, used: {1:0, 2:0, 3:0, 4:0, 5:0, 6:0} } },
        supercrystal: { upgrades: [0], currency: 0, total_currency: 0, consumedShards: 0 },
        rune: { currency: 0, total_currency: 0 },
        minerals: { 1: 0, 2: 0, 3: 0 },
        time: { savedTime: Date.now(), currentTime: 0, game: { total: {timer:0}, prestige: {timer:0}, fastestPrestige: {timer:1e69}, average: {} }, real: { total: {timer:0}, prestige: {timer:0}, fastestPrestige: {timer:1e69}, daily: {timer:0}, average: {} }, next_daily: 0, umultiplier: 0, upower: 0, uadder: 0, ureducer: 0 },
        challenge: { completed: [], activated: 0, time: {} },
        tabs: { main: [], settings_sub: [], clicker_sub: [], info_sub: [], prestige_sub: [], multi_breakdown_sub: [] },
        settings: { currentLanguage: 'en', auto_save: true, mutedAudio: false, shop_bulkbuy: 1, minerals_bulkbuy: 1, font: 'option1', notation: 'option1', buy_max_activate: false, shard_buy_max_activate: false, breakprestige_buy_max_activate: false, modernization_activated: false, loreBoolean: [], event: { spiritual: false, triplePower: false }, whichPrestigeMode: 'time', autosave_interval: 30000, offline: true },
        automation: { checkbox: { single: false, buyable: false, umultiplier: false, upower: false, prestige: false }, setIntervals: {}, upgrades: { single: 0, buyable: 0, umultiplier: 0, upower: 0, prestige: 0, uadder: 0 }, conditions: { umultiplier: 0, upower: { time: 0, x_of_umulti: 0 }, prestige: { time: 3600, coins: 1e15, prestige: 10000, crystals: 1e50 }, uadder: { time: 0, x_of_upower: 0 } } },
        got_daily_reward: false,
        code: { activated: [] },
        overdrive: { consumed: { type1: 0, type2: 0 } },
        offline_gain: { time: 0, coin: 0, supercoin: 0, crystal: 0, prestige: 0, shard: 0 }
    };

    // Генерируем 10 пустых слотов для таблицы престижа и 12 челленджей
    for(let i=0; i<10; i++) newData.prestige.prestigeTable[i] = { crystals: '', prestiges: '', time: { game: {timer:''}, real: {timer:''} } };
    for(let i=1; i<=12; i++) newData.challenge.time[i] = { timer: 99999 };

    // --- ФУНКЦИИ-ПОМОЩНИКИ ДЛЯ ПЕРЕНОСА ДАННЫХ ---
    const transfer = (oldKey, obj, newKey) => { if (p[oldKey] !== undefined) obj[newKey] = p[oldKey]; };
    const transferArr = (oldKey, arr, val) => { if (p[oldKey] === 1 && !arr.includes(val)) arr.push(val); };
    const prefixes = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth'];

    // Перенос покупок Buyables
    for (let i = 0; i < 5; i++) transfer(`${prefixes[i]}Buyable_amount`, newData.coin.upgrades, i+1);
    for (let i = 0; i < 2; i++) transfer(`${prefixes[i]}PrestigeBuyable_amount`, newData.prestige.upgrades, i+1);
    for (let i = 0; i < 3; i++) transfer(`${prefixes[i]}ShardBuyable_amount`, newData.shard.upgrades, i+1);
    for (let i = 0; i < 5; i++) transfer(`${prefixes[i]}ShopBuyable_amount`, newData.shop.upgrades, i+1);
    for (let i = 5; i < 7; i++) transfer(`${prefixes[i]}ShopBuyable_amount`, newData.shop.permanentUpgrades, i-4);

    // Перенос синглов монет
    const coinSingleIds = [11, 12, 13, 14, 15, 21, 22, 23, 24, 25];
    for (let i = 0; i < 10; i++) transferArr(`${prefixes[i]}Single_amount`, newData.coin.singleUpgrades, coinSingleIds[i]);

    // Перенос синглов престижа
    const presSingleIds = [11, 12, 13, 14, 21, 22, 23, 24, 31, 32, 33, 34, 41, 42, 43, 44];
    for (let i = 0; i < 16; i++) transferArr(`${prefixes[i]}PrestigeSingle_amount`, newData.prestige.singleUpgrades, presSingleIds[i]);

    // Перенос синглов осколков
    const shardSingleIds = [11, 12, 13, 21, 22, 23];
    for (let i = 0; i < 6; i++) transferArr(`${prefixes[i]}ShardSingle_amount`, newData.shard.singleUpgrades, shardSingleIds[i]);

    // Магазин (вещи)
    for (let i = 0; i < 4; i++) {
        transfer(`${prefixes[i]}ShopItem_used`, newData.shop.items.used, i+1);
        transfer(`${prefixes[i]}ShopItem_amount`, newData.shop.items.amount, i+1);
    }

    // Прочие данные
    transfer('gameTimer', newData.time.game.total, 'timer');
    transfer('gameTimer', newData.time.real.total, 'timer');
    transfer('lastOnlineTime', newData.time, 'savedTime');
    transfer('money', newData.coin, 'currency');
    transfer('optionValue', newData.settings, 'font');
    transfer('overdriveType1_consumed', newData.overdrive.consumed, 'type1');
    transfer('prestigeCount', newData.prestige, 'resets');
    transfer('prestigeTimer', newData.time.real.prestige, 'timer');
    transfer('prestigeTimer', newData.time.game.prestige, 'timer');
    transfer('shards', newData.shard, 'currency');
    
    transfer('shardUnlockablePerSecond_consumedShards', newData.shard.consumed, 'second');
    transfer('shardUnlockableClick_consumedShards', newData.shard.consumed, 'click');
    transfer('shardUnlockableSingles_consumedShards', newData.shard.consumed, 'singles');
    transfer('shardUnlockableBuyables_consumedShards', newData.shard.consumed, 'buyables');

    if (newData.shard.consumed.second >= 1000) transferArr('shardUnlockablePerSecond_consumedShards', newData.shard.unlockables, 1);
    if (newData.shard.consumed.click >= 1000) transferArr('shardUnlockableClick_consumedShards', newData.shard.unlockables, 2);
    if (newData.shard.consumed.buyables >= 10000) transferArr('shardUnlockableBuyables_consumedShards', newData.shard.unlockables, 3);
    if (newData.shard.consumed.singles >= 100000) transferArr('shardUnlockableSingles_consumedShards', newData.shard.unlockables, 4);

    transfer('spentSuperCoins', newData.supercoin, 'spent_currency');
    transfer('superCoins', newData.supercoin, 'currency');
    transfer('totalSuperCoins', newData.supercoin, 'total_currency');
    transfer('total', newData.coin, 'total_currency');
    transfer('totalCrystals', newData.prestige, 'total_currency');
    transfer('umultiplierTimer', newData.time, 'umultiplier');
    transfer('upowerTimer', newData.time, 'upower');
    transfer('umultipliercount', newData, 'umultipliers');
    transfer('upowercount', newData, 'upowers');

    let challenge = p.challengeCompleted ? JSON.parse(p.challengeCompleted) : [];
    for (let i = 0; i < 12; i++) if (challenge[i]) newData.challenge.completed.push(i+1);

    localStorage.removeItem('datasaving');
}

/* =========================================================================== \
                                -= OFFLINE GAIN =-
\ =========================================================================== */

/**
 * Обкатка оффлайн дохода, если он включен. Иначе только обкатка ежедневной награды.
 */
function initOfflineGain() {
    // Генерация ежедневной награды и запись для дальнейшего прибавления к супермонетам
    player.offline_gain.daily = generateDailyReward();
    if (!player.settings.offline) return
    // Оффлайн прогресс. Я так понимаю эти переменные нужны чтобы позже прибавить к ориг значениям 
    // или показать в виде текста
    // GAIN.offline_gain();
    player.offline_gain.time = calculateOfflineTime().realTime;
    const pgt = calculateOfflineTime().gameTime;
    player.offline_gain.coin = GAIN_COIN_SECOND.offline(pgt);
    player.offline_gain.supercoin = GAIN_SUPERCOIN.offline(pgt);
    player.offline_gain.crystal = PRESTIGE_SINGLE_UPGRADES.checkAmount(34) ? GAIN_PRESTIGE_CRYSTALS.offline(pgt) : 0;
    player.offline_gain.prestige = MILESTONES.has(16) ? GAIN_PRESTIGE_RESETS.offline(pgt) : 0;
    player.offline_gain.shard = SHARD_UNLOCKABLES.checkUnlockable(1) ? GAIN_SHARD_SECOND.offline(pgt) : 0;
    player.offline_gain.neutral = FORTUNE_SINGLE_UPGRADES.checkAmount(31) ? GAIN_BALANCE_NEUTRAL.offline(pgt) : 0;
    player.offline_gain.sob = BALANCE_SINGLE_UPGRADES.checkAmount(23) && GAIN_BALANCE_SCALES.effect() ? GAIN_BALANCE_SCALES.offline(pgt) : 0;
}
/**
 * Инициализация окна оффлайн дохода
 */
function initOfflineWindow() {
    initOfflineGain()
    const offlineGainTitle = getID('offlineGainTitle')
    offlineGainTitle.innerHTML = i18next.t('offlineGainTitle');   
    const offlineShowGain = getID('offlineShowGain')
    player.offline_gain.time == null ? offlineShowGain.innerHTML = '' :
    offlineShowGain.innerHTML = i18next.t('offlineGain', {
        timeDifference: formatOfflineTime(player.offline_gain.time),
        
        moneyTemp: formatNumber(player.offline_gain.coin), 
        superCoinsTemp: formatNumber(player.offline_gain.supercoin), 
        crystals: ACHS.has(22) ? i18next.t('offlineCrystalsTempText', {
            crystals: formatNumber(player.offline_gain.crystal, 'floor')
        }) : '', 
        prestiges: MILESTONES.has(16) ? i18next.t('offlinePrestigesTempText', {
            prestiges: formatNumber(player.offline_gain.prestige, 'floor')
        }) : '',
        shards: SHARD_UNLOCKABLES.checkUnlockable(1) ? i18next.t('offlineShardsTempText', {
            shards: formatNumber(player.offline_gain.shard)
        }) : '',
        neutral: FORTUNE_SINGLE_UPGRADES.checkAmount(31) ? i18next.t('offlineNeutralTempText', {
            neutral: formatNumber(player.offline_gain.neutral)
        }) : '',
        sob: BALANCE_SINGLE_UPGRADES.checkAmount(23) && GAIN_BALANCE_SCALES.effect() ? i18next.t('offlineSOBTempText', {
            sob: formatNumber(player.offline_gain.sob, 'power', 4)
        }) : '',
    });

}

/* =========================================================================== \
                                -= UI =-
\ =========================================================================== */

/**
 * Инициализация знаков восклицания над кнопками и стартового окна.
 */
function initBadges() {
    if (!player.got_daily_reward) {
        setTimeout(() => notify(text.notification.dailyRewardRestart, 'mediumspringgreen'), 5000);
        toggleBadges(['badge-settings', 'badge-misc', 'badge-daily'], !player.got_daily_reward);
    }

    if (!player.got_export_reward) {
        toggleBadges(['badge-settings', 'badge-save', 'badge-export'], !player.got_export_reward);
    }

    if ((player.coin.total_currency).lte(10)) {
        // openWindow('welcome', false);
        toggleBadges(['badge-settings-1', 'badge-misc-1', 'badge-h2p'], !player.checked.h2p);
    }
    else if (player.settings.offline) showOfflineGain()
}

/**
 * Универсальный инициализатор тултипов, выбирает все классы и на их основе создаёт одинаковые тултипы.
 */
function initTooltips() {
    const tooltipElements = document.querySelectorAll('.ach, .shopButton, .mineral, .coinUpgradeButton, .acceleratorUpgrade, .eventTreasure, .computerComponentContainer');
    tooltipElements.forEach(el => {
        const tooltip = document.getElementById('tooltip-' + el.id);
        if (!tooltip) return;
        const popperInstance = Popper.createPopper(el, tooltip, { modifiers: [{ name: 'offset', options: { offset: [0, 8] } }], placement: 'top' });
        
        ['mouseenter', 'focus'].forEach(evt => el.addEventListener(evt, () => { tooltip.setAttribute('data-show', ''); popperInstance.update(); }));
        ['mouseleave', 'blur'].forEach(evt => el.addEventListener(evt, () => tooltip.removeAttribute('data-show')));
    });
}

function initHyperTooltips() {
    const tooltipElements = document.querySelectorAll('.hyperchargeButton');
    tooltipElements.forEach(el => {
        const tooltip = document.getElementById('tooltip-' + el.id + '_hyper');
        if (!tooltip) return;
        const popperInstance = Popper.createPopper(el, tooltip, { modifiers: [{ name: 'offset', options: { offset: [0, 8] } }], placement: 'top' });
        
        ['mouseenter', 'focus'].forEach(evt => el.addEventListener(evt, () => { tooltip.setAttribute('data-show', ''); popperInstance.update(); }));
        ['mouseleave', 'blur'].forEach(evt => el.addEventListener(evt, () => tooltip.removeAttribute('data-show')));
    });
}



/* =========================================================================== \
                                -= AUTOMATION =-
\ =========================================================================== */

/**
 * Инициализация значений для инпутов (к примеру настроек автоматизации)
 */
function initInputValues() {
    switchFont(player.cosmetics.fonts.current);

    document.getElementById('changeFont').value = player.cosmetics.fonts.current
    document.getElementById('changeCoinIcon').value = player.cosmetics.coins.current
    document.getElementById('changeNotation').value = player.settings.notation
    document.getElementById('autosaveTimerSlider').value = player.settings.autosave_interval
    document.getElementById('mineralsBulkInput').value = player.settings.minerals_bulkbuy

    document.getElementById('musicVolumeSlider').value = player.settings.musicVolume * 100
    document.getElementById('sfxVolumeSlider').value = player.settings.sfxVolume * 100

    const pac = player.automation.conditions

    document.getElementById('autoUmultiInput').value = pac.umultiplier;
    document.getElementById('autoUpowerInput').value = pac.upower.time;
    document.getElementById('autoUpowerInput2').value = pac.upower.x_of_umulti;
    document.getElementById('autoUadderInput').value = pac.uadder.time;
    document.getElementById('autoUadderInput2').value = pac.uadder.x_of_upower;
    document.getElementById('autoUreducerInput').value = pac.ureducer.time;
    document.getElementById('autoUreducerInput2').value = pac.ureducer.x_of_uadder;

    const pamc = player.automation.mechanism_conditions

    document.getElementById('autoBPCInput').value = pamc[12].presets[pamc[12].preset][0];
    document.getElementById('autoBMCInput').value = pamc[12].presets[pamc[12].preset][1];
    document.getElementById('autoBCPrestigesInput').value = pamc[12].change_preset_per_x_prestiges;

    document.getElementById('autoFortuneBoostsInput').value = pamc[13].tokens;

    for (let i = 1; i <= 4; i++) {
        document.getElementById(`mineralInput${i}`).value = pamc[14].presets[pamc[14].preset].amount_to_buy[i]
    }
    document.getElementById('autoMineralsPrestigesInput').value = pamc[14].change_preset_per_x_prestiges;

    for (let i = 1; i <= 6; i++) {
        document.getElementById(`itemInput${i}`).value = pamc[15].presets[pamc[15].preset].amount_to_buy[i];
    }
    document.getElementById('autoItemsPrestigesInput').value = pamc[15].change_preset_per_x_prestiges;
}

function initAutomation() {
    const pac = player.automation.conditions;
    const getPrestigeMode = () => player.settings.whichPrestigeMode || 'coins';

    const autoPInput = getID('autoPrestigeInput');
    if (autoPInput) autoPInput.value = pac.prestige[getPrestigeMode()];

    ['single', 'buyable', 'umultiplier', 'upower', 'prestige', 'uadder', 'ureducer'].forEach(type => {
        const cap = type.charAt(0).toUpperCase() + type.slice(1);
        const suffix = (type === 'single' || type === 'buyable') ? 'Upgrade' : '';
        const cb = getID(`auto${cap}${suffix}Checkbox`);
        if (!cb) return;

        cb.checked = Boolean(player.automation.checkbox[type]);
        cb.addEventListener('change', e => e.target.checked ? AUTOMATION[type].start() : AUTOMATION[type].stop());
        if (cb.checked) AUTOMATION[type].start();
    });

    const inputsConfig = [
        ['autoPrestigeInput', 'prestige', v => {
            const mode = getPrestigeMode();
            pac.prestige[mode] = (mode === 'coins' || mode === 'crystals') ? (Number(v) || 0) : (parseFloat(v) || 0);
        }],
        ['autoUmultiInput',    'umultiplier', v => pac.umultiplier = parseFloat(v) || 0],
        ['autoUpowerInput',    'upower',      v => pac.upower.time = parseFloat(v) || 0],
        ['autoUpowerInput2',   'upower',      v => pac.upower.x_of_umulti = parseFloat(v) || 0],
        ['autoUadderInput',    'uadder',      v => pac.uadder.time = parseFloat(v) || 0],
        ['autoUadderInput2',   'uadder',      v => pac.uadder.x_of_upower = parseFloat(v) || 0],
        ['autoUreducerInput',  'ureducer',    v => pac.ureducer.time = parseFloat(v) || 0],
        ['autoUreducerInput2', 'ureducer',    v => pac.ureducer.x_of_uadder = parseFloat(v) || 0]
    ];

    inputsConfig.forEach(([id, task, save]) => {
        const el = getID(id);
        if (!el) return;
        el.addEventListener('blur', () => {
            save(el.value);
            AUTOMATION[task].restart();
        });
    });

    const respecCb = getID('respecItemsCheckbox');
    if (respecCb && player.automation.mechanism_conditions?.[15]) {
        respecCb.checked = Boolean(player.automation.mechanism_conditions[15].respec_after_changing_preset);
        respecCb.addEventListener('change', e => player.automation.mechanism_conditions[15].respec_after_changing_preset = e.target.checked);
    }
}

/**
 * Инициализация порядков в Автомеханизмах Минералов и Предметов.
 */
function loadMineralOrder() {
    const orderContainer = document.getElementById('orderContainer');
    const poolContainer = document.getElementById('poolContainer');
    const allItems = Array.from(document.querySelectorAll('.mineral-item'));
    allItems.forEach(item => {
        poolContainer.appendChild(item);
    });
    const savedOrder = player.automation.mechanism_conditions[14].presets[player.automation.mechanism_conditions[14].preset].order;
    savedOrder.forEach(id => {
        const item = allItems.find(el => parseInt(el.getAttribute('data-id')) === id);
        if (item) {
            orderContainer.appendChild(item);
        }
    });
    document.getElementById('mineralPresetName').textContent = player.automation.mechanism_conditions[14].preset
    updateMineralOrderArray();
    
    const orderContainer2 = document.getElementById('itemOrderContainer');
    const poolContainer2 = document.getElementById('itemPoolContainer');
    const allItems2 = Array.from(document.querySelectorAll('.item-item'));
    allItems2.forEach(item => {
        poolContainer2.appendChild(item);
    });
    const savedOrder2 = player.automation.mechanism_conditions[15].presets[player.automation.mechanism_conditions[15].preset].order;
    savedOrder2.forEach(id => {
        const item = allItems2.find(el => parseInt(el.getAttribute('data-item-id')) === id);
        if (item) {
            orderContainer2.appendChild(item);
        }
    });
    document.getElementById('itemPresetName').textContent = player.automation.mechanism_conditions[15].preset
    updateItemOrderArray();
}

/* =========================================================================== \
                            -= OBJECT GENERATION =-
\ =========================================================================== */

const ELS = {
    automationUpgradesArray: document.getElementsByClassName('automationUpgrade'),
    verDesc: document.getElementById("versionDescription"),
    chapTitle: document.getElementById("chapterTitle"),
    chapDesc: document.getElementById("chapterDescription"),
    helpDesc: document.getElementById("helpDescription"),
    mediaQuery: window.matchMedia('screen and (max-width: 600px)'),
    isAch60Opened: false,
    page: 1,
    shopPage: 1,
    selectedShopTab: 0,
    auto_mechanisms: getAutoMechanisms_2()
};

const text = {
    optionValue: "option1",
    broken_crystals: { gain: 0, broken_crystals: 0 },
    daily: { true: '', false: '' },
    whichPrestigeMode: 'time',
    multiBreakdown: Array(12).fill(''),
    itemNames: Array(6).fill(''),
    notification: {
        lore: '', load: '', save: '', export: '', import: '', hard: '', achievement: '', dailyRewardRestart: '',
        used_item: '', dont_have_item: '', limit_item: '', limit_item_2: '', challenge_item: '', total_limit_item: '',
        reflash: {
            copy: '',
            paste: '',
            reset: '',
            save: '',
            import: ''
        },
        digitalization: {
            daily: '',
            weekly: '',
        }
    },
    window: { hard: '', NaN: '' },
    automation: { prestige_req: '', coin_req: '', time_req: '', crystal_req: '' },
    code: {
        rewards: Array(5).fill(''),
        reward: '', used_code: '', wrong_code: '', true_code: '', name_of_code: ''
    },
    changelog: {
        start: '', "0.0":'', "0.1":'', "0.2":'', "0.3":'', "0.4":'', "0.5":'', "0.5.1":'', "0.6":'', "0.7":'', "0.7.1":'', "0.8":'',
        "0.8.0.1":'', "0.9":'', "0.9.1":'', "0.9.2":'', "0.10":'', "0.10.1":'', "0.11":'', "0.11.1":'', "0.12":'', "0.12.1": '', "0.13": '', "0.14": '', "0.15": '', "0.15.x": "", "1.0": "", "1.0.x": "", "1.1": "", "1.2": "", "1.2.x": ""
    },
    // Генерируем повторяющиеся тексты с помощью функции
    chapter: generateEmptyObj(23, true),
    chapterTitle: generateEmptyObj(23, true),
    helpTitle: generateEmptyObj(28, true),
    help: generateEmptyObj(28, true),
    empty: '',
    talk: {
        1: { //MrSuper
            name: '',
            progress: {
                1: 0,
                2: 0
            },
            stages: {
                1: {
                    condition: () => true,
                    replies:[]
                },
                2: {
                    condition: () => player.prestige.resets >= 1 || player.reflash.resets >= 1,
                    replies: []
                },
                3: {
                    condition: () => BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(25) || player.reflash.resets >= 1,
                    replies: []
                },
                4: {
                    condition: () => player.fortune.total_tokens >= 1 || player.reflash.resets >= 1,
                    replies: []
                },
                5: {
                    condition: () => player.reflash.resets >= 1,
                    replies: []
                }
            }
        },
        2: { //player
            name: '',
            progress: {
                1: 0,
                2: 0
            },
            stages: {
                1: {
                    condition: () => true,
                    replies: []
                },
                2: {
                    condition: () => true,
                    replies: []
                },
                3: {
                    condition: () => true,
                    replies: []
                },
                4: {
                    condition: () => true,
                    replies: []
                },
                5: {
                    condition: () => true,
                    replies: []
                },
                6: {
                    condition: () => true,
                    replies: []
                },
            }
        },
        3: { //evil
          name: '',
            progress: {
                1: 0,
                2: 0
            },
            stages: {
                1: {
                    condition: () => true,
                    replies: []
                },
            },
            effectClass: `evil`
          }
    },
    isLast: false,
    isTyping: false
};

const _X84HTR34U98 = {
  codes: {
    values: ['umultiplier', 'upower', 'timemachine', 'hardmachine', 'sorry'],
    rewards: {
      1: () => {
        player.shop.items.amount[1] += 2
      },
      2: () => {
        player.shop.items.amount[2] += 1
      },
      3: () => {
        player.shop.items.amount[3] += 5
      },
      4: () => {
        player.shop.items.amount[3] += 10
      },
      5: () => {
        player.digital.currency += 25
        player.digital.total_currency += 25
      },
    },
    give_reward(code) {
      if (player.secret.activated_codes.includes(code) || !this.values.includes(code)) return 0;
      let index = this.values.indexOf(code) + 1
      player.secret.activated_codes.push(code)
      this.rewards[index]()
    }
  },
  commands: {
    values: ["root", "administrator", "sudo rm -rf", "windows", "linux", "templeos", "digitalization", "digital god", "supercoins", "hypercoins", "break_eternity.js", "sudo pacman -syu", "player", "ssh player@Digital-World-42"],
    rewards: [15, 25, 35, 15, 20, 40, 20, 20, 15, 15, 35, 45, 15, 60],
    give_reward(text) {
      if (player.secret.activated_commands.includes(text) || !this.values.includes(text)) return 0;
      let index = this.values.indexOf(text)
      player.digital.currency += this.rewards[index]
      player.digital.total_currency += this.rewards[index]
      player.secret.activated_commands.push(text)
    }
  }
}

/* =========================================================================== \
                            -= SELECTORS GENERATION =-
\ =========================================================================== */

const NOTATIONS = [
  { label: 'Standard', i18n: 'notationStandard' },
  { label: 'Scientific', i18n: 'notationScientific' },
  { label: 'Engineer', i18n: 'notationEngineer' },
  { label: 'Logarithmic', i18n: 'notationLogarithmic' },
  { label: 'True', i18n: 'notationTrue' },
  { label: 'Empty', i18n: 'notationEmpty' },
  { label: 'Letter', i18n: 'notationLetter' }
];

function initNotationSelect() {
  const select = document.getElementById('changeNotation');
  if (!select) return;

  select.innerHTML = NOTATIONS.map((n, idx) => 
    `<option value="option${idx + 1}" class="notaSelector" data-i18n="${n.i18n}">${n.label}</option>`
  ).join('');

  if (player?.settings?.notation) {
    select.value = player.settings.notation;
  }
}

const SETTINGS_SELECTS_CONFIG = {
  changeFont: {
    className: 'fontSelector',
    options: [
      'Poly',
      'Serif',
      'Impact',
      'Courier',
      'Verdana',
      'System-Ui',
      'PAPYRUS',
      'Comic Sans',
      'Monospace (English)',
      'Swkeys (English)',
      'Empty',
      'Minecraft',
      'Dragonball (English)',
      '8-bit',
      'chest'
    ]
  },
  changeProgressBar: {
    className: 'progressBarSelector',
    options: [
      'Green',
      'Coin',
      'Prestige',
      'Forest green',
      'Fortune',
      'Black-and-white',
      'DIGITALIZATION',
      'Virus',
      'Arrow',
      'Fancy settings colors',
      'Neon',
      'Shard'
    ]
  },
  changeTheme: {
    className: 'themeSelector',
    options: [
      'Digital God',
      'Antimatter',
      'OLED'
    ]
  },
  changeCoinIcon: {
    className: 'coinSelector',
    options: [
      'Alpha-coin',
      'Pixel coin',
      'Old Coin' 
    ]
  },
  changeBackground: {
    className: 'backgroundSelector',
    options: [
      'Default',
      'Old background'
    ]
  }
};

function initSettingsSelects() {
  for (const [selectId, data] of Object.entries(SETTINGS_SELECTS_CONFIG)) {
    const select = document.getElementById(selectId);
    if (!select) continue;

    select.innerHTML = data.options.map((name, index) => {
      const val = `option${index + 1}`;
      return `<option value="${val}" class="${data.className}">${name}</option>`;
    }).join('');
  }
}

const UTILS_TITLES_CONFIG = {
    umultiplier: {
        amount: () => player.umultipliers,
        nameKey: 'layer_umulti_name',
        s1: () => 20 + BREAKPRESTIGE_SINGLE_UPGRADES[24].effect(),
        s2: () => 80 + BREAKPRESTIGE_SINGLE_UPGRADES[24].effect()
    },
    upower: {
        amount: () => player.upowers,
        nameKey: 'layer_upower_name',
        s1: () => 10,
        s2: () => 25
    },
    uadder: {
        amount: () => player.uadders,
        nameKey: 'layer_uadder_name',
        s1: () => 10,
        s2: () => 50
    },
    ureducer: {
        amount: () => player.ureducers,
        nameKey: 'layer_ureducer_name',
        s1: () => 10,
        s2: () => 40
    }
};

function updateUtilsTitles() {
    for (const [key, cfg] of Object.entries(UTILS_TITLES_CONFIG)) {
        const el = elements_utils[key];
        if (!el) continue;

        const amt = cfg.amount();
        const baseName = i18next.t(cfg.nameKey);

        if (amt >= cfg.s2()) {
            el.textContent = `${i18next.t('scaling_words.2')} ${baseName}`;
        } else if (amt >= cfg.s1()) {
            el.textContent = `${i18next.t('scaling_words.1')} ${baseName}`;
        } else {
            el.textContent = baseName;
        }
    }
}

function renderBuyableUpgradesGrid(cfg) {
    const container = document.getElementById(cfg.containerId);
    if (!container) return;

    const btnPfx = cfg.btnPrefix;
    const valPfx = cfg.valPrefix;

    container.innerHTML = cfg.upgrades.map((u, idx) => {
        const id = u.id ?? (idx + 1);

        if (cfg.customCardRender) {
        return cfg.customCardRender(u, id);
        }

        const sign = u.sign ?? 'x';
        const unit = u.unit ?? '';

    let effectHtml = u.customEffect 
      ? u.customEffect 
      : `<span data-i18n="word_currently">Currently:</span> ${sign}<span id="${valPfx}${id}_effect">0</span>${unit}<span id="${valPfx}${id}_super"></span><br>`;

    const superViewHtml = cfg.hasSuper ? `
      <div id="${btnPfx}${id}_super_view" style="display: none;">
        <ut data-i18n="${cfg.i18nPrefix}${id}_sname"></ut><br>
        <span data-i18n="${cfg.i18nPrefix}${id}_sdesc"></span>
        <span id="${btnPfx}${id}_scost_cont"><br><span data-i18n="word_cost">Cost:</span> <span id="${btnPfx}${id}_scost">0</span> <span data-i18n="currency_supercoins">supercoins</span></span>
      </div>
    ` : '';

    const normalWrapperOpen = cfg.hasSuper ? `<div id="${btnPfx}${id}_normal_view">` : '';
    const normalWrapperClose = cfg.hasSuper ? `</div>` : '';

    const freeHtml = u.hasFree ? `<span id="${valPfx}${id}_free"></span>` : '';
    const baseHtml = u.base ? `<span id="${valPfx}${id}_base">${u.base}</span><br>` : '';

    const tooltipHtml = cfg.hasSuper ? `
      <div id="tooltip-${btnPfx}${id}" class="tooltip tooltipUpgrade" role="tooltip" style="opacity: 0">
        <span data-i18n="tt_coin_b${id}"></span><span id="${valPfx}${id}_tt">0</span>
        <div class="arrow" data-popper-arrow></div>
      </div>
    ` : '';

    return `
      <button id="${btnPfx}${id}" class="upgrade ${cfg.btnClass || ''}">
        ${normalWrapperOpen}
          <ut data-i18n="${cfg.i18nPrefix}${id}_name"></ut> 
          (<span id="${valPfx}${id}_amount">0</span>${freeHtml}) 
          [+<span id="${valPfx}${id}_bulk">1</span>]<br>
          <span data-i18n="${cfg.i18nPrefix}${id}_desc"></span><br>
          ${baseHtml}
          ${effectHtml}
          <span data-i18n="word_cost">Cost:</span> 
          <span id="${valPfx}${id}_cost">0</span> 
          <span data-i18n="${cfg.currencyI18n}">${cfg.currencyFallback}</span>
        ${normalWrapperClose}
        ${superViewHtml}
      </button>
      ${tooltipHtml}
    `;
  }).join('');
}

/**
 * Универсальный генератор одиночных улучшений (Singles)
 */
function renderSingleUpgradesGrid(cfg) {
  const container = document.getElementById(cfg.containerId);
  if (!container) return;

  const startNum = cfg.startNum ?? 1;

  container.innerHTML = cfg.upgrades.map((u, idx) => {
    const num = startNum + idx;
    const btnId = `${cfg.btnPrefix}${num}`;
    const costPfx = cfg.costPrefix ?? cfg.btnPrefix;

    if (cfg.customCardRender) {
      return cfg.customCardRender(u, num);
    }

    const sign = u.sign ?? u.effectSign ?? '';
    const unit = u.unit ?? '';
    
    let effectHtml = '';
    if (sign) {
      effectHtml = `<span id="${btnId}_cap_text" data-i18n="word_currently">Currently:</span> ${sign}<span id="${costPfx}${num}_effect">0</span>${unit}<span id="${btnId}_super"></span><br>`;
    } else if (u.customEffect) {
      effectHtml = u.customEffect;
    }

    const superViewHtml = cfg.hasSuper ? `
      <div id="${btnId}_super_view" style="display: none;">
        <ut data-i18n="${cfg.i18nPrefix}${num}_sname"></ut><br>
        <span data-i18n="${cfg.i18nPrefix}${num}_sdesc"></span>
        <span id="${btnId}_scost_cont"><br><span data-i18n="word_cost">Cost:</span> <span id="${btnId}_scost">0</span> <span data-i18n="currency_supercoins">supercoins</span></span>
      </div>
    ` : '';

    const normalWrapperOpen = cfg.hasSuper ? `<div id="${btnId}_normal_view">` : '';
    const normalWrapperClose = cfg.hasSuper ? `</div>` : '';

    const tooltipHtml = cfg.hasSuper ? `
      <div id="tooltip-${btnId}" class="tooltip tooltipUpgrade" role="tooltip" style="opacity: 0">
        <span data-i18n="tt_coin_s${num}"></span><span id="${btnId}_tt"></span>
        <div class="arrow" data-popper-arrow></div>
      </div>
    ` : '';

    const clickAttr = cfg.buyHandler ? `onclick="${cfg.buyHandler}(${u.buyArg})"` : '';

    return `
      <button ${clickAttr} id="${btnId}" class="upgrade ${cfg.btnClass || ''}">
        ${normalWrapperOpen}
          <ut data-i18n="${cfg.i18nPrefix}${num}_name"></ut><br>
          <span data-i18n="${cfg.i18nPrefix}${num}_desc"></span><br>
          ${effectHtml}
          <span id="${costPfx}${num}_cost_cont">
            <span data-i18n="word_cost">Cost:</span> 
            <span id="${costPfx}${num}_cost">0</span> 
            <span data-i18n="${cfg.currencyI18n}">${cfg.currencyFallback}</span>
          </span>
        ${normalWrapperClose}
        ${superViewHtml}
      </button>
      ${tooltipHtml}
    `;
  }).join('');
}

const UPGRADES_CONFIGS = {
    // 1. Монеты: Buyables
    coinBuyables: {
        containerId: 'buyableUpgrades',
        btnPrefix: 'buyableU',
        valPrefix: 'buyableU',
        btnClass: 'buyableButton coinUpgradeButton',
        i18nPrefix: 'upg_coin_b',
        currencyI18n: 'currency_acoins',
        currencyFallback: 'α-coins',
        hasSuper: true,
        upgrades: [
            { id: 1, sign: '+', hasFree: true },
            { id: 2, sign: '+', unit: '%', hasFree: true },
            { id: 3, sign: 'x' },
            { id: 4, sign: 'x', base: '1.05', hasFree: true },
            { id: 5, sign: '+' }
        ]
    },

    // 2. Монеты: Singles
    coinSingles: {
        containerId: 'singleUpgrades',
        btnPrefix: 'singleU',
        costPrefix: 'singleU',
        btnClass: 'singleButton coinUpgradeButton',
        i18nPrefix: 'upg_coin_s',
        currencyI18n: 'currency_acoins',
        currencyFallback: 'α-coins',
        hasSuper: true,
        upgrades: [
            { sign: 'x' }, { sign: 'x' }, { sign: 'x' }, { sign: 'x' }, { sign: 'x' },
            { sign: 'x' }, { sign: 'x' }, { sign: 'x' }, { sign: '^' }, { sign: '^' }
        ]
    },
    prestigeSingles: {
        containerId: 'prestigeSingleUpgrades',
        btnPrefix: 'pSingleU',
        costPrefix: 'pSingleU',
        btnClass: 'prestigeUpgradeButton',
        i18nPrefix: 'upg_pres_s',
        currencyI18n: 'currency_crystals',
        currencyFallback: 'crystals',
        upgrades: [
            { buyArg: 11 }, { buyArg: 12, sign: '^' }, { buyArg: 13 }, { buyArg: 14 },
            { buyArg: 21 }, { buyArg: 22 }, { buyArg: 23 }, { buyArg: 24 },
            { 
                buyArg: 31, 
                customEffect: `<span data-i18n="upg_pres_s9_desc_1">Start Prestiges with x</span><span id="pSingleU9_multi">10</span><span data-i18n="upg_pres_s9_desc_2"> α-coin gain, which decreases over </span><span id="pSingleU9_time">5</span><span data-i18n="upg_pres_s9_desc_3"> minutes</span><br>`
            },
            { buyArg: 32, sign: 'x' }, { buyArg: 33 }, { buyArg: 34 },
            { buyArg: 41 }, { buyArg: 42 }, { buyArg: 43 }, { buyArg: 44 }
        ]
    },
    // 4. Осколки: Buyables
    shardBuyables: {
        containerId: 'shardBuyables',
        btnPrefix: 'shBuyableU',
        valPrefix: 'shb',
        btnClass: 'shardUpgradeButton',
        i18nPrefix: 'upg_shard_b',
        currencyI18n: 'currency_shards',
        currencyFallback: 'shards',
        upgrades: [
            { id: 1, sign: 'x' },
            { id: 2, sign: 'x' },
            { 
                id: 3,
                customEffect: `<span data-i18n="word_currently">Currently:</span> x<span id="shb3_eff1">1</span> <span data-i18n="upg_shard_b3_desc2">for min and x</span><span id="shb3_eff2">1</span> <span data-i18n="upg_shard_b3_desc3">for max</span><br>` 
            }
        ]
    },

    // 5. Осколки: Singles
    shardSingles: {
        containerId: 'shardSingles',
        btnPrefix: 'shSingleU',
        costPrefix: 'shs',
        btnClass: 'shardUpgradeButton',
        i18nPrefix: 'upg_shard_s',
        currencyI18n: 'currency_shards',
        currencyFallback: 'shards',
        upgrades: [
            { buyArg: 11, sign: 'x' }, { buyArg: 12, sign: 'x' }, { buyArg: 13, sign: '/' },
            { buyArg: 21, sign: 'x' }, { buyArg: 22, sign: '^' }, { buyArg: 23, sign: 'x' }
        ]
    },

    // 6. Суперкристаллы: Singles
    superCrystalSingles: {
        containerId: 'superCrystalUpgrades',
        btnPrefix: 'sCSingleU',
        costPrefix: 'scs',
        btnClass: 'supercrystalUpgradeButton',
        i18nPrefix: 'upg_sc_s',
        currencyI18n: 'currency_supercrystals',
        currencyFallback: 'supercrystals',
        upgrades: [
            { buyArg: 11 }, { buyArg: 12 }, { buyArg: 13 },
            { buyArg: 21 }, { buyArg: 22 }, { buyArg: 23 },
            { buyArg: 31 }, { buyArg: 32 }, { buyArg: 33, sign: 'x' }
        ]
    },

    breakPrestigeBuyables: {
        containerId: 'breakPBuyables',
        btnPrefix: 'breakPBuyableU',
        valPrefix: 'bpb',
        btnClass: 'breakPrestigeUpgradeButton',
        i18nPrefix: 'upg_bp_b',
        currencyI18n: 'currency_crystals',
        currencyFallback: 'crystals',
        upgrades: [
            { id: 1, sign: '+' }, { id: 2, sign: '+', unit: '%' }, { id: 3, sign: 'x' }, { id: 4, sign: '/' }, { id: 5, sign: '+' }
        ]
    },

    // 8. Суперпрестиж: Singles Ряд 1
    breakPrestigeSingles1: {
        containerId: 'breakPSingles1',
        btnPrefix: 'breakPSingleU',
        costPrefix: 'bps',
        btnClass: 'breakPrestigeUpgradeButton',
        i18nPrefix: 'upg_bp_s',
        currencyI18n: 'currency_crystals',
        currencyFallback: 'crystals',
        startNum: 1,
        upgrades: [
            { buyArg: 11, sign: 'x' }, { buyArg: 12, sign: 'x' }, { buyArg: 13, sign: 'x' },
            { buyArg: 14, sign: '+' }, { buyArg: 15, sign: '+' }
        ]
    },

    // 9. Суперпрестиж: Singles Ряд 2
    breakPrestigeSingles2: {
        containerId: 'breakPSingles2',
        btnPrefix: 'breakPSingleU',
        costPrefix: 'bps',
        btnClass: 'breakPrestigeUpgradeButton',
        i18nPrefix: 'upg_bp_s',
        currencyI18n: 'currency_crystals',
        currencyFallback: 'crystals',
        startNum: 6,
        upgrades: [
            { buyArg: 21, sign: 'x' }, { buyArg: 22, sign: 'x' }, { buyArg: 23, sign: 'x' }, { buyArg: 24, sign: '+' }
        ]
    },

    // 10. Фортуна: Buyables
    fortuneBuyables: {
        containerId: 'fortuneBuyables',
        btnPrefix: 'fortuneBuyableU',
        valPrefix: 'fbb',
        btnClass: 'fortuneUpgradeButton',
        i18nPrefix: 'fb_buy',
        currencyI18n: 'currency_supercrystals',
        currencyFallback: 'supercrystals',
        upgrades: [
            { id: 1, sign: '+', unit: '%' },
            { id: 2, sign: '+', unit: '%' },
            { id: 3, sign: 'x' }
        ]
    },

    // 11. Фортуна: Singles
    fortuneSingles: {
        containerId: 'fortuneSingles',
        btnPrefix: 'fortuneSingleU',
        costPrefix: 'fsb',
        btnClass: 'fortuneUpgradeButton',
        i18nPrefix: 'fs',
        upgrades: [
            { buyArg: 11 }, { buyArg: 12 }, { buyArg: 13 },
            { buyArg: 21 }, { buyArg: 22 }, { buyArg: 23 },
            { buyArg: 31 }, { buyArg: 32 }, { buyArg: 33 }
        ],
        customCardRender: (u, num) => `
        <button id="fortuneSingleU${num}" class="upgrade fortuneUpgradeButton">
            <ut data-i18n="fs_name_${u.buyArg}"></ut><br>
            <span data-i18n="fs_desc_${u.buyArg}"></span>
            <span id="fsb_req_cont_${u.buyArg}"><br>
            <span data-i18n="word_requirement">Requirement:</span> 
            <span id="fsb_cost_${u.buyArg}">0</span> 
            <span data-i18n="word_total_sc">Total Supercrystals</span>
            </span>
        </button>
        `
    },

    // 12. Баланс: Buyables
    balanceBuyables: {
        containerId: 'balanceBuyables',
        btnPrefix: 'balanceBuyableU',
        valPrefix: 'bb',
        effPrefix: 'bal_b',
        costPrefix: 'bal_b',
        btnClass: 'balanceUpgradeButton',
        i18nPrefix: 'bal_buy',
        currencyI18n: 'currency_neutral',
        currencyFallback: 'neutral',
        upgrades: [
            { id: 1, sign: '+', unit: '%' },
            { id: 2, sign: '-', unit: '%' },
            { id: 3, sign: '+', unit: '%' }
        ]
    },

    // 13. Баланс: Singles
    balanceSingles: {
        containerId: 'balanceSingles',
        btnPrefix: 'balanceSingleU',
        costPrefix: 'bal_s',
        btnClass: 'balanceUpgradeButton',
        i18nPrefix: 'bal_sin',
        currencyI18n: 'currency_neutral',
        currencyFallback: 'neutral',
        upgrades: [
            { buyArg: 11 }, { buyArg: 12 }, { buyArg: 13 },
            { buyArg: 21 }, { buyArg: 22 }, { buyArg: 23 },
            { buyArg: 31 }, { buyArg: 32 }, { buyArg: 33 }
        ],
        customCardRender: (u, num) => `
            <button id="balanceSingleU${num}" class="upgrade balanceUpgradeButton">
            <ut data-i18n="bal_sin_name_${u.buyArg}"></ut><br>
            <span data-i18n="bal_sin_desc_${u.buyArg}"></span>
            <span id="bal_s_req_cont_${u.buyArg}">
                <br><span data-i18n="word_cost">Cost:</span> 
                <span id="bal_s_cost_${u.buyArg}">0</span> 
                <span data-i18n="currency_neutral">neutral</span>
            </span>
            </button>
        `
    },

    reflashSingles: {
        containerId: 'reflashSingles',
        btnPrefix: 'rSingleU',
        costPrefix: 'rSingleU',
        btnClass: 'reflashUpgradeButton',
        i18nPrefix: 'upg_ref_s',
        upgrades: [
            { buyArg: 11, sign: 'x' },
            { buyArg: 12, sign: 'x' },
            { buyArg: 13, sign: 'x' },
            { buyArg: 21, sign: 'x' },
            { buyArg: 22, sign: '^' },
            { buyArg: 23, sign: '^' }
        ],
        customCardRender: (u, num) => `
            <button id="rSingleU${num}" class="upgrade reflashUpgradeButton">
            <ut data-i18n="upg_ref_s${num}_name"></ut><br>
            <span data-i18n="upg_ref_s${num}_desc"></span><br>
            <span id="rSingleU${num}_eff_cont">
                <span data-i18n="word_currently">Currently:</span> ${u.sign}<span id="rSingleU${num}_effect">0</span><br>
            </span>
            <span id="rSingleU${num}_cost_cont">
                <span data-i18n="word_cost">Cost:</span> 
                <span id="rSingleU${num}_cost">0</span> 
                <span id="rSingleU${num}_currency">crystals</span>
            </span>
            </button>
        `
    },
    reflashBuyables: {
        containerId: 'reflashBuyables',
        btnPrefix: 'rBuyableU',
        valPrefix: 'rBuyableU',
        btnClass: 'reflashUpgradeButton',
        i18nPrefix: 'upg_ref_b',
        upgrades: [
            { id: 1, sign: 'x' }
        ],
        customCardRender: (u, num) => `
            <button id="rBuyableU${num}" class="upgrade reflashUpgradeButton">
            <ut data-i18n="upg_ref_b${num}_name"></ut> 
            (<span id="rBuyableU${num}_amount">0</span>)<br>
            <span data-i18n="upg_ref_b${num}_desc"></span><br>
            <span data-i18n="word_currently">Currently:</span> x<span id="rBuyableU${num}_effect">0</span><br>
            <span id="rBuyableU${num}_cost_cont">
                <span data-i18n="word_cost">Cost:</span> 
                <span id="rBuyableU${num}_cost">0</span> 
                <span id="rBuyableU${num}_currency">crystals</span>
            </span>
            </button>
        `
    }
};


function initDynamicUpgradesUI() {
    const c = UPGRADES_CONFIGS;

    // Покупаемые
    renderBuyableUpgradesGrid(c.coinBuyables);
    renderBuyableUpgradesGrid(c.shardBuyables);
    renderBuyableUpgradesGrid(c.breakPrestigeBuyables);
    renderBuyableUpgradesGrid(c.fortuneBuyables);
    renderBuyableUpgradesGrid(c.balanceBuyables);
    renderBuyableUpgradesGrid(c.reflashBuyables);

    // Единичные
    renderSingleUpgradesGrid(c.coinSingles);
    renderSingleUpgradesGrid(c.prestigeSingles);
    renderSingleUpgradesGrid(c.shardSingles);
    renderSingleUpgradesGrid(c.superCrystalSingles);
    renderSingleUpgradesGrid(c.breakPrestigeSingles1);
    renderSingleUpgradesGrid(c.breakPrestigeSingles2);
    renderSingleUpgradesGrid(c.fortuneSingles);
    renderSingleUpgradesGrid(c.balanceSingles);
    renderSingleUpgradesGrid(c.reflashSingles);

    // Обработчики кликов для монет (так как они без инлайнового onclick)
    if (typeof COIN_BUYABLE_UPGRADES !== 'undefined') {
        COIN_BUYABLE_UPGRADES._keys.forEach(id => {
            const btn = document.getElementById(`buyableU${id}`);
            if (btn) {
                btn.addEventListener('click', () => buyUpgrade('coinBuyable', id));
            }
        });
    }

    // === 2. ЕДИНИЧНЫЕ УЛУЧШЕНИЯ МОНЕТ (singleU1 - singleU10) ===
    if (typeof COIN_SINGLE_UPGRADES !== 'undefined') {
        COIN_SINGLE_UPGRADES._keys.forEach((id, index) => {
            const btn = document.getElementById(`singleU${index + 1}`);
            if (btn) {
                btn.addEventListener('click', () => buyUpgrade('coinSingle', id));
            }
        });
    }

    // === 3. ПОКУПАЕМЫЕ УЛУЧШЕНИЯ ПРЕСТИЖА (pBuyableU1) ===
    const pBuyableBtn = document.getElementById('pBuyableU1');
    if (pBuyableBtn) {
        pBuyableBtn.removeAttribute('onclick'); // Очищаем инлайн onclick из HTML если остался
        pBuyableBtn.addEventListener('click', () => PRESTIGE_BUYABLE_UPGRADES.buy(1));
    }

    // === 4. ЕДИНИЧНЫЕ УЛУЧШЕНИЯ ПРЕСТИЖА (pSingleU1 - pSingleU16) ===
    if (typeof PRESTIGE_SINGLE_UPGRADES !== 'undefined') {
        PRESTIGE_SINGLE_UPGRADES._keys.forEach((id, index) => {
            const btn = document.getElementById(`pSingleU${index + 1}`);
            if (btn) {
                btn.addEventListener('click', () => PRESTIGE_SINGLE_UPGRADES.buy(id));
            }
        });
    }

    // === 5. ПОКУПАЕМЫЕ УЛУЧШЕНИЯ ОСКОЛКОВ (shBuyableU1 - shBuyableU3) ===
    if (typeof SHARD_BUYABLE_UPGRADES !== 'undefined') {
        SHARD_BUYABLE_UPGRADES._keys.forEach(id => {
            const btn = document.getElementById(`shBuyableU${id}`);
            if (btn) {
                btn.addEventListener('click', () => buyUpgrade('shard', id));
            }
        });
    }

    // === 6. ЕДИНИЧНЫЕ УЛУЧШЕНИЯ ОСКОЛКОВ (shSingleU1 - shSingleU6) ===
    if (typeof SHARD_SINGLE_UPGRADES !== 'undefined') {
        SHARD_SINGLE_UPGRADES._keys.forEach((id, index) => {
            const btn = document.getElementById(`shSingleU${index + 1}`);
            if (btn) {
                btn.addEventListener('click', () => SHARD_SINGLE_UPGRADES.buy(id));
            }
        });
    }

    // === 7. ЕДИНИЧНЫЕ УЛУЧШЕНИЯ СУПЕРКРИСТАЛЛОВ (sCSingleU1 - sCSingleU9) ===
    if (typeof SUPERCRYSTAL_UPGRADES !== 'undefined') {
        SUPERCRYSTAL_UPGRADES._keys.forEach((id, index) => {
            const btn = document.getElementById(`sCSingleU${index + 1}`);
            if (btn) {
                btn.addEventListener('click', () => SUPERCRYSTAL_UPGRADES.buy(id));
            }
        });
    }

    // === 8. КНОПКИ ДЕЙСТВИЙ (Опт осколков, сброс суперкристаллов, окно разбития) ===
    const maxBuyShardsBtn = document.getElementById('maxBuyShards');
    if (maxBuyShardsBtn) {
        maxBuyShardsBtn.removeAttribute('onclick');
        maxBuyShardsBtn.addEventListener('click', maxBuyAllShards);
    }

    const respecSCBtn = document.getElementById('respecSuperCrystalSingle');
    if (respecSCBtn) {
        respecSCBtn.removeAttribute('onclick');
        respecSCBtn.addEventListener('click', respecSuperCrystalSingles);
    }

    const breakCrystalBtn = document.getElementById('doBreakCrystal');
    if (breakCrystalBtn) {
        breakCrystalBtn.removeAttribute('onclick');
        breakCrystalBtn.addEventListener('click', () => openWindow('break', true));
    }

    // === 9. МИНЕРАЛЫ (СОЗДАНИЕ МИНЕРАЛОВ 1-4) ===
    if (typeof MINERALS !== 'undefined') {
        MINERALS._keys.forEach(id => {
            const btn = document.getElementById(`mineral${id}`);
            if (btn) {
                btn.addEventListener('click', () => createMineral(id));
            }
        });
    }

    // Кнопки управления рунами и минералами
    const genRuneBtn = document.getElementById('generateRunes');
    if (genRuneBtn) {
        genRuneBtn.removeAttribute('onclick');
        genRuneBtn.addEventListener('click', () => generateRune(1));
    }

    const genRuneMaxBtn = document.getElementById('generateRunesMax');
    if (genRuneMaxBtn) {
        genRuneMaxBtn.removeAttribute('onclick');
        genRuneMaxBtn.addEventListener('click', () => generateRune(999));
    }

    const respecMineralsBtn = document.getElementById('respecMineralsButton');
    if (respecMineralsBtn) {
        respecMineralsBtn.removeAttribute('onclick');
        respecMineralsBtn.addEventListener('click', respecMinerals);
    }

    // === 10. РАЗЛОМ ПРЕСТИЖА: ПОКУПАЕМЫЕ УЛУЧШЕНИЯ (breakPBuyableU1 - breakPBuyableU5) ===
    if (typeof BREAKPRESTIGE_BUYABLE_UPGRADES !== 'undefined') {
        BREAKPRESTIGE_BUYABLE_UPGRADES._keys.forEach(id => {
            const btn = document.getElementById(`breakPBuyableU${id}`);
            if (btn) {
                btn.addEventListener('click', () => buyUpgrade('breakPrestige', id));
            }
        });
    }

    // === 11. РАЗЛОМ ПРЕСТИЖА: ЕДИНИЧНЫЕ УЛУЧШЕНИЯ (breakPSingleU1 - breakPSingleU9 и Супермолот) ===
    if (typeof BREAKPRESTIGE_SINGLE_UPGRADES !== 'undefined') {
        // Первые 9 единичных улучшений
        const bpSingleIds = [11, 12, 13, 14, 15, 21, 22, 23, 24];
        bpSingleIds.forEach((id, index) => {
            const btn = document.getElementById(`breakPSingleU${index + 1}`);
            if (btn) {
                btn.addEventListener('click', () => BREAKPRESTIGE_SINGLE_UPGRADES.buy(id));
            }
        });

        // 25-й сингл (Супермолот - breakPSingleU10)
        const hammerBtn = document.getElementById('breakPSingleU10');
        if (hammerBtn) {
            hammerBtn.removeAttribute('onclick');
            hammerBtn.addEventListener('click', () => BREAKPRESTIGE_SINGLE_UPGRADES.buy(25));
        }
    }

    // Кнопка «Купить все» Разлома Престижа
    const maxBuyBreakPrestigeBtn = document.getElementById('maxBuyBreakPrestige');
    if (maxBuyBreakPrestigeBtn) {
        maxBuyBreakPrestigeBtn.removeAttribute('onclick');
        maxBuyBreakPrestigeBtn.addEventListener('click', maxBuyAllBreakPrestige);
    }

    // === 12. ФОРТУНА: ПОКУПАЕМЫЕ УЛУЧШЕНИЯ (fortuneBuyableU1 - fortuneBuyableU3) ===
    if (typeof FORTUNE_BUYABLE_UPGRADES !== 'undefined') {
        FORTUNE_BUYABLE_UPGRADES._keys.forEach(id => {
            const btn = document.getElementById(`fortuneBuyableU${id}`);
            if (btn) {
                btn.addEventListener('click', () => FORTUNE_BUYABLE_UPGRADES.buy(id));
            }
        });
    }

    // === 13. ФОРТУНА: ЕДИНИЧНЫЕ УЛУЧШЕНИЯ (fortuneSingleU1 - fortuneSingleU9) ===
    if (typeof FORTUNE_SINGLE_UPGRADES !== 'undefined') {
        const fortuneSingleIds = [11, 12, 13, 21, 22, 23, 31, 32, 33];
        fortuneSingleIds.forEach((id, index) => {
            const btn = document.getElementById(`fortuneSingleU${index + 1}`);
            if (btn) {
                btn.addEventListener('click', () => FORTUNE_SINGLE_UPGRADES.buy(id));
            }
        });
    }

    // Кнопки действий Фортуны
    const coinConvertBtn = document.getElementById('coinConvert')?.parentElement;
    if (coinConvertBtn) {
        coinConvertBtn.removeAttribute('onclick');
        coinConvertBtn.addEventListener('click', () => convertToFortuneTokens('coin'));
    }

    const crystalConvertBtn = document.getElementById('crystalConvert')?.parentElement;
    if (crystalConvertBtn) {
        crystalConvertBtn.removeAttribute('onclick');
        crystalConvertBtn.addEventListener('click', () => convertToFortuneTokens('crystal'));
    }

    const activateBoostBtn = document.getElementById('activateFortuneBoostBtn');
    if (activateBoostBtn) {
        activateBoostBtn.removeAttribute('onclick');
        activateBoostBtn.addEventListener('click', () => FORTUNE_BOOSTS.activateTheBoost());
    }

    const respecBoostBtn = document.getElementById('respecFortuneBoostBtn');
    if (respecBoostBtn) {
        respecBoostBtn.removeAttribute('onclick');
        respecBoostBtn.addEventListener('click', () => FORTUNE_BOOSTS.respec());
    }

    const respecFortuneBuyablesBtn = document.getElementById('respecFortuneBuyables');
    if (respecFortuneBuyablesBtn) {
        respecFortuneBuyablesBtn.removeAttribute('onclick');
        respecFortuneBuyablesBtn.addEventListener('click', () => FORTUNE_BUYABLE_UPGRADES.respec());
    }

    // === 14. БАЛАНС: ПОКУПАЕМЫЕ УЛУЧШЕНИЯ (balanceBuyableU1 - balanceBuyableU3) ===
    if (typeof BALANCE_BUYABLE_UPGRADES !== 'undefined') {
        BALANCE_BUYABLE_UPGRADES._keys.forEach(id => {
            const btn = document.getElementById(`balanceBuyableU${id}`);
            if (btn) {
                btn.addEventListener('click', () => buyUpgrade('balance', id));
            }
        });
    }

    // === 15. БАЛАНС: ЕДИНИЧНЫЕ УЛУЧШЕНИЯ (balanceSingleU1 - balanceSingleU9) ===
    if (typeof BALANCE_SINGLE_UPGRADES !== 'undefined') {
        const balanceSingleIds = [11, 12, 13, 21, 22, 23, 31, 32, 33];
        balanceSingleIds.forEach((id, index) => {
            const btn = document.getElementById(`balanceSingleU${index + 1}`);
            if (btn) {
                btn.addEventListener('click', () => BALANCE_SINGLE_UPGRADES.buy(id));
            }
        });
    }

    // Кнопки действий Баланса
    const convertPlusBtn = document.getElementById('convertToPlusCoinBtn');
    if (convertPlusBtn) {
        convertPlusBtn.removeAttribute('onclick');
        convertPlusBtn.addEventListener('click', () => exchangeFortuneTokensToBalance('plus'));
    }

    const convertMinusBtn = document.getElementById('convertToMinusCoinBtn');
    if (convertMinusBtn) {
        convertMinusBtn.removeAttribute('onclick');
        convertMinusBtn.addEventListener('click', () => exchangeFortuneTokensToBalance('minus'));
    }

    const respecBalanceBtn = document.getElementById('respecBalance');
    if (respecBalanceBtn) {
        respecBalanceBtn.removeAttribute('onclick');
        respecBalanceBtn.addEventListener('click', () => BALANCE.respec());
    }

    const maxBuyBalanceBtn = document.getElementById('maxBuyBalance');
    if (maxBuyBalanceBtn) {
        maxBuyBalanceBtn.removeAttribute('onclick');
        maxBuyBalanceBtn.addEventListener('click', maxBuyAllBalance);
    }

    // === 16. ПЕРЕПРОШИВАНИЕ: ПОКУПАЕМЫЕ УЛУЧШЕНИЯ (rBuyableU1) ===
    if (typeof REFLASH_BUYABLE_UPGRADES !== 'undefined') {
        REFLASH_BUYABLE_UPGRADES._keys.forEach(id => {
            const btn = document.getElementById(`rBuyableU${id}`);
            if (btn) {
                btn.addEventListener('click', () => REFLASH_BUYABLE_UPGRADES.buy(id));
            }
        });
    }

    // === 17. ПЕРЕПРОШИВАНИЕ: ЕДИНИЧНЫЕ УЛУЧШЕНИЯ (rSingleU1 - rSingleU6) ===
    if (typeof REFLASH_SINGLES_UPGRADES !== 'undefined') {
        const reflashSingleIds = [11, 12, 13, 21, 22, 23];
        reflashSingleIds.forEach((id, index) => {
            const btn = document.getElementById(`rSingleU${index + 1}`);
            if (btn) {
                btn.addEventListener('click', () => REFLASH_SINGLES_UPGRADES.buy(id));
            }
        });
    }

    // === 18. АКСЕЛЕРАТОР: ЦЕНТРАЛЬНЫЕ КНОПКИ (acceleratorU5 и acceleratorU5_1) ===
    const acc5Btn = document.getElementById('acceleratorU5');
    if (acc5Btn) {
        acc5Btn.removeAttribute('onclick');
        acc5Btn.addEventListener('click', () => ACCELERATOR.buy(5));
    }

    const acc5AltBtn = document.getElementById('acceleratorU5_1');
    if (acc5AltBtn) {
        acc5AltBtn.removeAttribute('onclick');
        acc5AltBtn.addEventListener('click', () => ACCELERATOR.buy(5));
    }

    // === 19. АЛГОРИТМИЧЕСКОЕ ДРЕВО (Кнопки управления и пресеты) ===
    const exportTreeBtn = document.getElementById('exportTreeBtn');
    if (exportTreeBtn) {
        exportTreeBtn.removeAttribute('onclick');
        exportTreeBtn.addEventListener('click', exportTree);
    }

    const respecTreeBtn = document.getElementById('respecTree');
    if (respecTreeBtn) {
        respecTreeBtn.removeAttribute('onclick');
        respecTreeBtn.addEventListener('click', respecTree);
    }

    const importTreeBtn = document.getElementById('importTreeBtn');
    if (importTreeBtn) {
        importTreeBtn.removeAttribute('onclick');
        importTreeBtn.addEventListener('click', importTree);
    }

    // Пресеты древа 1-6
    for (let p = 1; p <= 6; p++) {
        const presetBtn = document.getElementById(`presetBtn_${p}`);
        if (presetBtn) {
            presetBtn.removeAttribute('onclick');
            presetBtn.addEventListener('click', () => openWindow('presetEditor', true, p));
        }
    }
}



const OVERDRIVE_CONFIG = [
  {
    id: 1,
    nameKey: 'overdriveType1Name',
    gainTextKey: 'od1_gain_text',
    defaultGainText: 'to α-coin gain',
    currencyKey: 'currency_acoins',
    defaultCurrency: 'α-coins',
    cost: 1000,
    visible: true
  },
  {
    id: 2,
    nameKey: 'overdriveType2Name',
    gainTextKey: 'od2_gain_text',
    defaultGainText: 'to crystal gain',
    currencyKey: 'currency_crystals',
    defaultCurrency: 'crystals',
    cost: 1000,
    visible: false
  },
  {
    id: 3,
    nameKey: 'overdriveType3Name',
    gainTextKey: 'od3_gain_text',
    defaultGainText: 'to supercoin gain',
    currencyKey: 'currency_supercoins',
    defaultCurrency: 'supercoins',
    cost: 1000,
    visible: false
  }
];

function generateOverdriveUI() {
  const container = document.getElementById('overdriveTab');
  if (!container) return;

  container.innerHTML = OVERDRIVE_CONFIG.map(cfg => `
    <div id="overdriveType${cfg.id}" 
         class="overdriveContainer" 
         data-od="${cfg.id}" 
         style="${cfg.visible ? '' : 'display:none'}">
      
      <div class="title">
        <p id="overdriveType${cfg.id}Name" class="text bold" data-i18n="${cfg.nameKey}">
          Overdrive Type ${cfg.id}
        </p>
      </div>

      <div class="bar-wrapper">
        <div id="overdriveType${cfg.id}ProgressBar" class="bar-fill"></div>
        <div id="overdriveType${cfg.id}ProgressBarActive" class="blink"></div>
        
        <div class="ghost-text text average">
          <span id="progressBarGain${cfg.id === 1 ? '' : cfg.id}">
            <span id="od${cfg.id}_percent">0</span>%<br>
            <span data-i18n="word_currently">Currently:</span> x<span id="od${cfg.id}_effect">1</span> 
            <span data-i18n="${cfg.gainTextKey}">${cfg.defaultGainText}</span><br>
            <span data-i18n="word_cost">Cost:</span> <span id="od${cfg.id}_cost">${cfg.cost}</span> 
            <span data-i18n="${cfg.currencyKey}">${cfg.defaultCurrency}</span>
          </span>
        </div>
      </div>
    </div>
  `).join('');
}

function initChallengesUI() {
    const container = document.getElementById('challenges');
    if (!container) return;

    container.innerHTML = Array.from({ length: 12 }, (_, i) => i + 1).map(id => `
        <div class="container challenge">
            <p class="text bold big" data-i18n="challengeTitle_${id}">Challenge ${id}</p>
            <span class="text little grey" data-i18n="challengeConditionText${id}"></span>
            <div class="challenge-bottom-bar">
                <span class="text little grey" data-i18n="challengeGoal"></span>
                <button onclick="startChallenge(${id})" class="challengeStart tab text average" id="challenge${id}Start">Start</button>
                <span class="text little grey">
                    <span data-i18n="c_rew_${id}"></span><span data-i18n="challengeReward${id}" id="c${id}_effect">1</span>
                </span>
            </div>
        </div>
    `).join('');

    const container2 = document.getElementById('prestigeChallenges');
    if (!container2) return;

    container2.innerHTML = Array.from({ length: 4 }, (_, pairIndex) => {
        const pairNum = pairIndex + 1;

        const ids = [pairIndex * 2 + 1, pairIndex * 2 + 2];

        const cardsHtml = ids.map(id => `
            <div class="container challenge prestigeChallenge">
                <p class="text bold big" data-i18n="challengePTitle_${id}">Challenge ${id}</p>
                <span class="text little grey" data-i18n="challengePConditionText${id}"></span>
                <div class="challenge-bottom-bar">
                    <span class="text little grey"><span data-i18n="cp_goal"></span> ${formatNumber(PRESTIGE_CHALLENGE.goals[id])} <span data-i18n="currency_acoins"></span></span>
                    <button onclick="startPChallenge(${id})" class="challengeStart tab text average" id="pChallenge${id}Start">Start</button>
                    <span class="text little grey">
                        <span data-i18n="cp_rew_${id}"></span><span id="cp${id}_effect" data-i18n="challengePReward${id}"></span>
                    </span>
                </div>
            </div>
        `).join('');

        return `<div id="prestigeChallengePair${pairNum}" class="challengePair">${cardsHtml}</div>`;
    }).join('');
    
}

function initMilestonesUI() {
    const container = document.getElementById('milestones');
    const container2 = document.getElementById('milestones2');
    if (!container) return;

    container.innerHTML = Array.from({ length: 18 }, (_, i) => i + 1).map(id => `
        <div id="pMilestone${id}" class="milestone prestigeMilestone" data-i18n="prestigeMilestone${id}"></div>
    `).join('');
    container2.innerHTML = Array.from({ length: 2 }, (_, i) => i + 1).map(id => `
        <div id="pMilestone${id+18}" class="milestone prestigeMilestone" data-i18n="prestigeMilestone${id+18}"></div>
    `).join('');
}

const AUTOMATION_ROWS = [
  // Первый ряд
  [
    { type: 'single', cbSuffix: 'Upgrade' }, // autoSingleUpgradeCheckbox
    { 
      type: 'buyable', 
      cbSuffix: 'Upgrade',
      extraInterval: ` | <span data-i18n="bulkBuyDesc_prefix">Bulk:</span> x<span id="auto_buyable_bulk">1</span>`,
      extra: `
        <button onclick="increaseBulkBuy('buyable')" id="increaseBulkBuyButton" class="automationUpgrade2 text small" style="display: none; align-items: center">
          <span data-i18n="increaseBulk_1">Increase bulk buy by x2</span><br>
          <span data-i18n="word_cost">Cost:</span> <span id="auto_bulk_cost">0</span> <span data-i18n="currency_crystals">crystals</span>
        </button>`
    },
    { 
      type: 'umultiplier',
      extra: `
        <div id="umultiIntervalDiv" class="text sub" style="display:none; flex-direction: column; align-items: center">
          <span id="autoUmultiInterval" data-i18n="intervalText">Interval in X seconds</span>
          <input type="text" id="autoUmultiInput" class="prestigeInput">
        </div>`
    },
    { 
      type: 'upower',
      extra: `
        <div id="upowerIntervalDiv" class="text sub" style="display:none; flex-direction: column; align-items: center">
          <span id="autoUpowerInterval" style="margin-bottom: 2px" data-i18n="intervalText">Interval in X seconds</span>
          <input type="text" id="autoUpowerInput" class="prestigeInput">
          <span id="autoUpowerInterval2" style="margin-top: 3px; margin-bottom: 2px" data-i18n="requirementText">Reset at X U-multipliers</span>
          <input type="text" id="autoUpowerInput2" class="prestigeInput">
        </div>`
    }
  ],
  // Второй ряд
  [
    { 
      type: 'prestige',
      extra: `
        <div id="prestigeModeDiv" class="automationMode" style="display:none; flex-direction: column">
          <button onclick="changePrestigeMode()" id="autoPrestigeMode">Mode: time</button>
          <input type="text" id="autoPrestigeInput" class="prestigeInput">
        </div>`
    },
    { 
      type: 'uadder', 
      perc: 33,
      extra: `
        <div id="uadderIntervalDiv" class="text sub" style="display:none; flex-direction: column; align-items: center">
          <span id="autoUadderInterval" style="margin-bottom: 2px" data-i18n="intervalText">Interval in X seconds</span>
          <input type="text" id="autoUadderInput" class="prestigeInput">
          <span id="autoUadderInterval2" style="margin-top: 3px; margin-bottom: 2px" data-i18n="requirementText2">Reset at X U-powers</span>
          <input type="text" id="autoUadderInput2" class="prestigeInput">
        </div>`
    },
    { 
      type: 'ureducer', 
      perc: 33,
      extra: `
        <div id="ureducerIntervalDiv" class="text sub" style="display:none; flex-direction: column; align-items: center">
          <span id="autoUreducerInterval" style="margin-bottom: 2px" data-i18n="intervalText">Interval in X seconds</span>
          <input type="text" id="autoUreducerInput" class="prestigeInput">
          <span id="autoUreducerInterval2" style="margin-top: 3px; margin-bottom: 2px" data-i18n="requirementText3">Reset at X U-powers</span>
          <input type="text" id="autoUreducerInput2" class="prestigeInput">
        </div>`
    }
  ]
];

function initAutomationUI() {
  const rowIds = ['firstAutomationRow', 'secondAutomationRow'];

  rowIds.forEach((rowId, rowIndex) => {
    const rowEl = document.getElementById(rowId);
    if (!rowEl) return;

    rowEl.innerHTML = AUTOMATION_ROWS[rowIndex].map(cfg => {
      const t = cfg.type;
      const cap = t.charAt(0).toUpperCase() + t.slice(1);
      const cbId = `auto${cap}${cfg.cbSuffix || ''}Checkbox`; // autoSingleUpgradeCheckbox или autoPrestigeCheckbox

      return `
        <div id="${t}AutomationContainer" class="automationContainer container prestigeContainer">
          <span class="text bold average" data-i18n="${t}AutomationTitle"></span>
          <span class="text small grey">
            <span data-i18n="automationDesc_prefix">Current interval:</span> <span id="auto_${t}_int">10</span>s
            ${cfg.extraInterval || ''}
          </span>
          <div class="actions-wrapper">
            <button onclick="decreaseInterval('${t}')" class="automationUpgrade text small">
              <span data-i18n="decreaseInterval_1">Decrease interval by</span> 
              <span id="auto_${t}_perc">${cfg.perc || 40}</span>%<br>
              <span data-i18n="word_cost">Cost:</span> 
              <span id="auto_${t}_cost">0</span> 
              <span data-i18n="currency_crystals">crystals</span>
            </button>
            ${cfg.extra || ''}
          </div>
          <input type="checkbox" id="${cbId}" style="cursor: pointer; margin-top: 20px;">
        </div>
      `;
    }).join('');
  });
}

const MINERALS_CONFIG = [
  {
    id: 1,
    effects: [
      { sign: 'x', valId: 1, descKey: 'min1_d1' }, // to critical chance
      { sign: 'x', valId: 2, descKey: 'min1_d2' }, // to critical multiplier
      { sign: 'x', valId: 3, descKey: 'min1_d3' }  // to supercoins chance
    ]
  },
  {
    id: 2,
    effects: [
      { sign: 'x', valId: 1, descKey: 'min2_d1' }, // to coin gain
      { sign: 'x', valId: 2, descKey: 'min2_d2' }, // to push SCs further
      { sign: '+', valId: 3, descKey: 'min2_d3' }  // free Small Investments
    ]
  },
  {
    id: 3,
    effects: [
      { sign: 'x', valId: 1, descKey: 'min3_d1' }, // to crystal gain
      { sign: 'x', valId: 2, descKey: 'min3_d2' }, // to shards generation
      { sign: '/', valId: 3, descKey: 'min3_d3' }  // to dividing Supercrystal cost
    ]
  },
  {
    id: 4,
    containerId: 'aquamarineMineral', // спец-айди для скрытия/показа аквамарина
    effects: [
      { sign: '/', valId: 1, descKey: 'min4_d1' }, // to dividing coin upgrades cost
      { sign: 'x', valId: 2, descKey: 'min4_d2' }, // to multiplying bonus coin upgrades
      { sign: '-', valId: 3, descKey: 'min4_d3' }  // to reduce cost of U-tils
    ]
  }
];

function initMineralsUI() {
  const container = document.getElementById('mineralsDiv');
  if (!container) return;

  // 1. Генерируем разметку без инлайнового onclick
  container.innerHTML = MINERALS_CONFIG.map(m => {
    const id = m.id;
    const cIdAttr = m.containerId ? `id="${m.containerId}"` : '';

    const effectsHtml = m.effects.map(eff => `
      ${eff.sign}<span id="min${id}_e${eff.valId}">1</span> 
      <span data-i18n="${eff.descKey}"></span><br>
    `).join('');

    return `
      <div class="text mineralContainer" ${cIdAttr}>
        <button id="mineral${id}" class="mineral icon"></button>
        
        <div id="tooltip-mineral${id}" class="tooltip" role="tooltip">
          <span class="tooltipShop">
            <span data-i18n="makeMineral_1">Create mineral?</span><br>
            <span data-i18n="word_cost">Cost:</span> 
            <span id="min${id}_tt_runes">0</span> <span data-i18n="makeMineral_runes">runes and</span> 
            <span id="min${id}_tt_shards">0</span> <span data-i18n="currency_shards">shards</span>
          </span>
          <div class="arrow" data-popper-arrow></div>
        </div>

        <span class="text medium">
          <ut><span data-i18n="mineral${id}_name"></span> (<span id="min${id}_amount">0</span>)</ut><br>
          <span data-i18n="mineral_effects">Effects:</span><br>
          ${effectsHtml}
        </span>
      </div>
    `;
  }).join('');

  // 2. Сразу после вставки в DOM привязываем клики через addEventListener
  for (let id = 1; id <= 4; id++) {
    const btn = document.getElementById(`mineral${id}`);
    if (btn) {
      btn.addEventListener('click', () => createMineral(id));
    }
  }
}

const FORTUNE_BOOSTS_CONFIG = [
  // B-rarity
  { id: 1, rarity: 'B', img: 'alpha-a-svgrepo-com.svg', filter: 'drop-shadow(0 0 2px #ffd000) drop-shadow(0 0 2px #ffd000) drop-shadow(0 0 2px #ffd000)' },
  { id: 2, rarity: 'B', img: 'diamond-svgrepo-com.svg', filter: 'drop-shadow(0 0 2px aqua) drop-shadow(0 0 2px aqua) drop-shadow(0 0 2px aqua)' },
  { id: 3, rarity: 'B', img: 'crystal-bars-svgrepo-com.svg', filter: 'drop-shadow(0 0 2px #96fafd) drop-shadow(0 0 2px #96fafd) drop-shadow(0 0 2px #96fafd)' },
  // A-rarity
  { id: 4, rarity: 'A', img: 'coin-vector-svgrepo-com.svg', filter: 'drop-shadow(0 0 2px #ffae00) drop-shadow(0 0 2px #ffae00) drop-shadow(0 0 2px #ffae00)' },
  { id: 5, rarity: 'A', img: 'tap-click-force-touch-1383-svgrepo-com.svg', filter: 'drop-shadow(0 0 2px rgb(255, 44, 44)) drop-shadow(0 0 2px rgb(255, 44, 44)) drop-shadow(0 0 2px rgb(255, 44, 44))' },
  { id: 6, rarity: 'A', img: 'musculous-arm-silhouette-svgrepo-com.svg', filter: 'drop-shadow(0 0 2px rgb(255, 0, 0)) drop-shadow(0 0 2px rgb(255, 0, 0)) drop-shadow(0 0 2px rgb(255, 0, 0))' },
  // S-rarity
  { id: 7, rarity: 'S', img: 'crystal-rock-gem-mineral-svgrepo-com.svg', filter: 'drop-shadow(0 0 2px rgb(0, 174, 255)) drop-shadow(0 0 2px rgb(0, 174, 255)) drop-shadow(0 0 2px rgb(0, 174, 255))' },
  { id: 8, rarity: 'S', img: 'running-man-silhouette-svgrepo-com.svg', filter: 'drop-shadow(0 0 2px rgb(111, 255, 92)) drop-shadow(0 0 2px rgb(111, 255, 92)) drop-shadow(0 0 2px rgb(111, 255, 92))' },
  { id: 9, rarity: 'S', img: 'trophy-svgrepo-com.svg', filter: 'drop-shadow(0 0 2px #96fafd) drop-shadow(0 0 2px #96fafd) drop-shadow(0 0 2px #96fafd)' },
  // EX-rarity
  { id: 10, rarity: 'EX', img: 'tap-click-force-touch-1383-svgrepo-com.svg', filter: 'drop-shadow(0 0 2px rgb(0, 174, 255)) drop-shadow(0 0 2px rgb(0, 174, 255)) drop-shadow(0 0 2px rgb(0, 174, 255))' },
  { id: 11, rarity: 'EX', img: 'up-arrow-1-svgrepo-com.svg', filter: 'drop-shadow(0 0 2px #ffae00) drop-shadow(0 0 2px #ffae00) drop-shadow(0 0 2px #ffae00)' },
  { id: 12, rarity: 'EX', img: 'fortune-teller-2-svgrepo-com.svg', filter: 'drop-shadow(0 0 2px hotpink) drop-shadow(0 0 2px hotpink) drop-shadow(0 0 2px hotpink)' }
];

function initFortuneBoostsUI() {
  const container = document.getElementById('fortuneBoostsList');
  if (!container) return;

  container.innerHTML = FORTUNE_BOOSTS_CONFIG.map(b => `
    <div class="fortuneBoost ${b.rarity}-rarity">
      <img src="assets/images/icons/svg/fortune/${b.img}" class="fortune-img" width="40" height="30" style="filter: ${b.filter};">
      <span class="fortuneBoostName">
        <ut data-i18n="fb_name_${b.id}"></ut>: 
        <span data-i18n="fb_desc_${b.id}"></span> 
        x<span id="fb_min_${b.id}">0</span> 
        <span data-i18n="fb_to">to</span> 
        x<span id="fb_max_${b.id}">0</span> 
        <span data-i18n="fb_times">times</span><br> 
        <span data-i18n="word_effect">Effect:</span> x<span id="fb_effect_${b.id}">1</span>
      </span>
      <div class="rightSideElements">
        <span class="fortuneBoostTime text" id="fb_time_${b.id}"></span>
        <span class="fortuneBoostRarity ${b.rarity}-rarity">${b.rarity}</span>
      </div>
    </div>
  `).join('');
}

const ACCELERATOR_UPGRADES_CONFIG = [
  { id: 1, sign: '+', icon: 'plus-svgrepo-com.svg' },
  { id: 2, sign: '+', icon: 'minus-svgrepo-com.svg' },
  { id: 3, sign: 'x', icon: 'speedometer-svgrepo-com.svg' },
  { id: 4, sign: 'x', icon: 'speed-fill-svgrepo-com.svg' }
];

function initAcceleratorUI() {
  const container = document.getElementById('acceleratorMachineUpgradesDiv');
  if (!container) return;

  container.innerHTML = ACCELERATOR_UPGRADES_CONFIG.map(u => `
    <button id="acceleratorU${u.id}" class="acceleratorUpgrade">
      <img src="assets/images/icons/svg/accelerator/${u.icon}" alt="">
      <span data-i18n="upg_ref_acc${u.id}_name"></span>
    </button>
    <div id="tooltip-acceleratorU${u.id}" class="tooltip" role="tooltip">
      <ut data-i18n="upg_ref_acc${u.id}_name"></ut> (<span id="acceleratorU${u.id}_amount">0</span>)<br>
      <span data-i18n="upg_ref_acc${u.id}_desc"></span><br>
      <span data-i18n="word_currently">Currently:</span> ${u.sign}<span id="acceleratorU${u.id}_effect">0</span><br>
      <span id="acceleratorU${u.id}_cost_cont">
        <span data-i18n="word_cost">Cost:</span> 
        <span id="acceleratorU${u.id}_cost">0</span> 
        <span id="acceleratorU${u.id}_currency">crystals</span>
      </span>
      <div class="arrow" data-popper-arrow></div>
    </div>
  `).join('');

  // Навешиваем слушатели сразу после генерации
  for (let id = 1; id <= 4; id++) {
    const btn = document.getElementById(`acceleratorU${id}`);
    if (btn) {
      btn.addEventListener('click', () => ACCELERATOR.buy(id));
    }
  }
}

const COMPUTER_COMPONENTS_CONFIG = [
  { id: 1, folder: 'motherboard', },
  { id: 2, folder: 'psu', }, // у БП нет расхода ватт в тултипе
  { id: 3, folder: 'cpu', },
  { id: 4, folder: 'ram', hasCurrencySpans: true },
  { id: 5, folder: 'rom', hasCurrencySpans: true }
];

function initComputerUI() {
  const container = document.getElementById('computerComponents');
  if (!container) return;

  container.innerHTML = COMPUTER_COMPONENTS_CONFIG.map(c => {
    const id = c.id;
    const cur1 = c.hasCurrencySpans ? `<span id="computerComponentEffect${id}_currency_1"></span>` : '';
    const cur2 = c.hasCurrencySpans ? `<span id="computerComponentEffect${id}_currency_2"></span>` : '';

    const usageHtml = `
      <span data-i18n="wattUsage">Currently:</span> 
      <span class="computerComponentUsage">0</span> <span data-i18n="wattUsage2">W</span> => 
      <span class="computerComponentUsage_next">0</span> <span data-i18n="wattUsage2">W</span><br>
    `

    return `
      <div class="computerComponentContainer" id="computerComponent${id}">
        <div class="computerComponentImage icon">
          <img src="assets/images/icons/computer/${c.folder}/1.png" alt="">
        </div>
        <div class="computerComponentText">
          <b><span class="computerComponentSpan" data-i18n="computer.component.name.${id}"></span></b>
          <span class="computerComponentSpan">
            <span data-i18n="level">Уровень</span>
            <span class="computerComponentLevel">0</span>
          </span>
          <span class="computerComponentSpan">
            <span data-i18n="word_cost">Стоимость</span>
            <span class="computerComponentPrice">0</span>
            <span class="computerComponentCurrency">БИТов</span>
          </span>
        </div>
      </div>

      <div id="tooltip-computerComponent${id}" class="tooltip" role="tooltip">
        <ut class="computerComponentName"></ut><br><br>
        <ut data-i18n="computer.component.name.${id}"></ut><br>
        <span data-i18n="computer.component.desc.${id}"></span><br>
        <span data-i18n="word_currently">Currently:</span> 
        <span class="computerComponentEffect">0</span> ${cur1} => 
        <span class="computerComponentEffect_next">0</span> ${cur2}<br>
        ${usageHtml}
        <span data-i18n="computerMaxLevel" class="computerMaxLevel">0</span>
        <div class="arrow" data-popper-arrow></div>
      </div>
    `;
  }).join('');

  // Слушатели для компонентов Компьютера (1-5)
  for (let id = 1; id <= 5; id++) {
    const card = document.getElementById(`computerComponent${id}`);
    if (card) {
      card.addEventListener('click', () => COMPUTER.buy(id));
    }
  }
}

const AUTOMECHANISMS_CONFIG_1 = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  rom: 1
}));

const AUTOMECHANISMS_CONFIG_2 = [
  { id: 11, rom: 2 },
  { 
    id: 12, 
    rom: 2,
    customBody: `
      <span class="intervalText text small" data-i18n="amount">Количество</span>
      <div class="autoMechanismComplex">
        <button onclick="AUTOMECHANISMS[12].switch()" id="autoBalanceCoinsMode" class="tab text small">Mode: time</button>
        <div id="autoBalanceCoinsInputsDiv" style="display: flex; gap: 4px;">
          <input type="text" id="autoBPCInput" class="reflashInput" data-i18n="[placeholder]plusCoinsPlaceholder">
          <input type="text" id="autoBMCInput" class="reflashInput" data-i18n="[placeholder]minusCoinsPlaceholder">
        </div>
      </div>
      <span class="intervalText text small" data-i18n="changePresetAfterXPrestiges">Менять пресет через Х Престижей</span>
      <input type="text" id="autoBCPrestigesInput" class="reflashInput">
    `
  },
  { 
    id: 13, 
    rom: 2,
    customBody: `
      <span class="intervalText text small" data-i18n="spentXFortuneTokens">Потрачено Х токенов</span>
      <input type="text" id="autoFortuneBoostsInput" class="reflashInput">
    `
  },
  { 
    id: 14, 
    rom: 3,
    customBody: `
      <div class="autoMechanismComplex">
        <button onclick="AUTOMECHANISMS[14].switch()" id="autoMineralsMode" class="tab text small">Mode: time</button>
        <button id="autoMinerals" onclick="openWindow('mineralsAutomationEditor', true)" class="tab sub text small" data-i18n="openMenu">Открыть меню</button>
      </div>
      <span class="intervalText text small" data-i18n="changePresetAfterXPrestiges">Менять пресет через Х Престижей</span>
      <input type="text" id="autoMineralsPrestigesInput" class="reflashInput">
    `
  },
  { 
    id: 15, 
    rom: 3,
    customBody: `
      <div class="autoMechanismComplex">
        <button onclick="AUTOMECHANISMS[15].switch()" id="autoItemsMode" class="tab text small">Mode: time</button>
        <button id="autoItems" onclick="openWindow('itemsAutomationEditor', true)" class="tab sub text small" data-i18n="openMenu">Открыть меню</button>
      </div>
      <span class="intervalText text small" data-i18n="changePresetAfterXPrestiges">Менять пресет через Х Престижей</span>
      <input type="text" id="autoItemsPrestigesInput" class="reflashInput">
    `
  },
  { id: 16, rom: 3 }
];

function renderAutoMechanismsList(containerId, list) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = list.map(m => `
    <div class="automechanismContainer container">
      <span class="text bold average" data-i18n="automechanism.name.${m.id}"></span>
      <span class="text sub grey" data-i18n="automechanism.consumation.${m.id}"></span>
      
      ${m.customBody || ''}

      <input type="checkbox" class="automechanismCheckbox" style="cursor: pointer; margin-top: 8px;">
      <div class="automechanismGhost" data-i18n="automechanism.romreq.${m.rom}">Text</div>
    </div>
  `).join('');
}

function initAutoMechanismsUI() {
  renderAutoMechanismsList('autoMechanisms1', AUTOMECHANISMS_CONFIG_1);
  renderAutoMechanismsList('autoMechanisms2', AUTOMECHANISMS_CONFIG_2);

  document.querySelectorAll('.automechanismCheckbox').forEach((checkbox, index) => {
    checkbox.addEventListener('change', function() {
        let clickedIndex = index+1; 
        AUTOMECHANISMS.run(clickedIndex);
    });
  });

  const mech = player.automation.mechanism_conditions;

  bindBlur('autoBPCInput', val => {
      mech[12].presets[mech[12].preset][0] = val;
  });
  bindBlur('autoBMCInput', val => {
      mech[12].presets[mech[12].preset][1] = val;
  });

  bindBlur('autoFortuneBoostsInput', val => {
      mech[13].tokens = val;
  });

  const prestigeCounters = [
      { id: 'autoBCPrestigesInput', mechId: 12 },
      { id: 'autoMineralsPrestigesInput', mechId: 14 },
      { id: 'autoItemsPrestigesInput', mechId: 15 }
  ];

  prestigeCounters.forEach(({ id, mechId }) => {
      bindBlur(id, val => {
          mech[mechId].change_preset_per_x_prestiges = val;
          mech[mechId].cppxp_diff = val;
      });
  });

  for (let i = 1; i <= 4; i++) {
      bindBlur(`mineralInput${i}`, val => {
          mech[14].presets[mech[14].preset].amount_to_buy[i] = val;
      });
  }

  for (let i = 1; i <= 6; i++) {
      bindBlur(`itemInput${i}`, val => {
          mech[15].presets[mech[15].preset].amount_to_buy[i] = val;
      });
  }

  const respecCheckbox = document.getElementById('respecItemsCheckbox');
  if (respecCheckbox) {
      respecCheckbox.addEventListener('change', function() {
          mech[15].respec_after_changing_preset = this.checked;
      });
  }

  const baseSortableConfig = {
      animation: 150,
      delay: 100,
      delayOnTouchOnly: true,
      touchStartThreshold: 5
  };

  const mineralSortableConfig = {
      ...baseSortableConfig,
      group: 'mineralsGroup',
      onEnd: () => updateMineralOrderArray()
  };

  const itemSortableConfig = {
      ...baseSortableConfig,
      group: 'itemsGroup',
      onEnd: () => updateItemOrderArray()
  };

  const orderCont = document.getElementById('orderContainer');
  const poolCont = document.getElementById('poolContainer');
  if (orderCont && poolCont) {
      new Sortable(orderCont, mineralSortableConfig);
      new Sortable(poolCont, mineralSortableConfig);
  }

  const itemOrderCont = document.getElementById('itemOrderContainer');
  const itemPoolCont = document.getElementById('itemPoolContainer');
  if (itemOrderCont && itemPoolCont) {
      new Sortable(itemOrderCont, itemSortableConfig);
      new Sortable(itemPoolCont, itemSortableConfig);
  }
}

function bindBlur(id, handler) {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener("blur", () => handler(parseFloat(el.value) || 0));
    }
}

function updateMineralOrderArray() {
    const orderContainer = document.getElementById('orderContainer');
    const items = orderContainer.querySelectorAll('.mineral-item');
    
    // Превращаем элементы в массив чисел по их data-id
    const mineralOrderArray = Array.from(items).map(item => {
        return parseInt(item.getAttribute('data-id'));
    });

    let preset = player.automation.mechanism_conditions[14].preset
    player.automation.mechanism_conditions[14].presets[preset].order = mineralOrderArray 
}
function updateItemOrderArray() {
    const orderContainer = document.getElementById('itemOrderContainer');
    const items = orderContainer.querySelectorAll('.item-item');
    
    // Превращаем элементы в массив чисел по их data-id
    const itemOrderArray = Array.from(items).map(item => {
        return parseInt(item.getAttribute('data-item-id'));
    });

    let preset = player.automation.mechanism_conditions[15].preset
    player.automation.mechanism_conditions[15].presets[preset].order = itemOrderArray 
}

function initDoubleTapTransfer() {
    const orderContainer = document.getElementById('orderContainer');
    const poolContainer = document.getElementById('poolContainer');
    const orderContainer2 = document.getElementById('itemOrderContainer');
    const poolContainer2 = document.getElementById('itemPoolContainer');

    document.addEventListener('dblclick', (e) => {
        const mineral = e.target.closest('.mineral-item');
        if (mineral && orderContainer && poolContainer) {
            const target = mineral.parentElement === poolContainer ? orderContainer : poolContainer;
            target.appendChild(mineral);
            updateMineralOrderArray();
            return;
        }

        const item = e.target.closest('.item-item');
        if (item && orderContainer2 && poolContainer2) {
            const target = item.parentElement === poolContainer2 ? orderContainer2 : poolContainer2;
            target.appendChild(item);
            updateItemOrderArray();
        }
    });
      // Запуск всех автомеханизмов
    if (typeof AUTOMECHANISMS !== 'undefined' && AUTOMECHANISMS.run_all) {
        AUTOMECHANISMS.run_all();
    }
}

function makeConsoleDraggable() {
  const bar = document.querySelector('.consoleTopBar');
  const target = document.querySelector('.consoleDiv'); 
  if (!bar || !target) return;

  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let currentX = 0;
  let currentY = 0;

  bar.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.consoleButton')) return;

    isDragging = true;
    startX = e.clientX - currentX;
    startY = e.clientY - currentY;
    bar.setPointerCapture(e.pointerId);
  });

  bar.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    currentX = e.clientX - startX;
    currentY = e.clientY - startY;
    target.style.transform = `translate(${currentX}px, ${currentY}px)`;
  });

  const stopDrag = (e) => {
    if (isDragging) {
      isDragging = false;
      try { bar.releasePointerCapture(e.pointerId); } catch (_) {}
    }
  };

  bar.addEventListener('pointerup', stopDrag);
  bar.addEventListener('pointercancel', stopDrag);
}

const SHARD_ACHS_CONFIG = [
  {
    groupId: 1,
    titleI18n: 'shardAchUnlockable1_text', // или стандартный текст
    bars: [
      { id: 1, curI18n: 'currency_acoins', effDescI18n: 'sa_effdesc_1' },
      { id: 2, curI18n: 'currency_supercoins', effDescI18n: 'sa_effdesc_2' }
    ]
  },
  {
    groupId: 2,
    titleI18n: 'shardAchUnlockable2_text',
    bars: [
      { id: 3, curI18n: 'currency_crystals', effDescI18n: 'sa_effdesc_3' },
      { id: 4, curI18n: 'currency_shards', effDescI18n: 'sa_effdesc_4' }
    ]
  },
  {
    groupId: 3,
    titleI18n: 'shardAchUnlockable3_text',
    bars: [
      { id: 5, reqDescI18n: 'sa_effdesc_5_1', effDescI18n: 'sa_effdesc_5_2' },
      { id: 6, reqDescI18n: 'sa_effdesc_6_1', effDescI18n: 'sa_effdesc_6_2' }
    ]
  },
  {
    groupId: 4,
    titleI18n: 'shardAchUnlockable4_text',
    bars: [
      { id: 7, reqDescI18n: 'sa_effdesc_7_1', effDescI18n: 'sa_effdesc_7_2' },
      { id: 8, reqDescI18n: 'sa_effdesc_8_1', effDescI18n: 'sa_effdesc_8_2' }
    ]
  },
  {
    groupId: 5,
    titleI18n: 'shardAchUnlockable5_text',
    bars: [
      { id: 9, reqDescI18n: 'sa_effdesc_9_1', effDescI18n: 'sa_effdesc_9_2' },
      { id: 10, reqDescI18n: 'sa_effdesc_10_1', effDescI18n: 'sa_effdesc_10_2' }
    ]
  }
];

function initShardAchievementsUI() {
  const container = document.getElementById('shardAchievementsList');
  if (!container) return;

  container.innerHTML = SHARD_ACHS_CONFIG.map(group => {
    const gid = group.groupId;

    const barsHtml = group.bars.map(b => {
      const bid = b.id;
      // В первых двух группах используется валюта, в остальных — кастомный текст требования
      const reqUnitHtml = b.curI18n 
        ? `<span data-i18n="${b.curI18n}"></span>` 
        : `<span data-i18n="${b.reqDescI18n}"></span>`;

      return `
        <div class="shardAchBarDiv shardUnlockableContainer progress-bar">
          <div class="shardAchBarBase">
            <div id="shardAchBar${bid}" class="shardAchBar"></div>
            <div class="shardAchBarGhost">
              <span class="shardAchBarGhostProgress">
                <ut><span data-i18n="sa_name_${bid}"></span> (<span id="sa_comp_${bid}">0</span>)</ut><br>
                <span id="sa_cur_${bid}">0</span>/<span id="sa_goal_${bid}">1</span> ${reqUnitHtml}<br>
                <span data-i18n="word_currently">Currently:</span> x<span id="sa_effect_${bid}">1</span> 
                <span data-i18n="${b.effDescI18n}"></span>
              </span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="column" style="width: 100%; align-items: center;">
        <button id="shardAchUnlockable${gid}" class="shardUnlockableBase shardAchUnlBase" onclick="unlockShardAch(${gid})">
          <span data-i18n="shardAchUnlockable${gid}_desc"></span><br>
          <span data-i18n="word_cost">Cost:</span> 1 <span data-i18n="currency_supercrystals">supercrystal</span>
        </button>

        <div id="shardAchBarDiv${gid}" class="shardAchBarRow" style="display: none; width: 100%; justify-content: center; gap: 15px;">
          ${barsHtml}
        </div>
      </div>
    `;
  }).join('');
}

const SUPERSHOP_ITEMS_CONFIG = {
    // 1. ПОКУПАЕМЫЕ (BUYABLES)
    buyables: {
        type: 'buyable',
        top: [
            // Страница 1 (Верх)
            [
                { 
                  id: 1, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', 
                  hprefix: 'x', hsuffix: '', hmode: 'boost' },
                { 
                  id: 2, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', 
                  hprefix: 'x', hsuffix: '', hmode: 'boost' },
                { 
                  id: 3, max() {  return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', 
                  hprefix: 'x', hsuffix: '', hmode: 'boost' },
                { 
                  id: 4, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', unlock: 'shop_unlock_post_prestige', 
                  hprefix: '+', hsuffix: '%', hmode: 'percent' },
                { 
                  id: 16, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', unlock: 'shop_unlock_post_prestige', 
                  hprefix: '-', hsuffix: '%', hmode: 'power' },
                { 
                  id: 5, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', unlock: 'shop_unlock_post_shards', 
                  hprefix: '-', hsuffix: '', hmode: 'boost' }
            ],
            // Страница 2 (Верх)
            [
                { 
                  id: 10, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', unlock: 'shop_unlock_post_reflash', 
                  hprefix: '+', hsuffix: '', hmode: 'number' },
                { 
                  id: 11, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', unlock: 'shop_unlock_post_reflash', 
                  hprefix: '+', hsuffix: '%', hmode: 'power' },
                { 
                  id: 12, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '-', suffix: '', mode: 'boost', sign: '', unlock: 'shop_unlock_post_computer', 
                  hprefix: '/', hsuffix: '', hmode: 'boost' },
                { 
                  id: 13, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', unlock: 'shop_unlock_post_computer', 
                  hprefix: '+', hsuffix: '%', hmode: 'percent' },
                { 
                  id: 14, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', unlock: 'shop_unlock_post_computer', 
                  hprefix: '+', hsuffix: '%', hmode: 'percent' },
                { 
                  id: 15, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', unlock: 'shop_unlock_post_computer', 
                  hprefix: '+', hsuffix: '%', hmode: 'percent' }
            ]
        ],
        bottom: [
            // Страница 1 (Низ)
            [
                { 
                  id: 6, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', unlock: 'shop_unlock_post_ach33', 
                  hprefix: '+', hsuffix: '', hmode: 'boost' },
                { 
                  id: 7, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', unlock: 'shop_unlock_post_challenge11', 
                  hprefix: '+', hsuffix: '%', hmode: 'number' },
                { 
                  id: 17, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'boost', unlock: 'shop_unlock_post_supercrystal', 
                  hprefix: '+', hsuffix: '%', hmode: 'power' },
                { 
                  id: 18, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', unlock: 'shop_unlock_post_supercrystal', 
                  hprefix: 'x', hsuffix: '', hmode: 'number' },
                { 
                  id: 8, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', unlock: 'shop_unlock_post_reflash', 
                  hprefix: '-', hsuffix: '', hmode: 'power' },
                { 
                  id: 9, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent', unlock: 'shop_unlock_post_reflash', 
                  hprefix: '-', hsuffix: '', hmode: 'power' }
            ],
            // Страница 2 (Низ)
            [
                { 
                  id: 19, max() { return SHOP_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: 'x', suffix: '', mode: 'number', unlock: 'shop_unlock_post_computer', 
                  hprefix: '-', hsuffix: '', hmode: 'power' }
            ]
        ]
    },

    // 2. ПОСТОЯННЫЕ (PERMANENT)
    permanent: {
        type: 'permanent',
        top: [
            // Страница 1 (Верх)
            [
                { id: 1, max: 5, unlock: 'shop_unlock_post_prestige' },
                { id: 2, max: 3, sign: '+', unit: '', unlock: 'shop_unlock_post_challenge11' },
                { id: 3, max: 5, sign: '^', unit: '', unlock: 'shop_unlock_post_challenge11' },
                { id: 4, max: 5, sign: '-', unit: '', unlock: 'shop_unlock_post_breakprestige' },
                { id: 5, max: 5, sign: '+', unit: '', unlock: 'shop_unlock_post_fortune' },
                { id: 6, max: 10, unlock: 'shop_unlock_post_reflash' }
            ],
            // Страница 2 (Верх)
            []
        ],
        bottom: [
            // Страница 1 (Низ)
            [
                { id: 7, max: 10, sign: '', unlock: 'shop_unlock_post_reflash' },
                { id: 8, max: 20, sign: 'x', unit: '', unlock: 'shop_unlock_post_reflash' },
                { id: 9, max: 10, unlock: 'shop_hidden' },
                { id: 10, max: 10, unlock: 'shop_hidden' },
                { id: 11, max: 10, sign: 'x', unit: '', unlock: 'shop_hidden' },
                { id: 12, max: 20, sign: 'x', unit: '', unlock: 'shop_hidden' }
            ],
            // Страница 2 (Низ)
            []
        ]
    },

    // 3. ОСОБЫЕ (SPECIAL)
    special: {
        type: 'special',
        top: [
            // Страница 1 (Верх)
            [
                { id: 6, unlock: 'shop_unlock_post_prestige' },
                { id: 1, unlock: 'shop_unlock_post_ach32' },
                { id: 2, unlock: 'shop_unlock_post_challenge11' },
                { id: 3, unlock: 'shop_unlock_post_challenge11' },
                { id: 4, unlock: 'shop_unlock_post_breakprestige' },
                { id: 5, unlock: 'shop_unlock_post_fortune' }
            ],
            // Страница 2 (Верх)
            []
        ],
        bottom: [
            // Страница 1 (Низ)
            [
                { id: 7, unlock: 'shop_unlock_post_computer' },
                { id: 8, unlock: 'shop_unlock_post_computer' }
            ],
            // Страница 2 (Низ)
            []
        ]
    },

    // 4. ПРЕДМЕТЫ (ITEMS)
    items: {
        type: 'items',
        top: [
            // Страница 1 (Верх)
            [
                { id: 1, max: 5, unlock: 'shop_unlock_post_challenge11' },
                { id: 2, max: 3, unlock: 'shop_unlock_post_challenge11' },
                { id: 3, max: 10, unlock: 'shop_unlock_post_challenge11' },
                { id: 4, max: 1, unlock: 'shop_unlock_post_computer' },
                { id: 5, max: 1, unlock: 'shop_unlock_post_computer' },
                { id: 6, max: 2, unlock: 'shop_unlock_post_computer' }
            ],
            // Страница 2 (Верх)
            []
        ],
        bottom: [
            // Страница 1 (Низ)
            [],
            // Страница 2 (Низ)
            []
        ]
    }
};

function renderShopRow(categoryKey, shelfType, rowItems, isFirstTabAndFirstPage = false) {
  const category = SUPERSHOP_ITEMS_CONFIG[categoryKey];
  const type = category.type;
  const isShown = isFirstTabAndFirstPage ? 'display: flex;' : 'display: none;';
  const rowClass = shelfType === 'top' ? 'shopShelfRowTop' : 'shopShelfRowBottom';

  if (!rowItems || rowItems.length === 0) {
    return `<div class="shopShelfRow ${rowClass} shop${capitalize(categoryKey)}Row" style="${isShown}"></div>`;
  }

  const cardsHtml = rowItems.map(item => {
    const id = item.id;
    const unlockClass = item.unlock ? item.unlock : '';
    const unlockStyle = (item.unlock || item.unlock === 'shop_hidden') ? 'style="display: none"' : '';

    if (type === 'buyable') {
    return `
      <div class="shopContainer ${unlockClass}" ${unlockStyle}>
        <button id="shopBuyableU${id}" class="shopButton item icon supercoin">
        <img>
        </button>

        <div id="tooltip-shopBuyableU${id}" class="tooltip" role="tooltip">
          <span class="tooltipShop">
            <div id="shop_hypercharge_title_b${id}"></div>
            <ut><span data-i18n="shop_b${id}_name"></span> (<span id="sb${id}_amount">0</span>/<span id="sb${id}_max">100</span>) [+<span id="sb${id}_bulk">1</span>]</ut><br>
            <span data-i18n="shop_b${id}_desc"></span><br>
            <span data-i18n="word_currently">Currently:</span> <span id="sb${id}_effect">0</span> 
            <span id="sb${id}_next_cont">=> <span id="sb${id}_neff">0</span></span><br>
            <div id="shop_hypercharge_b${id}"></div>
            <span id="sb${id}_cost_cont"><span data-i18n="word_cost">Cost:</span> <span id="sb${id}_cost">0</span> <span data-i18n="currency_supercoins">supercoins</span></span>
          </span>
          <div class="arrow" data-popper-arrow></div>
        </div>

        <div id="tooltip-shopBuyableU${id}_hyper" class="tooltip hypercoin_border" role="tooltip" style="opacity: 0">
          <div class="arrow hypercoin_arrow" data-popper-arrow></div>
        </div>

        <span id="shopBuyableU${id}Title" data-i18n="shop_b${id}_name"></span>
        <span id="shopBuyableU${id}Req">0/100</span>
      </div>
    `;
  }

    if (type === 'permanent') {
      const sign = item.sign ?? '+';
      const unit = item.unit ?? '%';
      return `
        <div class="shopContainer ${unlockClass}" ${unlockStyle}>
          <button id="shopPermanentU${id}" class="shopButton item icon supercoin"></button>
          <div id="tooltip-shopPermanentU${id}" class="tooltip" role="tooltip">
            <span class="tooltipShop">
              <ut><span data-i18n="shop_p${id}_name"></span> (<span id="sp${id}_amount">0</span>/<span id="sp${id}_max">${item.max}</span>)</ut><br>
              <span data-i18n="shop_p${id}_desc"></span><br>
              <span data-i18n="word_currently">Currently:</span> ${sign}<span id="sp${id}_effect">0</span>${unit} <span id="sp${id}_next_cont">=> ${sign}<span id="sp${id}_neff">0</span>${unit}</span><br>
              <span id="sp${id}_cost_cont"><span data-i18n="word_cost">Cost:</span> <span id="sp${id}_cost">0</span> <span data-i18n="currency_supercoins">supercoins</span></span>
            </span>
            <div class="arrow" data-popper-arrow></div>
          </div>
          <span id="shopPermanentU${id}Title" data-i18n="shop_p${id}_name"></span>
          <span id="shopPermanentU${id}Req">0/${item.max}</span>
        </div>
      `;
    }

    if (type === 'special') {
      return `
        <div class="shopContainer ${unlockClass}" ${unlockStyle}>
          <button id="shopSingleU${id}" class="shopButton item icon supercoin"></button>
          <div id="tooltip-shopSingleU${id}" class="tooltip" role="tooltip">
            <span class="tooltipShop">
              <ut data-i18n="shop_u${id}_name"></ut><br>
              <span data-i18n="shop_u${id}_desc"></span><br>
              <span id="su${id}s_cost_cont"><span data-i18n="word_cost">Cost:</span> <span id="su${id}s_cost">0</span> <span data-i18n="currency_supercoins">supercoins</span></span>
            </span>
            <div class="arrow" data-popper-arrow></div>
          </div>
          <span id="shopSingleU${id}Title" data-i18n="shop_u${id}_name"></span>
          <span id="shopSingleU${id}Req">0/1</span>
        </div>
      `;
    }

    if (type === 'items') {
      return `
        <div class="shopContainer ${unlockClass}" ${unlockStyle}>
          <button id="shopItem${id}" class="shopButton shopItemButton item icon supercoin"></button>
          <button id="useShopItem${id}" class="useButton supercoin" data-i18n="useTitle">Use</button>
          <div id="tooltip-shopItem${id}" class="tooltip" role="tooltip">
            <span class="tooltipShop">
              <ut><span data-i18n="shop_i${id}_name"></span> (<span id="si${id}_amount">0</span>/<span id="si${id}_max">${item.max}</span>)</ut><br>
              <span data-i18n="shop_i${id}_desc"></span><br>
              <span id="si${id}_cost_cont"><span data-i18n="word_cost">Cost:</span> <span id="si${id}_cost">0</span> <span data-i18n="currency_supercoins">supercoins</span></span>
            </span>
            <div class="arrow" data-popper-arrow></div>
          </div>
          <span id="shopItem${id}Title" data-i18n="shop_i${id}_name"></span>
          <span id="shopItem${id}Req">0/${item.max}</span>
        </div>
      `;
    }
  }).join('');

  return `<div class="shopShelfRow ${rowClass} shop${capitalize(categoryKey)}Row" style="${isShown}">${cardsHtml}</div>`;
}

const SHOP_BUYABLE_DOM = {};

function initSuperShopUI() {
    const topShelf = document.getElementById('shopShelfTop');
    const bottomShelf = document.getElementById('shopShelfBottom');
    if (!topShelf || !bottomShelf) return;

    const categories = ['buyables', 'permanent', 'special', 'items'];

    let topHtml = '';
    let bottomHtml = '';

    categories.forEach((catKey, index) => {
      const isFirst = index === 0;
      const cat = SUPERSHOP_ITEMS_CONFIG[catKey];
      cat.top.forEach((pageItems, pIdx) => {
        topHtml += renderShopRow(catKey, 'top', pageItems, isFirst && pIdx === 0);
      });

      cat.bottom.forEach((pageItems, pIdx) => {
        bottomHtml += renderShopRow(catKey, 'bottom', pageItems, isFirst && pIdx === 0);
      });
    });

    topShelf.innerHTML = topHtml;
    bottomShelf.innerHTML = bottomHtml;

    // === ПРИВЯЗКА СЛУШАТЕЛЕЙ СУПЕРЛАВКИ ===

    // 1. Покупаемые (Buyables 1-19) через менеджер магазина
    if (typeof SHOP_BUYABLE_UPGRADES !== 'undefined') {
        SHOP_BUYABLE_UPGRADES._keys.forEach(id => {
            const btn = document.getElementById(`shopBuyableU${id}`);
            if (btn) {
                btn.addEventListener('click', () => buyUpgrade('shop', id));
            }
        });
    }

    // 2. Постоянные (Permanent 1-12)
    if (typeof SHOP_PERMANENT_UPGRADES !== 'undefined') {
        SHOP_PERMANENT_UPGRADES._keys.forEach(id => {
            const btn = document.getElementById(`shopPermanentU${id}`);
            if (btn) {
                btn.addEventListener('click', () => SHOP_PERMANENT_UPGRADES.buy(id));
            }
        });
    }

    // 3. Особые (Special 1-8)
    if (typeof SHOP_SPECIAL_UPGRADES !== 'undefined') {
        SHOP_SPECIAL_UPGRADES._keys.forEach(id => {
            const btn = document.getElementById(`shopSingleU${id}`);
            if (btn) {
                btn.addEventListener('click', () => SHOP_SPECIAL_UPGRADES.buy(id));
            }
        });
    }

    // 4. Предметы: покупка и использование (Items 1-6)
    if (typeof SHOP_ITEMS !== 'undefined') {
        SHOP_ITEMS._keys.forEach(id => {
            const buyBtn = document.getElementById(`shopItem${id}`);
            if (buyBtn) {
                buyBtn.addEventListener('click', () => SHOP_ITEMS.buy(id));
            }

            const useBtn = document.getElementById(`useShopItem${id}`);
            if (useBtn) {
                useBtn.addEventListener('click', () => SHOP_ITEMS[id].useItem());
            }
        });
    }

    // 5. Кнопка сброса Суперлавки
    const respecShopBtn = document.getElementById('respecShop');
    if (respecShopBtn) {
        respecShopBtn.removeAttribute('onclick');
        respecShopBtn.addEventListener('click', () => SHOP_BUYABLE_UPGRADES.respec());
    }

    const hyperChargeShop = document.getElementById('hyperChargeShop');
    if (hyperChargeShop) {
        hyperChargeShop.removeAttribute('onclick');
        hyperChargeShop.addEventListener('click', hyperize);
    }
    
    
}

function fillShopUpgsDom() {
    const cfgMap = {};
    [...SUPERSHOP_ITEMS_CONFIG.buyables.top.flat(), ...SUPERSHOP_ITEMS_CONFIG.buyables.bottom.flat()]
        .forEach(item => cfgMap[item.id] = item);

    SHOP_BUYABLE_UPGRADES._keys.forEach(i => {
        const cfg = cfgMap[i] || {};
        SHOP_BUYABLE_DOM[i] = {
            amount: document.getElementById(`sb${i}_amount`),
            max: document.getElementById(`sb${i}_max`),
            bulk: document.getElementById(`sb${i}_bulk`),
            effect: document.getElementById(`sb${i}_effect`),
            neff: document.getElementById(`sb${i}_neff`),
            nextCont: document.getElementById(`sb${i}_next_cont`),
            costCont: document.getElementById(`sb${i}_cost_cont`),
            cost: document.getElementById(`sb${i}_cost`),
            req: document.getElementById(`shopBuyableU${i}Req`),
            prefix: cfg.prefix ?? '+',
            suffix: cfg.suffix ?? '%',
            mode: cfg.mode ?? 'boost',
            hprefix: cfg.hprefix ?? '+',
            hsuffix: cfg.hsuffix ?? '%',
            hmode: cfg.hmode ?? 'boost',
            heff: null,
            nheff: null,
            nextHCont: null,
            hcost: document.getElementById(`sb${i}_hcost`)
        };
    });
}

const DIGITALSHOP_ITEMS_CONFIG = {
    // 1. ПОКУПАЕМЫЕ (BUYABLES)
    buyables: {
        type: 'buyable',
        top: [
            // Страница 1 (Верх)
            [
                { 
                  id: 1, max() { return DIGITAL_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent'
                },
                { 
                  id: 2, max() { return DIGITAL_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent'
                },
                { 
                  id: 3, max() { return DIGITAL_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent'
                },
                { 
                  id: 4, max() { return DIGITAL_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent'
                },
                { 
                  id: 5, max() { return DIGITAL_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent'
                },
                { 
                  id: 6, max() { return DIGITAL_BUYABLE_UPGRADES[this.id].maxAmount }, 
                  prefix: '+', suffix: '%', mode: 'percent'
                },
            ],
        ]
    }
}

function renderDigitalShopRow(categoryKey, shelfType, rowItems, isFirstTabAndFirstPage = false) {
  const category = DIGITALSHOP_ITEMS_CONFIG[categoryKey];
  const type = category.type;
  const isShown = isFirstTabAndFirstPage ? 'display: flex;' : 'display: none;';
  const rowClass = shelfType === 'top' ? 'digitalShopShelfRowTop' : 'digitalShopShelfRowBottom';

  if (!rowItems || rowItems.length === 0) {
    return `<div class="digitalShopShelfRow ${rowClass} digitalShop${capitalize(categoryKey)}Row" style="${isShown}"></div>`;
  }

  const cardsHtml = rowItems.map(item => {
    const id = item.id;
    const unlockClass = item.unlock ? item.unlock : '';
    const unlockStyle = (item.unlock || item.unlock === 'shop_hidden') ? 'style="display: none"' : '';

    if (type === 'buyable') {
      return `
        <div id="digitalContainer${id}" class="shopContainer ${unlockClass}" ${unlockStyle}>
          <button id="digitalBuyableU${id}" class="shopButton item icon digitalcoin">
            <img>
          </button>
          <div id="tooltip-digitalBuyableU${id}" class="tooltip" role="tooltip">
            <span class="tooltipShop">
              <ut><span data-i18n="dig_shop_b${id}_name"></span> (<span id="dsb${id}_amount">0</span>/<span id="dsb${id}_max">100</span>)</ut><br>
              <span data-i18n="dig_shop_b${id}_desc"></span><br>
              <span data-i18n="word_currently">Currently:</span> +<span id="dsb${id}_effect">0</span>%
              <span id="dsb${id}_next_cont">=> +<span id="dsb${id}_neff">0</span>%</span><br>
              <span id="dsb${id}_cost_cont"><span data-i18n="word_cost">Cost:</span> <span id="dsb${id}_cost">0</span> <span data-i18n="shop_digitalcoins_cost_2">digital coins</span></span>
            </span>
            <div class="arrow" data-popper-arrow></div>
          </div>

          <span id="digitalShopBuyableU${id}Title" data-i18n="dig_shop_b${id}_name"></span>
          <span id="digitalShopBuyableU${id}Req">0/100</span>
        </div>
      `;
    }
    return '';
  }).join('');

  return `<div class="digitalShopShelfRow ${rowClass} digitalShop${capitalize(categoryKey)}Row" style="${isShown}">${cardsHtml}</div>`;
}

function initDigitalShopUI() {
    const topShelf = document.getElementById('digitalshopShelfTop');
    const bottomShelf = document.getElementById('digitalshopShelfBottom');
    if (!topShelf || !bottomShelf) return;

    const categories = ['buyables'];

    let topHtml = '';
    let bottomHtml = '';

    categories.forEach((catKey, index) => {
      const isFirst = index === 0;
      const cat = DIGITALSHOP_ITEMS_CONFIG[catKey];
      cat.top.forEach((pageItems, pIdx) => {
        topHtml += renderDigitalShopRow(catKey, 'top', pageItems, isFirst && pIdx === 0);
      });

      // cat.bottom.forEach((pageItems, pIdx) => {
      //   bottomHtml += renderDigitalShopRow(catKey, 'bottom', pageItems, isFirst && pIdx === 0);
      // });
    });

    topShelf.innerHTML = topHtml;
    bottomShelf.innerHTML = bottomHtml;

    // === ПРИВЯЗКА СЛУШАТЕЛЕЙ СУПЕРЛАВКИ ===

    // 1. Покупаемые (Buyables 1-19) через менеджер магазина
    if (typeof DIGITAL_BUYABLE_UPGRADES !== 'undefined') {
        DIGITAL_BUYABLE_UPGRADES._keys.forEach(id => {
            const btn = document.getElementById(`digitalBuyableU${id}`);
            if (btn) {
                btn.addEventListener('click', () => buyUpgrade('digital', id));
            }
        });
    }

    const respecDigitalShopBtn = document.getElementById('respecDigitalShop');
    if (respecDigitalShopBtn) {
        respecDigitalShopBtn.addEventListener('click', () => DIGITAL_BUYABLE_UPGRADES.respec());
    }
}

/**
 * Конфигурация доступных версий ченджлога, сгруппированная по мажорным релизам.
 */
const CHANGELOG_VERSIONS = {
  0: [
    "0.0", "0.1", "0.2", "0.3", "0.4", "0.5", "0.5.1", "0.6",
    "0.7", "0.7.1", "0.8", "0.8.0.1", "0.9", "0.9.1", "0.9.2",
    "0.10", "0.10.1", "0.11", "0.12", "0.12.1", "0.13", "0.14",
    "0.15", "0.15.x"
  ],
  1: [
    "1.0", "1.0.x", "1.1", "1.2", "1.2.x"
  ]
};

/**
 * Динамическая генерация кнопок версий и вкладок мажорных версий.
 */
function initChangelogUI() {
  const majorContainer = document.getElementById('majorVersionSelection');
  const chooserContainer = document.getElementById('versionChooser');
  if (!majorContainer || !chooserContainer) return;

  const majorKeys = Object.keys(CHANGELOG_VERSIONS);

  majorContainer.innerHTML = majorKeys.map((major, idx) => `
    <button onclick="switchVersion(${major})" class="narrowHeight narrowWidth ${idx === 0 ? 'active' : ''}">${major}.x</button>
  `).join('');

  chooserContainer.innerHTML = majorKeys.map((major, idx) => {
    const list = CHANGELOG_VERSIONS[major] || [];
    const buttonsHtml = list.map(ver => `
      <button onclick="displayChangelogVersion('${ver}')" class="version text medium">${ver}</button>
    `).join('');

    return `
      <div id="majorVersionGroup_${major}" class="versionButtons" style="${idx === 0 ? '' : 'display: none;'}">
        ${buttonsHtml}
      </div>
    `;
  }).join('');
}

/**
 * Переключение активной группы мажорной версии (0.x, 1.x...).
 */
function switchVersion(majorIndex) {
  const allGroups = document.querySelectorAll('#versionChooser .versionButtons');
  allGroups.forEach(g => { g.style.display = 'none'; });

  const targetGroup = document.getElementById(`majorVersionGroup_${majorIndex}`);
  if (targetGroup) targetGroup.style.display = 'flex';

  const majorButtons = document.querySelectorAll('#majorVersionSelection button');
  majorButtons.forEach((btn, idx) => {
    btn.classList.toggle('active', idx === Number(majorIndex));
  });
}

/**
 * Отображение описания конкретной версии.
 */
function displayChangelogVersion(versionKey) {
  const desc = text?.changelog?.[versionKey] || text?.changelog?.start || 'No data';
  showChangelog(desc);
}

/**
 * Вывод текста в окно описания с подсветкой активной кнопки.
 */
function showChangelog(content) {
  const descEl = document.getElementById('versionDescription');
  if (descEl) descEl.innerHTML = content;
}
   
/**
 * Конфигурация страниц раздела "Как играть", сгруппированная по категориям и условиям открытия.
 */
const HELP_SECTIONS_CONFIG = [
  {
    id: 'baseHelpGroup',
    unlocked: () => true,
    pages: [1, 2, 3, 4, 5, 6, 7, 13]
  },
  {
    id: 'prestigeHelpGroup',
    unlocked: () => (player.prestige?.resets >= 1) || (player.reflash?.resets >= 1),
    pages: [8, 9, 10, 14, 15, 16, 17, 18, 19, 20]
  },
  {
    id: 'challengeHelpGroup',
    unlocked: () => (player.challenge?.completed?.length >= 1) || (player.prestige?.resets >= 1) || (player.reflash?.resets >= 1),
    pages: [11, 12]
  },
  {
    id: 'reflashHelpGroup',
    unlocked: () => (player.reflash?.resets >= 1),
    pages: [21, 22, 23, 24, 25, 26, 27, 28, 29]
  }
];

/**
 * Динамическая сборка DOM-кнопок меню помощи с привязкой data-i18n.
 */
function initHelpUI() {
  const container = document.getElementById('helpPageChooser');
  if (!container) return;

  container.innerHTML = HELP_SECTIONS_CONFIG.map(sec => {
    const buttonsHtml = sec.pages.map(id => `
      <button onclick="selectHelpPage(${id})" id="helpTab${id}" class="version vertical text medium" data-i18n="help${id}Name">
        ${i18next?.t ? i18next.t(`help${id}Name`) : `Help ${id}`}
      </button>
    `).join('');

    return `
      <div id="${sec.id}" class="helpGroupSection" style="display: flex; flex-direction: column; width: 100%;">
        ${buttonsHtml}
      </div>
    `;
  }).join('');
}

/**
 * Проверка видимости групп по текущему прогрессу игрока.
 */
function updateHelpVisibility() {
  HELP_SECTIONS_CONFIG.forEach(sec => {
    const el = document.getElementById(sec.id);
    if (el) {
      el.style.display = sec.unlocked() ? 'flex' : 'none';
    }
  });
}

/**
 * Выбор и отображение конкретной страницы помощи.
 */
function selectHelpPage(id) {
  // Подсветка активной кнопки
  document.querySelectorAll('#helpPageChooser button').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.getElementById(`helpTab${id}`);
  if (activeBtn) activeBtn.classList.add('active');

  // Берём заголовок и контент из i18next или объекта text
  const title = i18next?.t ? i18next.t(`help${id}Name`) : (text?.helpTitle?.[id] || `Help ${id}`);
  const content = i18next?.t ? i18next.t(`help${id}`) : (text?.help?.[id] || '');

  showHelpPage(content, title);
}

/**
 * Рендер текста и заголовка в правый блок.
 */
function showHelpPage(content, title) {
  const titleEl = document.getElementById('helpPageTitle');
  const descEl = document.getElementById('helpDescription');

  if (titleEl) titleEl.textContent = title;
  if (descEl) descEl.innerHTML = content;
}

const CREDITS = {
    site: 'https://freesound.org',
    sfx: {
        '1': 'https://freesound.org/people/ChristmasKrumble666/sounds/763521/', // ChristmasKrumble666 - Lost Diary (BGM)
        '2': 'https://freesound.org/people/DeVern/sounds/414719/', // DeVern - Mouse Click
        '3': 'https://freesound.org/people/Mellau/sounds/506054/', // Mellau - Button Click 1, 2 & 3
        '4': 'https://freesound.org/people/Qvantor/sounds/878614/', // Qvantor - Gem Sparkle
        '5': 'https://freesound.org/people/cb9382/sounds/883996/', // cb9382 - Shard of glass 2
        '6': 'https://freesound.org/people/zenosounds/sounds/885341/', // zenosounds - UI Hover Magical Sparkle V06
        '7': 'https://freesound.org/people/FunWithSound/sounds/390729/'  // FunWithSound - Breaking Glass 3
    }
};

function renderCredits() {
    const container = document.getElementById('aboutGameCredits');
    if (!container) return;

    const siteText = i18next.t('aboutGameCredits.site');
    const siteName = i18next.t('aboutGameCredits.site_2');
    const sfxList = i18next.t('aboutGameCredits.sfx_credits', { returnObjects: true });

    const itemsHtml = Object.entries(sfxList)
        .map(([id, text]) => {
            const url = CREDITS.sfx[id] || '#';
            return `<div><a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a></div>`;
        })
        .join('');

    container.innerHTML = `
        ${siteText}<a href="${CREDITS.site}" target="_blank" rel="noopener noreferrer">${siteName}</a>
        <div class="credits-list">${itemsHtml}</div>
    `;
}