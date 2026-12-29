window.addEventListener('DOMContentLoaded', startGame);

function waitForAnyInput() {
    return new Promise(resolve => {
        const handler = (e) => {
            // Игнорируем случайные системные клавиши, если нужно, или принимаем вообще всё
            document.removeEventListener('pointerdown', handler);
            document.removeEventListener('keydown', handler);
            resolve();
        };
        document.addEventListener('pointerdown', handler, { once: true });
        document.addEventListener('keydown', handler, { once: true });
    });
}

function cleanupVideo(video) {
    if (!video) return;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.style.display = 'none';
}

async function startGame() {
    const loadingScreen = document.getElementById('loadingScreen');
    const wholeGame = document.getElementById('wholeGame');
    const terminalVideo = document.getElementById('terminalVideo');
    const loadingVideo = document.getElementById('loadingVideo');

    const localizationPromise = typeof window.initLocalization === 'function'
        ? window.initLocalization()
        : Promise.resolve();

    try {
        if (terminalVideo) {
            terminalVideo.play().catch(err => console.warn('Автозапуск terminal.mp4 заблокирован:', err));
        }
        await new Promise(resolve => setTimeout(resolve, 1500));

        if (terminalVideo) {
            terminalVideo.pause();
        }
        await waitForAnyInput();

        cleanupVideo(terminalVideo);

        if (loadingVideo) {
            loadingVideo.style.display = 'block';
            loadingVideo.play().catch(err => console.warn('Не удалось запустить loadingscreen.mp4:', err));
        }

        const loadingDelayPromise = new Promise(resolve => setTimeout(resolve, 1500));

        await Promise.all([loadingDelayPromise, localizationPromise]);

        init();

        cleanupVideo(loadingVideo);

        if (loadingScreen) {
            loadingScreen.style.transition = 'opacity 0.3s ease';
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 300);
        }

        document.documentElement.style.overflowY = 'auto';
        if (wholeGame) {
            wholeGame.style.display = 'block';
        }

        setInterval(mainLoop, TICK_RATES.FAST);

    } catch (err) {
        console.error('Ошибка инициализации игры:', err);
        cleanupVideo(terminalVideo);
        cleanupVideo(loadingVideo);
        if (loadingScreen) loadingScreen.style.display = 'none';
        if (wholeGame) wholeGame.style.display = 'block';
        document.documentElement.style.overflowY = 'auto';
        setInterval(mainLoop, TICK_RATES.FAST);
    }
}

function init() {
    const header = document.querySelector('.headerOfGame');
    const wholeGame = document.getElementById('wholeGame');
    if (header && wholeGame && wholeGame.contains(header)) {
        document.body.prepend(header);
    }

    clampShopPermanentUpgrades()
    TabManager.init();
    convertToDecimals()
    checkNaNs();
    initBadges();
    
    SHARD_UNLOCKABLES.init();
    SUPERCRYSTAL_BAR.init();
    initNotationSelect()
    initSettingsSelects()
    initDynamicUpgradesUI();
    initChallengesUI()
    initMilestonesUI()
    initMineralsUI();
    loadMineralOrder();
    initAutomationUI()
    initAutomation();
    initFortuneBoostsUI()
    initAcceleratorUI()
    initComputerUI()
    initAutoMechanismsUI()
    initShardAchievementsUI()
    initSuperShopUI()
    initDigitalShopUI()
    fillShopUpgsDom()

    for (let i = 1; i <= Object.keys(SHOP_BUYABLE_DOM).length; i++) {
        unlockHyperCharge(i)
    }

    initInputValues();

    checkCompletedChallenges();

    initAchievements();
    renderSavedAchievements();
    initEventTreasures();

    renderSavedLore();

    moveReflashVariables();
    initAlgoTree();
    renamePresets();
    
    initDoubleTapTransfer();

    deleteShopUnlockables();

    MILESTONES.checkMilestones();
    switchFont(player.cosmetics.fonts.current, true);
    resetDailyReward();

    enableMaxBuyAllPrestigeAutomation(false);
    initTooltips();

    // Обновляет список доступных тем, шрифтов, прогрессбаров...
    updateFontSelector();
    updateProgressBarSelector();
    updateThemeSelector();
    updateCoinSelector();
    updateBackgroundSelector()

    // Изменяют стили после загрузки всех значений.
    changeTheme(player.cosmetics.themes.current);
    changeCoin(player.cosmetics.coins.current);
    changeProgressBar(player.cosmetics.progressBars.current);

    // Если вирус активен то показываем его окно
    if (player.virus.activated) {
        const addVirus = document.getElementById('additionalVirusWindow');
        const virusWin = document.getElementById('virusWindow');
        if (addVirus) addVirus.style.display = 'block';
        if (virusWin) virusWin.style.display = 'block';
    }

    makeConsoleDraggable()
    generateOverdriveUI()
    OVERDRIVE.init()
    showStats(0)
    
    initChangelogUI()
    initHelpUI()

    renderCredits()

    if (player.settings.offline) initOfflineWindow();
    if (player.settings.offline) offlineGain()

    updateStaticTranslations()
    initCosmeticsListeners()

    if (player.settings.hypercharge_activated) {
        hyperize()
    }
    updateUtilsTitles()

    doConsoleCommand('start')

    startMusic()
}

window.addEventListener('resize', drawTreeLines);

