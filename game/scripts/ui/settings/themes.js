// --- PROGRESS BAR ---
function switchProgressBar(val) {
    player.cosmetics.progressBars.current = val;
    changeProgressBar(val);
}

function changeProgressBar(val) {
    const bar = document.getElementById("game-progress-bar");
    if (!bar) return;

    // Снимаем любые классы вида progressbar-optionN
    bar.className = bar.className.replace(/\bprogressbar-option\d+\b/g, '').trim();

    // option1 — базовый класс, для остальных просто добавляем класс по значению
    if (val && val !== 'option1') {
        bar.classList.add(`progressbar-${val}`);
    }

    const select = document.getElementById('changeProgressBar');
    if (select) select.value = val;
}

// --- THEME ---
const THEME_STYLES = {
    option2: {
        '--crystal': '#b67f33',
        '--prestige-upgrade': '#b67f33',
        '--break-prestige-upgrade': '#ca7e14',
        '--supercrystal': '#a86b15',
        '--reflash': '#b341e0',
        '--shard': '#f1b663',
        '--coin': '#df5050',
        '--rune': '#dd9632'
    },
    option3: {
        '--coin': 'limegreen',
        '--settings': 'lightgray',
        '--coin-upgrade': 'limegreen',
        '--supercoin': 'forestgreen',
        '--crystal': 'lightskyblue',
        '--prestige-upgrade': 'lightskyblue',
        '--shard': 'lightblue',
        '--supercrystal': 'royalblue',
        '--rune': 'royalblue',
        '--break-prestige-upgrade': 'royalblue',
        '--reflash': 'mediumspringgreen'
    }
};

const THEME_CSS_VARS = [
    '--crystal', '--prestige-upgrade', '--break-prestige-upgrade', '--supercrystal',
    '--reflash', '--shard', '--coin', '--rune', '--settings', '--coin-upgrade', '--supercoin'
];

function switchTheme(val) {
    player.cosmetics.themes.current = val;
    changeTheme(val);
}

function changeTheme(val) {
    const body = document.body;

    // Очищаем классы тем и CSS-переменные
    body.className = body.className.replace(/\btheme-option\d+\b/g, '').trim();
    THEME_CSS_VARS.forEach(v => document.documentElement.style.removeProperty(v));

    if (val && val !== 'option1') {
        body.classList.add(`theme-${val}`);
        const customVars = THEME_STYLES[val];
        if (customVars) {
            Object.entries(customVars).forEach(([prop, color]) => {
                document.documentElement.style.setProperty(prop, color);
            });
        }
    }

    if (typeof ALGORITHM_TREE !== 'undefined') ALGORITHM_TREE.updateStates();
    const select = document.getElementById('changeTheme');
    if (select) select.value = val;
}

// --- COIN ICON ---
function switchCoin(val) {
    player.cosmetics.coins.current = val;
    changeCoin(val);
}

function changeCoin(val) {
    const coin = document.getElementById("coinClicker");
    if (!coin) return;

    coin.className = coin.className.replace(/\bcoin-option\d+\b/g, '').trim();
    if (val && val !== 'option1') {
        coin.classList.add(`coin-${val}`);
    }

    const select = document.getElementById('changeCoinIcon');
    if (select) select.value = val;
}

function switchFont(val) {
    player.cosmetics.fonts.current = val;
    changeFont(val);
}

// Коэффициенты масштабирования только для шрифтов, где scale != 1.
// Ключи — option1, option2 и т.д.
const FONT_SCALES = {
    option3: 0.95, option4: 0.9,  option5: 0.85, option6: 0.9,
    option7: 0.85, option8: 0.85, option9: 0.9,  option10: 0.8,
    option12: 0.92, option13: 1.1, option14: 1.25
};

function switchFont(val) {
    player.cosmetics.fonts.current = val;
    changeFont(val);
}

function changeFont(val = 'option1', isInit = false) {
    const fontIndex = parseInt(val.replace('option', ''), 10) - 1;
    const fontList = SETTINGS_SELECTS_CONFIG.changeFont.options;

    let fontName = fontList[fontIndex] || fontList[0];

    fontName = fontName.replace(/\s*\(English\)/i, '').trim();

    const scale = FONT_SCALES[val] || 1;
    document.documentElement.style.setProperty('--font-scale', scale);
    document.documentElement.style.setProperty('--active-font', fontName)
    document.body.style.fontFamily = fontName;

    document.body.classList.toggle('text-hidden-mode', val === 'option11');

    // if (val === 'option7') {
    //     if (!player.settings.mutedAudio) {
    //         isInit ? setTimeout(playSong, 3000) : playSong();
    //     } else {
    //         THEMEOFTHEGREAT.currentTime = 0;
    //         THEMEOFTHEGREAT.pause();
    //     }
    // } else if (typeof THEMEOFTHEGREAT !== 'undefined') {
    //     THEMEOFTHEGREAT.currentTime = 0;
    //     THEMEOFTHEGREAT.pause();
    // }
    const select = document.getElementById('changeFont');
    if (select && select.value !== val) {
        select.value = val;
    }
}

// --- УНИВЕРСАЛЬНЫЙ ФИЛЬТР ДОСТУПНЫХ ОПЦИЙ (вместо 4 разных функций) ---
function updateCosmeticsSelector(selectId, unlockedKeys) {
    const select = document.getElementById(selectId);
    if (!select || !unlockedKeys) return;

    for (const opt of select.options) {
        opt.style.display = unlockedKeys.includes(opt.value) ? '' : 'none';
    }
}

function switchNotation(val) {
    player.settings.notation = val;
    changeNotation(val);
}

function changeNotation(val) {
    const select = document.getElementById('changeNotation');
    if (select) select.value = val;

    // Обновляем статические тексты и числа под новую нотацию
    if (typeof updateStaticTranslations === 'function') {
        updateStaticTranslations();
    }
}

// Обёртки для обратной совместимости вызовов:
function updateFontSelector() {
    updateCosmeticsSelector('changeFont', player.cosmetics.fonts.styles);
}
function updateProgressBarSelector() {
    updateCosmeticsSelector('changeProgressBar', player.cosmetics.progressBars.styles);
}
function updateThemeSelector() {
    updateCosmeticsSelector('changeTheme', player.cosmetics.themes.styles);
}
function updateCoinSelector() {
    updateCosmeticsSelector('changeCoinIcon', player.cosmetics.coins.styles);
}

