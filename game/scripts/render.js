window.addEventListener('DOMContentLoaded', startGame);

async function startGame() {
    const loadingScreen = document.getElementById('loadingScreen');
    const wholeGame = document.getElementById('wholeGame');
    const introVideo = document.getElementById('introVideo');

    // Таймер на гарантированные 2 секунды (2000 мс)
    const minDelayPromise = new Promise(resolve => setTimeout(resolve, 0)); //поменять на 2000 когда закончу

    // Промис загрузки локализации
    const localizationPromise = typeof window.initLocalization === 'function' 
        ? window.initLocalization() 
        : Promise.resolve();

    try {
        // Ждем выполнения обоих условий одновременно:
        // 1. Прошло не менее 2 секунд
        // 2. Локализация полностью загрузилась
        await Promise.all([minDelayPromise, localizationPromise]);

        // Инициализируем системы игры
        init();

        // Останавливаем видео интро
        if (introVideo) {
            introVideo.pause();
            introVideo.removeAttribute('src');
            introVideo.load();
        }

        // Плавное скрытие экрана загрузки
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

        player.time.savedTime = Date.now();
        setInterval(mainLoop, TICK_RATES.FAST);

    } catch (err) {
        console.error('Ошибка инициализации игры:', err);
        // Даже при сбое выдерживаем паузу перед показом аварийного экрана
        await minDelayPromise;
        if (loadingScreen) loadingScreen.style.display = 'none';
        if (wholeGame) wholeGame.style.display = 'block';
        document.documentElement.style.overflowY = 'auto';
        setInterval(mainLoop, TICK_RATES.FAST);
    }
}

function init() {
    // Инициализация TabManager для кеширования вкладок
    if (typeof TabManager !== 'undefined' && TabManager.init) {
        TabManager.init();
    }

    checkNaNs();
    initOfflineWindow();
    initBadges();
    
    OVERDRIVE.init();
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
    updateStaticTranslations()
    generateOverdriveUI()
    showStats(0)

    convertToDecimals()
}

window.addEventListener('resize', drawTreeLines);

