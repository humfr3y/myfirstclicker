const DISPLAY = {
    show(x, fallbackDisplay = 'flex') {
        const item = DISPLAY_DICTIONARY[x];
        if (!item) return;

        let el = item.element;
        if (typeof el === 'function') el = el();
        if (!el) return;

        const isMet = item.req();

        const targetDisplay = item.type === 'none'
            ? (isMet ? 'none' : fallbackDisplay)
            : (isMet ? item.type : 'none');

        if (el instanceof HTMLCollection) {
            for (let i = 0; i < el.length; i++) {
                if (el[i].style.display !== targetDisplay) {
                    el[i].style.display = targetDisplay;
                }
            }
            return;
        }

        if (el.style.display !== targetDisplay) {
            el.style.display = targetDisplay;
        }
    },

    check() {
        const keys = Object.keys(DISPLAY_DICTIONARY);
        for (let idx = 0; idx < keys.length; idx++) {
            const i = keys[idx];
            const item = DISPLAY_DICTIONARY[i];
            if (!item) continue;

            const el = typeof item.element === 'function' ? item.element() : item.element;
            if (!el) continue;

            let fallbackDisplay = 'flex';
            if (!(el instanceof HTMLCollection) && (el.classList.contains('automationUpgrade') || el.classList.contains('automationUpgrade2'))) {
                fallbackDisplay = 'block';
            }

            this.show(i, fallbackDisplay);
        }
    }
};
const DISPLAY_DICTIONARY = {
    1: { type: 'block', element: () => document.getElementById('maxbuy'), req: () => ACHS.has(15) },
    2: { type: 'block', element: () => document.getElementById('maxOrNoUpgrades'), req: () => ACHS.has(15) },
    3: { type: 'block', element: () => document.getElementById('doPrestige'), req: () => ACHS.has(20) },
    4: { type: 'block', element: () => document.getElementById('crystalCount'), req: () => ACHS.has(21) },
    5: { type: 'flex', element: () => document.getElementById('prestigeSelect'), req: () => ACHS.has(21) },
    6: { type: 'flex', element: () => document.getElementById('prestigeStats'), req: () => ACHS.has(21) },
    7: { type: 'block', element: () => document.getElementById('maxBuyPrestige'), req: () => MILESTONES.has(10) && player.reflash.resets == 0 },
    8: { type: 'flex', element: () => document.getElementById('singleAutomationContainer'), req: () => MILESTONES.has(2) },
    9: { type: 'flex', element: () => document.getElementById('buyableAutomationContainer'), req: () => MILESTONES.has(3) },
    10: { type: 'flex', element: () => document.getElementById('umultiplierAutomationContainer'), req: () => MILESTONES.has(4) },
    11: { type: 'flex', element: () => document.getElementById('upowerAutomationContainer'), req: () => MILESTONES.has(5) },
    12: { type: 'flex', element: () => document.getElementById('prestigeAutomationContainer'), req: () => MILESTONES.has(8) },
    13: { type: 'flex', element: () => document.getElementById('superCrystalsSelect'), req: () => player.progressBarGoals.includes(15) },
    14: { type: 'flex', element: () => document.getElementById('mineralsSelect'), req: () => MILESTONES.has(17) },
    15: { type: 'flex', element: () => document.getElementById('challengeSelect'), req: () => player.progressBarGoals.includes(14) },
    16: { type: 'block', element: () => document.getElementById('prestigeHelpDiv'), req: () => ACHS.has(21) },
    17: { type: 'block', element: () => document.getElementById('modernizeButton'), req: () => SHOP_SPECIAL_UPGRADES.checkAmount(2) },
    18: { type: 'block', element: () => document.getElementById('harshUmulti'), req: () => checkChallenge_Specific([5,7], [1,2,7]) },
    19: { type: 'flex', element: () => document.getElementById('postE13SoftcapClick'), req: () => GAIN_COIN_CLICK.effect() >= 1e13 },
    20: { type: 'flex', element: () => document.getElementById('postE13SoftcapSecond'), req: () => GAIN_COIN_SECOND.effect() >= 1e13 },
    21: { type: 'flex', element: () => document.getElementById('postE13SoftcapSecond'), req: () => GAIN_COIN_SECOND.effect() >= 1e13 },
    22: { type: 'flex', element: () => document.getElementById('postE7SoftcapShard'), req: () => SHARD_EFFECT.effect() >= 1e7 },
    23: { type: 'flex', element: () => document.getElementById('shardsPerSecondText'), req: () => SHARD_UNLOCKABLES.checkUnlockable(1) },
    24: { type: 'none', element: () => document.getElementById('shardUnlockableBase1'), req: () => SHARD_UNLOCKABLES.checkUnlockable(1) },
    25: { type: 'flex', element: () => document.getElementById('shardClicker'), req: () => SHARD_UNLOCKABLES.checkUnlockable(2) },
    26: { type: 'none', element: () => document.getElementById('shardUnlockableBase2'), req: () => SHARD_UNLOCKABLES.checkUnlockable(2) },
    27: { type: 'flex', element: () => document.getElementById('shardBuyables'), req: () => SHARD_UNLOCKABLES.checkUnlockable(3) },
    28: { type: 'none', element: () => document.getElementById('shardUnlockableBase3'), req: () => SHARD_UNLOCKABLES.checkUnlockable(3) },
    29: { type: 'grid', element: () => document.getElementById('shardSingles'), req: () => SHARD_UNLOCKABLES.checkUnlockable(4) },
    30: { type: 'none', element: () => document.getElementById('shardUnlockableBase4'), req: () => SHARD_UNLOCKABLES.checkUnlockable(4) },
    31: { type: 'none', element: () => ELS.automationUpgradesArray[0], req: () => AUTOMATION_UPGRADES.single.time() <= 50 },
    32: { type: 'none', element: () => ELS.automationUpgradesArray[1], req: () => AUTOMATION_UPGRADES.buyable.time() <= 50 },
    33: { type: 'none', element: () => ELS.automationUpgradesArray[2], req: () => AUTOMATION_UPGRADES.umultiplier.time() <= 50 },
    34: { type: 'none', element: () => ELS.automationUpgradesArray[3], req: () => AUTOMATION_UPGRADES.upower.time() <= 50 },
    35: { type: 'none', element: () => ELS.automationUpgradesArray[4], req: () => AUTOMATION_UPGRADES.prestige.time() <= 50 },
    36: { type: 'flex', element: () => document.getElementById('prestigeModeDiv'), req: () => AUTOMATION_UPGRADES.prestige.time() <= 50 && MILESTONES.has(13) },
    37: { type: 'block', element: () => document.getElementById('increaseBulkBuyButton'), req: () => AUTOMATION_UPGRADES.buyable.time() <= 50 && MILESTONES.has(6) && AUTOMATION_UPGRADES.buyable.bulk() !== 512 },
    38: { type: 'flex', element: () => document.getElementById('umultiIntervalDiv'), req: () => AUTOMATION_UPGRADES.umultiplier.time() <= 50 },
    39: { type: 'flex', element: () => document.getElementById('upowerIntervalDiv'), req: () => AUTOMATION_UPGRADES.upower.time() <= 50 },
    40: { type: 'inline-block', element: () => document.getElementById('exitChallenge'), req: () => checkChallenge_SeparateType() },
    41: { type: 'flex', element: () => document.getElementById('overdriveSelect'), req: () => true },
    42: { type: 'block', element: () => document.getElementById('overdriveType1'), req: () => true },
    43: { type: 'block', element: () => document.getElementById('overdriveType2'), req: () => SHOP_SPECIAL_UPGRADES.checkAmount(1) },
    44: { type: 'block', element: () => document.getElementById('challengeHelpDiv'), req: () => player.progressBarGoals.includes(14) },
    45: { type: 'flex', element: () => document.getElementById('breakPrestigeSelect'), req: () => player.prestige.currency.gte(1e13) },
    46: { type: 'block', element: () => document.getElementById('uadderBoost'), req: () => BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(25) },
    47: { type: 'block', element: () => document.getElementById('ureducerBoost'), req: () => BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(25) },
    48: { type: 'none', element: () => ELS.automationUpgradesArray[5], req: () => AUTOMATION_UPGRADES.uadder.time() <= 50 },
    49: { type: 'flex', element: () => document.getElementById('uadderIntervalDiv'), req: () => AUTOMATION_UPGRADES.uadder.time() <= 50 },
    50: { type: 'flex', element: () => document.getElementById('shardAchBarDiv1'), req: () => SHARD_ACHIEVEMENTS.checkUnlocked(1) },
    51: { type: 'flex', element: () => document.getElementById('shardAchBarDiv2'), req: () => SHARD_ACHIEVEMENTS.checkUnlocked(2) },
    52: { type: 'flex', element: () => document.getElementById('shardAchBarDiv3'), req: () => SHARD_ACHIEVEMENTS.checkUnlocked(3) },
    53: { type: 'flex', element: () => document.getElementById('shardAchBarDiv4'), req: () => SHARD_ACHIEVEMENTS.checkUnlocked(4) },
    54: { type: 'flex', element: () => document.getElementById('shardAchBarDiv5'), req: () => SHARD_ACHIEVEMENTS.checkUnlocked(5) },
    55: { type: 'none', element: () => document.getElementById('shardAchUnlockable1'), req: () => SHARD_ACHIEVEMENTS.checkUnlocked(1) },
    56: { type: 'none', element: () => document.getElementById('shardAchUnlockable2'), req: () => SHARD_ACHIEVEMENTS.checkUnlocked(2) },
    57: { type: 'none', element: () => document.getElementById('shardAchUnlockable3'), req: () => SHARD_ACHIEVEMENTS.checkUnlocked(3) },
    58: { type: 'none', element: () => document.getElementById('shardAchUnlockable4'), req: () => SHARD_ACHIEVEMENTS.checkUnlocked(4) },
    59: { type: 'none', element: () => document.getElementById('shardAchUnlockable5'), req: () => SHARD_ACHIEVEMENTS.checkUnlocked(5) },
    60: { type: 'flex', element: () => document.getElementById('shardAchievementsSelect'), req: () => SHOP_SPECIAL_UPGRADES.checkAmount(3) },
    61: { type: 'flex', element: () => document.getElementById('challengesTimeSelect'), req: () => player.progressBarGoals.includes(14) },
    62: { type: 'flex', element: () => document.getElementById('recentPrestigesSelect'), req: () => player.progressBarGoals.includes(12) },
    63: { type: 'flex', element: () => document.getElementById('uadderAutomationContainer'), req: () => BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(25) },
    64: { type: 'block', element: () => document.getElementById('fortuneSelect'), req: () => player.supercrystal.total_currency >= 20 },
    65: { type: 'block', element: () => document.getElementById('balanceSelect'), req: () => FORTUNE_SINGLE_UPGRADES.checkAmount(31) },
    66: { type: 'flex', element: () => document.getElementsByClassName('A-rarity'), req: () => FORTUNE_SINGLE_UPGRADES.checkAmount(12) },
    67: { type: 'flex', element: () => document.getElementsByClassName('S-rarity'), req: () => FORTUNE_SINGLE_UPGRADES.checkAmount(21) },
    68: { type: 'flex', element: () => document.getElementsByClassName('EX-rarity'), req: () => FORTUNE_SINGLE_UPGRADES.checkAmount(32) },
    69: { type: 'flex', element: () => document.getElementById('aquamarineMineral'), req: () => SHOP_SPECIAL_UPGRADES.checkAmount(5) },
    70: { type: 'inline-block', element: () => document.getElementById('exitPChallenge'), req: () => checkChallenge_SeparateType('prestige') },
    71: { type: 'flex', element: () => document.getElementById('breakPUs'), req: () => BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(25)},
    72: { type: 'block', element: () => document.getElementById('doReflash'), req: () => player.prestige.challenge.completed.length >= 4 || player.reflash.resets >= 1},
    73: { type: 'block', element: () => document.getElementById('challengePrestigeSelect'), req: () => player.progressBarGoals.includes(22) || player.reflash.resets >= 1},
    74: { type: 'flex', element: () => document.getElementById('prestigeChallengePair2'), req: () => player.prestige.challenge.completed.length >= 1 },
    75: { type: 'flex', element: () => document.getElementById('prestigeChallengePair3'), req: () => player.prestige.challenge.completed.length >= 2 },
    76: { type: 'flex', element: () => document.getElementById('prestigeChallengePair4'), req: () => player.prestige.challenge.completed.length >= 3 },
    77: { type: 'block', element: () => document.getElementById('helpTab22'), req: () => player.progressBarGoals.includes(22) },
    78: { type: 'block', element: () => document.getElementById('supercoinsGain'), req: () => SHOP_SPECIAL_UPGRADES.checkAmount(6) },
    79: { type: 'flex', element: () => document.getElementById('reflashSelect'), req: () => player.reflash.resets >= 1 },
    80: { type: 'block', element: () => document.getElementById('recentReflashes'), req: () => player.reflash.resets >= 1 },
    // 81: { type: 'block', element: () => document.getElementById('doReflash'), req: () => player.reflash.resets >= 1 },
    82: { type: 'block', element: () => document.getElementById('bitsCount'), req: () => player.reflash.resets >= 1 }, 
    83: { type: 'block', element: () => document.getElementById('worldSpeed'), req: () => player.reflash.acceleratorUpgrades[5] >= 1 }, 
    84: { type: 'flex', element: () => document.getElementsByClassName('shop_unlock_post_prestige'), req: () => player.prestige.resets >= 1 || player.reflash.resets >= 1}, 
    85: { type: 'flex', element: () => document.getElementsByClassName('shop_unlock_post_shards'), req: () => player.shard.unlockables.length >= 1 || player.reflash.resets >= 1}, 
    86: { type: 'flex', element: () => document.getElementsByClassName('shop_unlock_post_ach33'), req: () => ACHS.has(33) || player.reflash.resets >= 1}, 
    87: { type: 'flex', element: () => document.getElementsByClassName('shop_unlock_post_supercrystal'), req: () => player.supercrystal.total_currency >= 1 || player.reflash.resets >= 1}, 
    88: { type: 'flex', element: () => document.getElementsByClassName('shop_unlock_post_challenge11'), req: () => comCh(11) || player.reflash.resets >= 1}, 
    89: { type: 'flex', element: () => document.getElementsByClassName('shop_unlock_post_ach32'), req: () => ACHS.has(32) || player.reflash.resets >= 1}, 
    90: { type: 'flex', element: () => document.getElementsByClassName('shop_unlock_post_breakprestige'), req: () => BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(25) || player.reflash.resets >= 1}, 
    91: { type: 'flex', element: () => document.getElementsByClassName('shop_unlock_post_fortune'), req: () => player.fortune.total_tokens >= 1 || player.reflash.resets >= 1}, 
    92: { type: 'flex', element: () => document.getElementsByClassName('shop_unlock_post_reflash'), req: () => player.reflash.resets >= 1}, 
    93: { type: 'flex', element: () => document.getElementById('acceleratorU5_1'), req: () => ACCELERATOR.ratio() >= 100}, 
    94: { type: 'block', element: () => document.getElementById('acceleratorU5'), req: () => ACCELERATOR.ratio() < 100}, 
    95: { type: 'flex', element: () => document.getElementById('temporaryBonuses'), req: () => activeBonusPanel()},
    96: {type: 'block', element: () => document.getElementById('virusEffect'), req: () => player.virus.effect.time > 0},
    97: {type: 'block', element: () => document.getElementById('shopItem1Effect'), req: () => player.shop.items.timer[1] > 0},
    98: {type: 'block', element: () => document.getElementById('shopItem2Effect'), req: () => player.shop.items.timer[2] > 0},
    // 95: { type: 'flex', element: () => document.getElementById('digitalizationPreStart'), req: () => !player.event.digitalization.activated},
    // 96: { type: 'flex', element: () => document.getElementById('digitalizationEvent'), req: () => player.event.digitalization.activated},
    99: { type: 'flex', element: () => document.getElementById('ureducerAutomationContainer'), req: () => BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(25) && player.reflash.resets >= 1},
    100: { type: 'none', element: () => ELS.automationUpgradesArray[6], req: () => AUTOMATION_UPGRADES.ureducer.time() <= 50 },
    101: { type: 'flex', element: () => document.getElementById('ureducerIntervalDiv'), req: () => AUTOMATION_UPGRADES.ureducer.time() <= 50 },
    102: { type: 'block', element: () => document.getElementById('reflashHelpDiv'), req: () => player.reflash.resets >= 1 },
    103: { type: 'block', element: () => document.getElementById('maxBuyShards'), req: () => SHARD_UNLOCKABLES.checkUnlockable(3)},
    104: { type: 'flex', element: () => document.getElementsByClassName('shop_unlock_post_computer'), req: () => player.reflash.computer[3] >= 1 },
    105: {type: 'block', element: () => document.getElementById('shopItem4Effect'), req: () => player.shop.items.timer[4] > 0},
    106: {type: 'block', element: () => document.getElementById('shopItem5Effect'), req: () => player.shop.items.timer[5] > 0},
    107: {type: 'block', element: () => document.getElementById('shopItem6Effect'), req: () => player.shop.items.timer[6] > 0},
    108: { type: 'block', element: () => document.getElementById('overdriveType3'), req: () => SHOP_SPECIAL_UPGRADES.checkAmount(8) },
    109: { type: 'block', element: () => document.getElementById('autoMaxBuyPrestige'), req: () => MILESTONES.has(10) && player.reflash.resets > 0 },
    110: { type: 'flex', element: () => document.getElementById('computerSelect'), req: () => ALGORITHM_TREE.checkAmount(51) },
    111: { type: 'block', element: () => document.getElementById('autoMechanismsSelect'), req: () => player.reflash.computer[1] >= 2 },
    81: { type: 'flex', element: () => document.getElementById('reflashStats'), req: () => player.reflash.resets >= 1 },
    112: { type: 'flex', element: () => document.getElementById('consoleSelect'), req: () => player.reflash.computer[3] >= 3 },

    113: { type: 'flex', element: () => document.getElementById('topButtons'), req: () => player.settings.dialogueBoolean[2].includes(4) },
    114: { type: 'flex', element: () => document.getElementById('mainSubButtons'), req: () => player.settings.dialogueBoolean[2].includes(4) },
    115: { type: 'flex', element: () => document.getElementById('center'), req: () => player.settings.dialogueBoolean[2].includes(4) },
    116: { type: 'flex', element: () => document.getElementById('game-progress-bar'), req: () => player.settings.dialogueBoolean[2].includes(4) },
    117: { type: 'block', element: () => document.getElementById('coinGainPerSec'), req: () => player.settings.dialogueBoolean[2].includes(4) },
    118: { type: 'block', element: () => document.getElementById('umultiplierBoost'), req: () => player.settings.dialogueBoolean[2].includes(7) },
    119: { type: 'block', element: () => document.getElementById('upowerBoost'), req: () => player.settings.dialogueBoolean[2].includes(9) },
    120: { type: 'grid', element: () => document.getElementById('buyableUpgrades'), req: () => player.settings.dialogueBoolean[2].includes(3) },
    121: { type: 'grid', element: () => document.getElementById('singleUpgrades'), req: () => player.settings.dialogueBoolean[2].includes(5) },

    122: { type: 'block', element: () => document.getElementById('settingsSelect')?.parentElement, req: () => player.progressBarGoals.includes(2) },
    123: { type: 'block', element: () => document.getElementById('infoSelect'), req: () => player.progressBarGoals.includes(3) },
    124: { type: 'block', element: () => document.getElementById('achSelect'), req: () => player.progressBarGoals.includes(4) },
    125: { type: 'block', element: () => document.getElementById('shopSelect'), req: () => player.progressBarGoals.includes(6) },
    126: { type: 'block', element: () => document.getElementById('overdriveSelect'), req: () => player.progressBarGoals.includes(7) },
    127: { type: 'block', element: () => document.getElementById('eventSelect'), req: () => player.progressBarGoals.includes(9) },
    128: { type: 'block', element: () => document.getElementById('acceleratorSelect'), req: () => player.progressBarGoals.includes(25) },
    131: { type: 'block', element: () => document.getElementById('automationSelect'), req: () => player.progressBarGoals.includes(13) },

    129: { type: 'block', element: () => document.getElementById('uadderBoost'), req: () => player.settings.dialogueBoolean[2].includes(26) },
    130: { type: 'block', element: () => document.getElementById('ureducerBoost'), req: () => player.settings.dialogueBoolean[2].includes(27) },

    132: { type: 'block', element: () => document.getElementById('hypershopSelect'), req: () => player.progressBarGoals.includes(30) },
    133: { type: 'block', element: () => document.getElementById('hyperChargeShop'), req: () => player.progressBarGoals.includes(30) },
    134: { type: 'flex', element: () => document.getElementById('remembranceEvent'), req: () => player.event.remembrance.activated },

    135: { type: 'flex', element: () => document.getElementById('digitalContainer2'), req: () => player.progressBarGoals.includes(12) },
    136: { type: 'flex', element: () => document.getElementById('digitalContainer3'), req: () => player.progressBarGoals.includes(16) },
    137: { type: 'flex', element: () => document.getElementById('digitalContainer4'), req: () => player.progressBarGoals.includes(20) },
    138: { type: 'flex', element: () => document.getElementById('digitalContainer5'), req: () => player.progressBarGoals.includes(22) },
    139: { type: 'flex', element: () => document.getElementById('digitalContainer6'), req: () => player.progressBarGoals.includes(25) },

}
/**
 * Чекер на сброс ежедневной награды
 */
function resetDailyReward() {
    const currentDate = new Date();
    if (currentDate.getTime() > player.time.next_daily) { 
        let nextDay = new Date(currentDate);
        nextDay.setDate(nextDay.getDate() + 1);
        nextDay.setHours(0, 0, 0, 0);
        player.time.next_daily = nextDay.getTime();
        player.got_daily_reward = false;
        player.got_export_reward = false;
        player.fortune.daily_resets = FORTUNE_SINGLE_UPGRADES.checkAmount(23) ? 30 + SHOP_PERMANENT_UPGRADES[5].effect() : 15 + SHOP_PERMANENT_UPGRADES[5].effect() ;
    }
}

const TICK_RATES = { // (в милисекундах)
    FAST: 50,
    UI: 100,
    SLOW: 500,
    SECOND: 1000
}

const accumulators = {
    ui: 0,
    slow: 0,
    second: 0
}

let lastFrameTime = Date.now()
let auto_save_timer = 0

function mainLoop() {
    const now = Date.now()
    const rawDelta = Math.max((now - lastFrameTime) / 1000, 0)
    lastFrameTime = now

    // FAST TICK (каждые 50 мс)
    tickMath(rawDelta)

    const deltaMs = rawDelta * 1000
    accumulators.ui += deltaMs
    accumulators.slow += deltaMs
    accumulators.second += deltaMs

    // UI TICK (каждые 100 мс)
    if (accumulators.ui >= TICK_RATES.UI) {
        tickUI()
        accumulators.ui %= TICK_RATES.UI
    }

    // SLOW TICK (каждые 500 мс)
    if (accumulators.slow >= TICK_RATES.SLOW) {
        tickHeavyChecks()
        accumulators.slow %= TICK_RATES.SLOW
    }

    // SECOND TICK (каждые 1000 мс)
    if (accumulators.second >= TICK_RATES.SECOND) {
        tickSlowServices(accumulators.second / 1000)
        accumulators.second %= TICK_RATES.SECOND
    }

    player.time.savedTime = Date.now()
}

function tickMath(time) {
    const acceleratedTime = time * ACCELERATOR[5].effect()

    if (player.settings.auto_save) {
        auto_save_timer += time;
        if (auto_save_timer >= player.settings.autosave_interval / 1000) autoSaveThis();
    } else {
        auto_save_timer = 0;
    }
    updateCurrencies(time)

    updateItemsTimers(time)

    OVERDRIVE.tick();

    if (player.reflash.resets >= 1) {
        if (player.virus.activated) {
            VIRUS.check_goal()
            player.virus.time -= time
            VIRUS.update()
        }
        else VIRUS.check()
    
        if (player.virus.effect.time > 0) player.virus.effect.time -= time
    }
}

function tickUI() {
    updateAcceleratorButton()

    updateAllButtonsDisable()
    updateAllButtonsPurchased()

    ALGORITHM_TREE.updateStates()
    AUTOMECHANISMS.updateStates()

    SHOP_ITEMS.checkAllActiveItems()
    
    BALANCE.ratio()

    checkProgress()

    if (TabManager.isTabActive('infoTab')) {
        statsPerClickUpdate();
        statsPerSecondUpdate();
        statsGainUpdate();
        statsSuperCoinChanceUpdate();
        statsCrystalsUpdate();
        statsPrestigeUpdate();
        statsShardsPerClickUpdate();
        statsShardsPerSecondUpdate();
        statsShardsEffectUpdate();
        statsCritChanceUpdate();
        statsCritMultiUpdate();
        statsClickSimulationUpdate();
    }

    resetDailyReward()

    checkSuperUpgradesForTooltips()

    OVERDRIVE.update()
    SHARD_UNLOCKABLES.update()
    SUPERCRYSTAL_BAR.update()

    applyTranslations(TabManager.currentMainTab, TabManager.currentSubTab)
}

function tickHeavyChecks() {
    ACHS.checkAchievements();
    ACHS.checkRows();

    SHARD_ACHIEVEMENTS.check()

    LORE.checkLore()

    DISPLAY.check()

    DIALOGUES.check()
    
}

function tickSlowServices(elapsedSeconds) {
    updateTimers(elapsedSeconds)
    convert_time('game', 'total');
    convert_time('game', 'prestige');
    convert_time('game', 'reflash');

    convert_time('real', 'total');
    convert_time('real', 'prestige');
    convert_time('real', 'reflash');

    const currentDate = new Date();
    player.time.real.daily.timer = Math.max((player.time.next_daily - currentDate.getTime()) / 1000, 0);
    convert_time('real', 'daily');

    for (let i = 1; i <= 12; i++) {
        player.fortune.activatedBoosts[i].time = Math.max(player.fortune.activatedBoosts[i].time -= elapsedSeconds, 0);
    }

    player.time.game.average.timer = LAST_10_AVERAGE.prestige.game_time();
    convert_time('game', 'average');
    player.time.real.average.timer = LAST_10_AVERAGE.prestige.real_time();
    convert_time('real', 'average');

    clicksPerSecond = 0
}

function updateCurrencies(time) {
    const acceleratedTime = time * ACCELERATOR[5].effect()

    const coinGain = (GAIN_COIN_SECOND.effect()).mul(acceleratedTime)

    player.coin.currency = checkChallenge_AtAll() ?
    checkChallenge_SeparateType('prestige') ? 
    Decimal.min(player.coin.currency.add(coinGain), PRESTIGE_CHALLENGE.goals[player.prestige.challenge.activated]) :
    Decimal.min(player.coin.currency.add(coinGain), new Decimal("1e15")) : 
    player.reflash.console.activation.break_infinity ? 
    player.coin.currency.add(coinGain) :
    Decimal.min(player.coin.currency.add(coinGain), new Decimal("1.79e308"))

    player.coin.total_currency = player.reflash.console.activation.break_infinity ? 
    player.coin.total_currency.add(coinGain) :
    Decimal.min(player.coin.total_currency.add(coinGain), new Decimal("1.79e308"))

    player.coin.this_reflash_currency = player.reflash.console.activation.break_infinity ? 
    player.coin.this_reflash_currency.add(coinGain) :
    Decimal.min(player.coin.this_reflash_currency.add(coinGain), new Decimal("1.79e308"))

    const shardGain = GAIN_SHARD_SECOND.effect() * acceleratedTime
    player.shard.currency = Math.min(player.shard.currency + shardGain, 1.79e308)
    
    player.balance.neutral += GAIN_BALANCE_NEUTRAL.effect() * acceleratedTime;
    player.balance.scales_of_balance += GAIN_BALANCE_SCALES.effect() * acceleratedTime;

    const supercoinGain = SUPERCOIN_GAIN_SECOND.effect() * acceleratedTime

    player.supercoin.currency += supercoinGain
    player.supercoin.total_currency += supercoinGain
    player.supercoin.this_reflash_currency += supercoinGain
}

function updateTimers(time) {
    const acceleratedTime = time * ACCELERATOR[5].effect()

    player.time.game.total.timer += acceleratedTime
    player.time.game.prestige.timer += acceleratedTime
    player.time.game.reflash.timer += acceleratedTime

    player.time.real.total.timer += time;
    player.time.real.prestige.timer += time;
    player.time.real.reflash.timer += time;

    player.time.umultiplier += time * acceleratedTime
    player.time.upower += time * acceleratedTime
    player.time.uadder += time * acceleratedTime
    player.time.ureducer += time * acceleratedTime

    // if (player.event.digitalization.activated) {
    //     if (!player.event.digitalization.quests.daily.completed.includes(2)) player.event.digitalization.quests.daily.progress[1] += time
    //     if (!player.event.digitalization.quests.weekly.completed.includes(2)) player.event.digitalization.quests.weekly.progress[1] += time
    // }
}

const UPGRADE_MODULES = [
    // Слои
    UTILS_RESETS.umultiplier,
    UTILS_RESETS.upower,
    UTILS_RESETS.uadder,
    UTILS_RESETS.ureducer,

    // Монеты и престиж
    COIN_BUYABLE_UPGRADES,
    COIN_SINGLE_UPGRADES,
    PRESTIGE_BUYABLE_UPGRADES,
    PRESTIGE_SINGLE_UPGRADES,
    BREAKPRESTIGE_BUYABLE_UPGRADES,
    BREAKPRESTIGE_SINGLE_UPGRADES,

    // Осколки и магазин
    SHARD_BUYABLE_UPGRADES,
    SHARD_SINGLE_UPGRADES,
    SHOP_BUYABLE_UPGRADES,
    SHOP_PERMANENT_UPGRADES,
    SHOP_SPECIAL_UPGRADES,
    SHOP_ITEMS,

    // Прочее
    SUPERCRYSTAL_UPGRADES,
    MINERALS,
    FORTUNE_BUYABLE_UPGRADES,
    FORTUNE_SINGLE_UPGRADES,
    FORTUNE_BOOSTS,
    BALANCE_BUYABLE_UPGRADES,
    BALANCE_SINGLE_UPGRADES,
    REFLASH_BUYABLE_UPGRADES,
    REFLASH_SINGLES_UPGRADES,
    ACCELERATOR,
    COMPUTER
];

function updateAllButtonsDisable() {
    for (let i = 0; i < UPGRADE_MODULES.length; i++) {
        const mod = UPGRADE_MODULES[i];
        if (!mod) continue;

        // Если у модуля есть метод пакетного перебора — вызываем его
        if (typeof mod.checkDisable === 'function') {
            mod.checkDisable();
        } 
        // Если это одиночный компонент/сброс без менеджера ключей
        else if (typeof mod.disable === 'function') {
            mod.disable();
        }
    }
}

// Проверка купленных апгрейдов (зеленая рамка / скрытие)
function updateAllButtonsPurchased() {
    for (let i = 0; i < UPGRADE_MODULES.length; i++) {
        UPGRADE_MODULES[i].checkPurchased?.();
    }
}

function updateItemsTimers(time) {
    if (player.shop.items.timer[1] > 0) player.shop.items.timer[1] -= time
    if (player.shop.items.timer[2] > 0) player.shop.items.timer[2] -= time
    if (player.shop.items.timer[4] > 0) player.shop.items.timer[4] -= time
    if (player.shop.items.timer[5] > 0) player.shop.items.timer[5] -= time
    if (player.shop.items.timer[6] > 0) player.shop.items.timer[6] -= time
}