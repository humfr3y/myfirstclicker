 /**
 * Универсальная кнопка переключения версий (0.х, 1.х)
 * @param {Number} version - Главная версия.
 */
function switchVersion(version) {
    const buttons = [...document.getElementsByClassName('versionButtons')];
    buttons.forEach(el => {
        if (el) el.style.display = "none";
    });
    document.getElementsByClassName('versionButtons')[version].style.display = 'flex'
}