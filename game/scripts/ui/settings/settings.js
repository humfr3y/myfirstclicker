/* =========================================================================== \
                                -= SAVE FUNCTIONS =-
\ =========================================================================== */

/**
 * Выполняет сохранение (записывает данные в Локальное Хранилище)
 * @param {Boolean} isAuto - Активна если выполняется автосохранение, если false то не показывает уведомление
 */
function performSave(isAuto = false) {
    // Защита от повреждения сейва NaN-значениями
    if (isNaN(player.coin.currency) || isNaN(player.prestige.currency) || isNaN(player.shard.currency) || isNaN(player.coin.total_currency)) {
        console.error("Save prevented: NaN detected in currencies!");
        return;
    }

    auto_save_timer = 0;

    // Временно обнуляем оффлайн-доходы, чтобы не раздувать размер сейва, но сохраняем их для текущей сессии
    let tempOffline = { ...player.offline_gain };
    if (player.offline_gain) {
        player.offline_gain.time = 0;
        player.offline_gain.coin = 0;
        player.offline_gain.supercoin = 0;
        player.offline_GAIN_PRESTIGE_CRYSTALS = 0;
        player.offline_GAIN_PRESTIGE_RESETS = 0;
        player.offline_gain.shard = 0;
    }

    localStorage.setItem('SAVE_NUMBER', JSON.stringify(save_number));
    localStorage.setItem(getSaveKey(), JSON.stringify(player));
    if (!isAuto) notify(text.notification.save, 'limegreen');

    // Возвращаем доходы обратно в игру
    player.offline_gain = tempOffline;
}

/**
 * Функция сохранения которая выполняется при нажатии на кнопку "Сохранить игру".
 */
function saveGame() { 
    performSave(false); 
}
/**
 * Функция которая выполняется при автосохранении, если активно булевое значение.
 */
function autoSaveThis() { 
    if (player.settings.auto_save) performSave(true); 
}

document.getElementById('autosaveTimerSlider').oninput = function() { player.settings.autosave_interval = this.value; };

/* =========================================================================== \
                            -= SAVE SLOTS =-
\ =========================================================================== */

let save_number = 1;
// Получение определённого ключа сохранения (выбранное сохранение)
const getSaveKey = (num = save_number) => num === 1 ? 'player' : `player${num}`;

/**
 * Выбирает сохранение.
 * @param {Number} number - Порядковый номер сохранения.
 */
function chooseSave(number) {
    save_number = number;
    localStorage.setItem('SAVE_NUMBER', JSON.stringify(save_number));
    location.reload();
}

/**
 * Меняет имя слота сохранения.
 * @param {Number} slotNum - Номер слота от 1 до 5.
 */
function editSaveName(slotNum) {
    let savedDataStr = localStorage.getItem(getSaveKey(slotNum));
    let savedObj = savedDataStr ? JSON.parse(savedDataStr) : null;
    
    if (!savedObj && slotNum !== save_number) {
        notify("Сначала сохраните игру в этот слот!", "red");
        return;
    }

    let currentName = (savedObj && savedObj.saveName) ? savedObj.saveName : "";

    let promptMsg = player.settings.currentLanguage === 'ru' 
        ? "Введите новое название сохранения (оставьте пустым для сброса):" 
        : "Enter a new name for the save (leave blank to reset):";
        
    let newName = prompt(promptMsg, currentName);
    if (newName === null) return;
    let finalName = newName.trim();
    if (slotNum === save_number) {
        player.saveName = finalName;
    }
    if (savedObj) {
        savedObj.saveName = finalName;
        localStorage.setItem(getSaveKey(slotNum), JSON.stringify(savedObj));
    }
    changeSaveSlotsText();
}

/* =========================================================================== \
                                -= LOAD FUNCTIONS =-
\ =========================================================================== */

/**
 * Функция загрузки игры из Локального Хранилища
 */
function loadGame() {
    save_number = JSON.parse(localStorage.getItem('SAVE_NUMBER')) || 1;
    let storedData = localStorage.getItem(getSaveKey()); 
    // Если сохранение очень старое (где-то из 0.10) то выполняется эта функция
    if (localStorage.getItem('datasaving') != null && !storedData) {
        convert_save();
        updateNestedProperties(player, newData);
    // Если сохранение обычное то выполняется эта
    } else if (storedData) {
        updateNestedProperties(player, JSON.parse(storedData));
    }

    // UI и Уведомления
    setTimeout(() => {
        notify(text.notification.load, 'limegreen');        
        showChangelog(text.changelog.start);
        showHelpPage(text.help.start, text.empty);
    }, 3000);

    player.time.savedTime = Date.now();

    player.code.name = ['umultiplier', 'upower', 'timemachine', 'hardmachine', 'sorry'];

    // DIGITALIZATION.check_event()
    // if (player.event.digitalization.activated) {
    //     DIGITALIZATION.generatePassList()
    //     DIGITALIZATION.pass.checkReward()
    // } 
    // else TREASURES.event.digitalization.checkDisable()

    // Отключаем активную супермодернизацию
    player.settings.modernization_activated = false;

    player.settings.version === "1.1.1" ? convert_permanentUpgrades() : null;
}

/**
 * Универсальная функция для замены всех значений и подобъектов в targetObj на sourceObj
 * @param {Object} targetObj - Целевой объект, в loadGame() это пустой объект player
 * @param {Object} sourceObj - Объект-источник, в loadGame() это сохранение игрока из localStorage
 */
function updateNestedProperties(targetObj, sourceObj) {
    for (const key in sourceObj) {
        if (sourceObj.hasOwnProperty(key)) {
            if (typeof sourceObj[key] === 'object' && sourceObj[key] !== null && !Array.isArray(sourceObj[key])) {
                if (!targetObj[key]) targetObj[key] = {};
                updateNestedProperties(targetObj[key], sourceObj[key]);
            } else {
                targetObj[key] = sourceObj[key];
            }
        }
    }
}

/* =========================================================================== \
                            -= HARD RESET FUNCTIONS =-
\ =========================================================================== */

/**
 * Функция полного сброса ОДНОГО сохранения.
 */
function doHardReset() {
    notify(text.notification.hard, "red");
    let currentSaveNum = JSON.parse(localStorage.getItem('SAVE_NUMBER')) || 1;
    localStorage.removeItem(getSaveKey(currentSaveNum));
    location.reload(); 
}

/* =========================================================================== \
                            -= EXPORT FUNCTIONS =-
\ =========================================================================== */

function exportSave() {
    notify(text.notification.export, 'limegreen');
    let base64 = btoa(JSON.stringify(player));
    navigator.clipboard.writeText(base64);
    
    let today = new Date();
    let date = `${today.getDate()}-${today.getMonth()+1}-${today.getFullYear()}`;
    let a = document.createElement('a');
    a.download = `Digital-God-Save-${date}.txt`;
    a.href = URL.createObjectURL(new Blob([base64], {type: 'text/plain'}));
    a.click();

    // Если игрок делает первый экспорт за день то ему выдаётся награда
    if (player.got_export_reward == false) {
        player.got_export_reward = true;
        player.supercoin.currency += DAILY_REWARDS.export.effect()
        player.supercoin.total_currency += DAILY_REWARDS.export.effect()
        player.supercoin.this_reflash_currency += DAILY_REWARDS.export.effect()
        toggleBadges(['badge-settings', 'badge-save', 'badge-export'], false);
    }
}

/* =========================================================================== \
                            -= IMPORT FUNCTIONS =-
\ =========================================================================== */

/**
 * Импорт текстом
 */
function importSave() {
    const base64 = prompt("Insert save in base64 format");
    if (base64) importing(base64);
}

/**
 * Универсальная функция для импорта, нужна потому что есть два импорта: текстом и файлом.
 * @param {String} base64 - Текст зашифрованный base64
 */
function importing(base64) {
    try {
        let importedStr = base64.includes('|') ? atob(base64.split("|")[0]) : atob(base64);
        let parsed = JSON.parse(importedStr);
        
        if (base64.includes('|')) {
            localStorage.setItem('datasaving', importedStr);
            convert_save();
            updateNestedProperties(player, newData);
        } else {
            updateNestedProperties(player, parsed);
        }
        performSave(true);
        notify(text.notification.import, 'limegreen');
        location.reload();
    } catch (e) {
        console.error("Invalid save format!", e);
        notify("Save string is invalid or corrupted!", "red");
    }
}

let fileUpload = document.getElementById('file-upload');
let fileName = document.querySelector('.file-name');

if (fileUpload) {
    fileUpload.addEventListener('change', function(e) {
        let file = e.target.files[0];
        if (!file) return;
        fileName.textContent = file.name;
        let reader = new FileReader();
        reader.onload = function(evt) { importing(evt.target.result); };
        reader.readAsText(file);
        fileUpload.value = null;
    });
}

/* =========================================================================== \
                            -= TOGGLE FUNCTIONS =-
\ =========================================================================== */

/**
 * Функция для переключения автосохранения
 */
function toggleAutoSave() { 
    player.settings.auto_save = !player.settings.auto_save; 
}
/**
 * Функция для переключения оффлайн дохода
 */
function toggleOfflineGain() { 
    player.settings.offline = !player.settings.offline; 
}

function toggleConfirmation() {
    player.settings.confirmations.reflash = !player.settings.confirmations.reflash;
}




