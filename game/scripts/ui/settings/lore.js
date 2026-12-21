const LORE = {
    has(id) { return player.settings.loreBoolean.includes(id); },

    unl(id) {
        if (!this.has(id)) {
            player.settings.loreBoolean.push(id);
            notify(text.notification.lore, 'mediumpurple', '500px');
            renderSavedLore()
            // Красим кнопку ТОЛЬКО один раз при получении
            let element = document.getElementsByClassName("loreChapter")[id - 1];
            if (element) element.classList.add("unlockedChapter");
        }
    },

    checkLore() {
        // Кэшируем количество глав, чтобы не дергать Object.keys каждый тик
        const totalChapters = Object.keys(this.conditions).length;
        
        for (let c = 1; c <= totalChapters; c++) {
            // Проверяем условие, только если глава еще не открыта
            if (!this.has(c) && this.conditions[c] && this.conditions[c]()) {
                this.unl(c);
                toggleBadges(['badge-settings-2', 'badge-misc-2', 'badge-lore'], true)
            }
        }
    },

    conditions: {
        1() { return player.coin.currency.gt(10) },
        2() { return player.coin.singleUpgrades.length > 0 },
        3() { return player.umultipliers > 0 },
        4() { return player.upowers > 0 },
        5() { return player.supercoin.total_currency > 1000 },
        6() { return player.prestige.total_currency.gt(0) },
        7() { return player.prestige.singleUpgrades.length > 0 },
        8() { return player.prestige.broken_currency.gt(0) },
        9() { return player.prestige.resets > 2 },
        10() { return player.coin.currency.gt(1e25) },
        11() { return player.supercrystal.currency > 0},
        12() { return player.minerals[1] > 0 || player.minerals[2] > 0 || player.minerals[3] > 0},
        13() { return SHOP_SPECIAL_UPGRADES.checkAmount(3)},
        14() { return BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(25) },
        15() { return player.uadders > 0 },
        16() { return player.ureducers > 0 },
        17() { return player.fortune.total_tokens >= 1 },
        18() { return player.balance.total_coins.plus >= 1 || player.balance.total_coins.minus >= 1},
        19() { return player.progressBarGoals.includes(22)},
        20() { return player.reflash.resets > 0},
        21() { return player.supercoin.this_reflash_currency > 10000 && player.reflash.resets > 0},
        22() { return player.reflash.computer[3] > 0},
        23() { return player.reflash.computer[5] > 0},
    }
}

function changePage(direction) { //пусть первая страница будет 1, а вторая 2 
    //смена страниц
    let minPage = 1, maxPage = Math.ceil(Math.max(...player.settings.loreBoolean) / 8)
    document.getElementsByClassName('left-lore-page')[ELS.page-1].style.display = 'none'
    document.getElementsByClassName('right-lore-page')[ELS.page-1].style.display = 'none'
    document.getElementsByClassName("leftPageTitle")[ELS.page-1].style.display = "none";
    document.getElementsByClassName("rightPageTitle")[ELS.page-1].style.display = "none";
    direction == 'right' ? ELS.page++ : ELS.page--;
    document.getElementsByClassName('left-lore-page')[ELS.page-1].style.display = 'grid'
    document.getElementsByClassName('right-lore-page')[ELS.page-1].style.display = 'grid'
    document.getElementsByClassName("leftPageTitle")[ELS.page-1].style.display = "block";
    document.getElementsByClassName("rightPageTitle")[ELS.page-1].style.display = "block";

    //чек максимума и минимума страниц и показывать стрелку
    if (ELS.page < maxPage)
        document.getElementsByClassName("right-arrow")[0].style.display = "block";
    else
        document.getElementsByClassName("right-arrow")[0].style.display = "none";
    if (ELS.page > minPage)
        document.getElementsByClassName("left-arrow")[0].style.display = "block";
    else   
        document.getElementsByClassName("left-arrow")[0].style.display = "none";

    //смена бумажек на страницах
    let leftPageButtons = document.getElementsByClassName("left-lore-page");
    let rightPageButtons = document.getElementsByClassName("right-lore-page");
}

function showChangelog(desc){
    ELS.verDesc.innerHTML = desc;
}
function showStory(chapter, title) {
    paperWindow.style.display = "flex"; myPopupBackdropSub.style.display = "flex";
    ELS.chapTitle.innerHTML = title;
    ELS.chapDesc.innerHTML = chapter;
}

const DIALOGUE_CONFIG = [
    // активирующие диалоги (они активируются условиями)
    { char: 2, stage: 1, check: () => player.coin.total_currency.gte(0) },
    { char: 3, stage: 1, after: [2, 1], image: null }, 
    { char: 2, stage: 2, check: () => player.coin.currency.gte(3) },
    { char: 2, stage: 3, check: () => player.coin.currency.gte(10) },
    { char: 2, stage: 4, check: () => player.coin.upgrades[1] >= 1 },
    { char: 2, stage: 5, check: () => player.coin.currency.gte(100_000) },
    { char: 2, stage: 6, check: () => player.coin.singleUpgrades.includes(11) },

    // 1 глава рост
    { char: 2, stage: 7, check: () => player.coin.upgrades[1] >= 100 },
    { char: 2, stage: 8, check: () => player.umultipliers > 0 },
    { char: 2, stage: 9, check: () => player.umultipliers >= 4 },
    { char: 2, stage: 10, check: () => player.supercoin.currency >= 1 },
    { char: 2, stage: 11, check: () => player.coin.singleUpgrades.length >= 10 },
    { char: 2, stage: 12, check: () => player.coin.currency.gte(1e15) },
    { char: 3, stage: 2, after: [2, 12], image: null }, 
    { char: 2, stage: 13, check: () => player.prestige.resets > 0 },
    { char: 3, stage: 3, after: [2, 13], image: null }, 
    { char: 2, stage: 17, check: () => player.coin.currency.gte(1e25)},
    { char: 3, stage: 4, check: () => checkChallenge_AtAll() }, 
    { char: 2, stage: 18, after: [3, 4], image: null }, 
    { char: 2, stage: 19, check: () => player.coin.currency.gte(1e35)},
    { char: 2, stage: 20, check: () => player.prestige.resets >= 100_000 },
    { char: 2, stage: 21, check: () => player.shop.special.includes(3) },
    { char: 2, stage: 22, check: () => player.prestige.currency.gte(1e15) },
    { char: 2, stage: 23, check: () => player.prestige.break.singles.includes(25) },
    { char: 3, stage: 5, after: [2, 23], image: null }, 
    { char: 2, stage: 24, after: [3, 5], image: null }, 
    { char: 2, stage: 25, after: [2, 24], image: null }, 

    // 2 глава разбить престиж
    { char: 2, stage: 26, check: () => player.coin.upgrades[2] >= 250 },
    { char: 2, stage: 27, check: () => player.coin.upgrades[2] >= 650 },
    { char: 4, stage: 1, after: [2, 27], image: null }, 
    { char: 2, stage: 28, after: [4, 1], image: null }, 
    { char: 2, stage: 29, check: () => FORTUNE_SINGLE_UPGRADES.checkAmount(31) },
    { char: 5, stage: 4, after: [2, 29], image: null }, 
    { char: 2, stage: 30, after: [5, 4], image: null }, 
    { char: 5, stage: 5, after: [2, 30], image: null }, 
    { char: 2, stage: 31, after: [5, 5], image: null }, 
    { char: 2, stage: 32, check: () => player.prestige.currency.gte(1e100) },
    { char: 3, stage: 6, after: [2, 32], image: null },
    { char: 2, stage: 33, check: () => player.coin.currency.gte("1.79e308")},
    { char: 3, stage: 7, after: [2, 33], image: null },  
    { char: 2, stage: 34, after: [3, 7], image: null }, 
    { char: 6, stage: 4, after: [2, 34], image: null }, 
    { char: 2, stage: 35, after: [6, 4], image: null }, 

    // 3 глава перепрошивание и осознавание
    { char: 2, stage: 36, check: () => player.reflash.resets > 0 },
    { char: 2, stage: 37, check: () => player.reflash.resets > 0 && player.supercoin.this_reflash_currency >= 10000 },
    { char: 2, stage: 38, check: () => player.reflash.algo.includes(51) },
    { char: 2, stage: 39, check: () => player.reflash.computer[1] >= 2 },
    { char: 2, stage: 40, check: () => player.reflash.computer[3] >= 3 },
    { char: 2, stage: 41, check: () => player.reflash.console.activation.break_infinity },
    { char: 2, stage: 42, check: () => player.reflash.console.activation.hypercoins },

    // Диалоги при открытий вкладок
    { char: 2, stage: 100, check: () => TabManager.currentMainTab == 'eventTab' },
    { char: 2, stage: 101, check: () => TabManager.currentSubTab == 'settingsSaveTab' },
    { char: 2, stage: 102, check: () => TabManager.currentSubTab == 'settingsGraphicTab' },
    { char: 2, stage: 103, check: () => TabManager.currentSubTab == 'settingsOtherTab' },
    { char: 2, stage: 104, check: () => TabManager.currentSubTab == 'settingsCosmeticsTab' },
    { char: 2, stage: 105, check: () => TabManager.currentSubTab == 'overdriveTab' },
    { char: 2, stage: 106, check: () => TabManager.currentSubTab == 'achsTab' },
    { char: 2, stage: 107, check: () => TabManager.currentSubTab == 'statisticsTab' },
    { char: 2, stage: 108, check: () => TabManager.currentSubTab == 'multipliersTab' },
    { char: 2, stage: 109, check: () => TabManager.currentSubTab == 'supershopTab' },
    { char: 1, stage: 6, after: [2, 109], image: null }, 
    { char: 2, stage: 110, after: [1, 6], image: null }, 
    { char: 1, stage: 7, after: [2, 110], image: null }, 
    { char: 2, stage: 111, after: [1, 7], image: null }, 
    { char: 2, stage: 112, check: () => TabManager.currentSubTab == 'digitalshopTab' },
    { char: 2, stage: 14, check: () => TabManager.currentSubTab == 'upgradesTab' },
    { char: 2, stage: 113, check: () => TabManager.currentSubTab == 'milestonesTab' },
    { char: 2, stage: 15, check: () => TabManager.currentSubTab == 'shardsTab' },
    { char: 2, stage: 16, check: () => TabManager.currentSubTab == 'automationTab' },
    { char: 2, stage: 114, check: () => TabManager.currentSubTab == 'challengeCoinTab' },
    { char: 2, stage: 115, check: () => TabManager.currentSubTab == 'superCrystalsTab' },
    { char: 2, stage: 116, check: () => TabManager.currentSubTab == 'mineralsTab' },
    { char: 2, stage: 117, check: () => TabManager.currentSubTab == 'shardAchsTab' },
    { char: 2, stage: 118, check: () => player.shard_achievements.length > 0 },
    { char: 2, stage: 120, check: () => TabManager.currentSubTab == 'fortuneTab' },
    { char: 4, stage: 2, after: [2, 120], image: null },
    { char: 5, stage: 1, after: [4, 2], image: null },
    { char: 2, stage: 121, after: [5, 1], image: null },
    { char: 5, stage: 2, after: [2, 121], image: null },
    { char: 2, stage: 122, after: [5, 2], image: null },
    { char: 5, stage: 3, after: [2, 122], image: null },
    { char: 2, stage: 123, after: [5, 3], image: null },
    { char: 2, stage: 124, check: () => TabManager.currentSubTab == 'balanceTab' },
    { char: 6, stage: 1, after: [2, 124], image: null },
    { char: 2, stage: 125, after: [6, 1], image: null },
    { char: 6, stage: 2, after: [2, 125], image: null },
    { char: 2, stage: 126, after: [6, 2], image: null },
    { char: 6, stage: 3, after: [2, 126], image: null },
    { char: 2, stage: 127, after: [6, 3], image: null },
    { char: 2, stage: 128, check: () => TabManager.currentSubTab == 'challengePrestigeTab' },
    { char: 3, stage: 6, after: [2, 128], image: null }, 
    { char: 2, stage: 129, after: [3, 6], image: null }, 
    { char: 2, stage: 130, check: () => TabManager.currentSubTab == 'reflashUpgradesTab' },
    { char: 2, stage: 131, check: () => TabManager.currentSubTab == 'acceleratorTab' },
    { char: 2, stage: 132, check: () => TabManager.currentSubTab == 'algorithmTab' },
    { char: 2, stage: 133, check: () => TabManager.currentSubTab == 'computerTab' },
    { char: 2, stage: 134, check: () => COMPUTER.sum_watt() > 0 },
    { char: 2, stage: 135, check: () => TabManager.currentSubTab == 'automechanismsTab' },
    { char: 2, stage: 136, check: () => TabManager.currentSubTab == 'consoleTab' },
    { char: 2, stage: 137, after: [2, 136], image: null }, 
    { char: 2, stage: 139, check: () => TabManager.currentSubTab == 'hypershopTab' }, 
    { char: 2, stage: 140, check: () => TabManager.currentSubTab == 'supershopTab' && player.reflash.console.activation.hypercoins },
    { char: 2, stage: 141, check: () => player.settings.hypercharge_activated }
];

const DIALOGUES = {
    has(cid, id) {
        return player.settings.dialogueBoolean[cid]?.includes(id) || false;
    },

    unl(cid, id, image = null) {
        if (!player.settings.dialogueBoolean[cid]) {
            player.settings.dialogueBoolean[cid] = [];
        }
        if (!this.has(cid, id)) {
            player.settings.dialogueBoolean[cid].push(id);
            openDialogueWindow(cid, id, image);
        }
    },

    check() {
        for (const item of DIALOGUE_CONFIG) {
            if (!item.check) continue; 
            if (!this.has(item.char, item.stage) && item.check()) {
                this.unl(item.char, item.stage, item.image || null);
                break; 
            }
        }
    },

    checkAdditional() {
        const nextItem = DIALOGUE_CONFIG.find(item =>
            item.after &&
            item.after[0] === DialogueSystem.activeChar &&
            item.after[1] === DialogueSystem.activeStage
        );

        if (nextItem) {
            this.unl(nextItem.char, nextItem.stage, nextItem.image || null);
        }
    }
};

function checkAndOpenAdditionalWindow(reqCharNum, reqDialogueNum) {
    if (
        DialogueSystem.activeChar === reqCharNum && // Если персонаж текущего диалога подходит под условия
        //text.talk[reqCharNum].progress[1] === reqStageNum && // Если стейдж текущего персонажа подходит под условия
        DialogueSystem.activeStage === reqDialogueNum // Если текущая реплика подходит под условия
    ) 
    return true
}