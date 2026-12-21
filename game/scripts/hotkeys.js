// Вызывает окно с Журналом изменений
document.addEventListener("keydown", function(event) {
    if ((event.key == "С" || event.key == "с" || event.key == "c" || event.key == "C") && !TabManager.isTabActive('consoleTab') && !TabManager.isTabActive('settingsOtherTab')) {
        changelog()
    }
});

// Вызывает окно с Главами
document.addEventListener("keydown", function(event) {
    if ((event.key == "L" || event.key == "l" || event.key == "д" || event.key == "Д") && !TabManager.isTabActive('consoleTab') && !TabManager.isTabActive('settingsOtherTab')) {
        gameLoreOpen()
    }
});

// Вызывает окно с Как играть?
document.addEventListener("keydown", function(event) {
    if ((event.key == "H" || event.key == "h" || event.key == "р" || event.key == "Р") && !TabManager.isTabActive('consoleTab') && !TabManager.isTabActive('settingsOtherTab')) {
        howToPlayOpen()
    }
});

// Выполняет сброс Престижа
document.addEventListener("keydown", function(event) {
    if ((event.key === "P" || event.key === "p" || event.key === "з" || event.key === "З") && player.prestige.total_currency.gte(new Decimal(1)) && !TabManager.isTabActive('consoleTab') && !TabManager.isTabActive('settingsOtherTab')) {
        PRESTIGE.doReset();
    }
});

// Выполняет сброс Перепрошивания
document.addEventListener("keydown", function(event) {
    if ((event.key == "R" || event.key == "r" || event.key == "к" || event.key == "К") && player.reflash.total_currency >= 1 && !TabManager.isTabActive('consoleTab') && !TabManager.isTabActive('settingsOtherTab')) {
        doReflash(false)
    }
});

document.addEventListener("keydown", function(event) {
    if ((event.key == "M" || event.key == "m" || event.key == "ь" || event.key == "Ь") && player.clicks.real >= 1000 && !TabManager.isTabActive('consoleTab') && !TabManager.isTabActive('settingsOtherTab')) {
        maxBuyCoinUpgradesAll();
    }
});