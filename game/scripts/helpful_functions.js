/**
 * Конвертирует число в текстовом формате с "e" в нормальное.
 * 
 * @param {string} number - Число в текстовом формате (к примеру 1е3).
 * @returns {number} Число в нормальном формате (к примеру 1000).
 */
function convert(number) { 
    return Number(number); 
}

/**
 * Генерирует случайное число и позволяет контролировать количество цифр после запятой.
 * 
 * @param {number} min - Минимальное число.
 * @param {number} max - Максимальное число.
 * @param {number} digits - Количество цифр после запятой
 * @returns {number} Случайное число от min до max.
 */
function randomNumber(min, max, digits = 0) {
    if (digits > 0) return parseFloat((Math.random() * (max - min) + min).toFixed(digits));
    return Math.floor(Math.random() * (Math.floor(max) - Math.ceil(min) + 1)) + Math.ceil(min);
}

/**
 * Выводит результат операции Log с кастомной базой (Base). НЕ ИСПОЛЬЗУЕТСЯ
 * 
 * @param {number} base - База логарифма.
 * @param {number} number - Число с которым будет проводится операция
 * @returns {number} Логарифм числа number.
 */
function customLog(base, number) {
    return Math.log(number) / Math.log(base);
}

/**
 * Выводит сумму всех чисел в неком массиве. НЕ ИСПОЛЬЗУЕТСЯ
 * 
 * @param {array} args - Массив.
 * @returns {number} Сумма чисел массива.
 */
function findSum(...args) {
    return args.reduce((sum, val) => sum + val, 0); 
}

/**
 * Форматирует маленькое число (вспомог. функция для formatNumber())
 * 
 * @param {number} number - Число которое нужно отформатировать.
 * @param {string} mode - Режим (number, floor, boost, power, percent).
 * @param {number} x - Количество цифр после запятой (для power).
 * @returns {number} Отформатированное число.
 */
function formatSmallNumber(number, mode, x) {
    switch (mode) {
        case 'number': return number.toFixed(0);
        case 'floor': return Math.floor(number).toString();
        case 'boost': return number < 100 ? parseFloat(number.toFixed(2)).toString() : number.toFixed(0);
        case 'power': return number < 10 ? number.toFixed(x) : (number < 100 ? number.toFixed(2) : number.toFixed(0));
        case 'percent': 
            let p = number * 100 - 100;
            // Если процент стал огромным, прогоняем его через настройки нотации игрока!
            if (p >= 1e6) return formatNumber(p, 'number'); 
            return p < 10 ? p.toFixed(2) : p.toFixed(0);
        default: return number.toString();
    }
}

/**
 * Форматирует число в текущую нотацию.
 * 
 * @param {number} number - Число которое нужно отформатировать.
 * @param {string} mode - Режим (number, floor, boost, power, percent).
 * @param {number} x - Количество цифр после запятой (для power).
 * @param {boolean} isReflash - Если число относится к БИТам то разделить его на 8.
 * @returns {number} Отформатированное число.
 */
function formatNumber(number, mode = 'number', x = 3, isReflash = false) {
    if (isReflash && player.reflash.computer[3] >= 1 && number >= 8) {
        number /= 8
    }  
    if (number >= 1.79e308) return "Infinity";
    const notation = player.settings.notation;

    // Специфичные моды, игнорирующие размер числа
    if (notation === 'option5') return number > 0 ? "TRUE" : "FALSE";
    if (notation === 'option6') return "";
    if (notation === 'option4') return mode === 'percent' ? "log " + Math.log10(number * 100 - 99).toFixed(3) : "log " + Math.log10(number + 1).toFixed(3);

    // Обработка маленьких чисел (для научной нотации порог 1млн, для остальных 1тыс)
    const threshold = notation === 'option2' ? 1000000 : 1000;
    if (number < threshold) return formatSmallNumber(number, mode, x);

    // Обработка больших чисел
    const isEn = player.settings.currentLanguage === 'en';
    const index = Math.floor(Math.log10(number) / 3);

    switch (notation) {
        case 'option1': { // Standard
            const std1 = isEn ? ["", "K", "M", "B", "T", "Qa", "Qt", "Sx", "Sp", "Oc", "No", "Dc"] : ["", "Тыс.", "Mлн", "Млрд", "Трлн", "Квдрлн", "Квнтлн", "Скс", "Спт", "Окт", "Нон", "Дц"];
            if (index < std1.length) return (number / Math.pow(10, index * 3)).toFixed(2) + " " + std1[index];

            const pre = isEn ? ["", "Un", "Du", "Tr", "Qd", "Qt", "Sx", "Sp", "Oc", "No"] : ["", "Ун", "Ду", "Тр", "Квд", "Квнт", "Скс", "Сп", "Ок", "Но"];
            const suf = isEn ? ["Dc", "Vg", "Tg", "Qg", "Qtg", "Sxg", "Spg", "Ocg", "Nog", "Ce"] : ["Дц", "Вг", "Трг", "Квдг", "Квнтг", "Сксг", "Сптг", "Октг", "Нонг", "Цен"];
            const indexK = Math.floor((index - 1) / 10) - 1;
            const indexI = (index - 1) % 10;
            return (number / Math.pow(10, index * 3)).toFixed(2) + " " + pre[indexI] + suf[indexK];
        }
        case 'option2': // Scientific
            return number.toExponential(2).replace("+", "");
        case 'option3': // Engineering
            return (number / Math.pow(10, index * 3)).toFixed(2) + "e" + (index * 3);
        case 'option7': { // Letters
            const letters = isEn ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : "АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЫЬЭЮЯ";
            const numLetters = letters.length;
            const idx = index - 1;
            
            if (idx < numLetters) return (number / Math.pow(10, (idx + 1) * 3)).toFixed(2) + " " + letters[idx];
            
            const indexK = Math.floor(idx / numLetters) - 1;
            const indexI = idx % numLetters;
            return (number / Math.pow(10, (idx + 1) * 3)).toFixed(2) + " " + letters[indexK] + letters[indexI];
        }
    }
}

/**
 * Форматирование для значений библиотеки Break Infinity (Decimal)
 * 
 * @param {number} number - Число которое нужно отформатировать.
 * @param {string} mode - Режим (number, floor, boost, power, percent).
 * @param {number} x - Количество цифр после запятой (для power).
 * @returns {number} Отформатированное число.
 */

function formatDecimal(value, mode = 'number', x = 3) {
    if (typeof value === 'number' && value >= 1.79e308) return "Infinity";
    if (value && typeof value.gte === 'function' && value.gte(new Decimal("1.79e308"))) return "Infinity"; // <-- ДОБАВЛЯЕМ СЮДА
    // 1. Если это обычное число, прогоняем через наш основной форматтер
    if (typeof value === 'number') return formatNumber(value, mode, x);

    // 2. Попытка безопасно вытащить number из объекта Decimal
    try {
        if (value && typeof value.toNumber === 'function') {
            const n = value.toNumber();
            if (isFinite(n)) return formatNumber(n, mode, x);
        }
    } catch (e) {}

    // 3. Если число слишком огромное (Infinity), работаем со строкой "1.23e45"
    try {
        const s = String(value);
        if (s.includes('e')) {
            const [mantissaStr, exponentStr] = s.split('e');
            const mant = Number(mantissaStr);
            const exp = exponentStr.replace('+', '');
            
            let mantStr;
            if (mode === 'power') {
                mantStr = mant < 10 ? mant.toFixed(x) : (mant < 100 ? mant.toFixed(2) : mant.toFixed(0));
            } else if (mode === 'boost') {
                mantStr = mant < 100 ? mant.toFixed(2) : mant.toFixed(0);
            } else {
                mantStr = mant < 1000 ? mant.toFixed(2) : mant.toFixed(0);
            }
            return `${mantStr}e${exp}`;
        }
        return s;
    } catch (e) {
        return String(value);
    }
}

/**
 * Конвертирует число в формат времени добавляя ноль в начале если там число
 * 
 * @param {number} arg - Число.
 * @returns {string} Количество секунд/минут/часов в формате 0Х.
 */
function convertToTwoDigits(arg) { return Math.floor(arg).toString().padStart(2, '0'); }

/**
 * Высчитывает соотношение левой стороны
 * 
 * @param {number} a - Число.
 * @param {number} b - Число.
 * @returns {number} От 0 до 100 процентов левой стороны.
 */
function getLeftValue(a, b) {
    if (a == b) return 50;
    if (b === 0) return 100;
    if (a === 0) return 0;
    return Math.round((a / (a + b)) * 100);
}

/**
 * Высчитывает соотношение правой стороны
 * 
 * @param {number} a - Число.
 * @param {number} b - Число.
 * @returns {number} От 0 до 100 процентов правой стороны.
 */
function getRightValue(a, b) {
    if (a == b) return 50;
    if (b === 0) return 0;
    if (a === 0) return 100;
    return 100 - getLeftValue(a, b);
}

/**
 * Вместо резкого деления/возведения в степень превращает число в 100% и отнимает в зависимости от percentCoeff
 * 
 * @param {number} value - Число.
 * @param {number} percentCoeff - Число.
 * @returns {number} От 0 до 100 процентов правой стороны.
 */
function subtractPercentage(value, percentCoeff) { return value * (2 - percentCoeff); }

/**
 * Строго сравнивает массивы (чтобы был точно такой же порядок, длина и элементы)
 * 
 * @param {Array} array1 - Первый массив.
 * @param {Array} array2 - Второй массив.
 * @returns {Boolean} Результат строгого сравнения.
 */
function isEqualArray(array1, array2) {
  return JSON.stringify(array1) === JSON.stringify(array2);
}

/**
 * Обновляет объект времени заменяя его на конвертированный в секунды, минуты и т.д. timerValue.
 * @param {Object} obj - Объект времени, должен обязательно иметь 5 элементов: timer, seconds, minutes, hours и days.
 * @param {Number} timerValue - Время в секундах, которое будет конвертироваться и обновлять все 5 значений в объекте времени.
 */
function updateTimeObject(obj, timerValue) {
    obj.timer = Math.max(timerValue, 0.05);
    obj.seconds = obj.timer % 60;
    obj.minutes = (obj.timer / 60) % 60;
    obj.hours = (obj.timer / 3600) % 24;
    obj.days = obj.timer / 86400;
}

function formatOfflineTime(timeInSeconds) {
    let t = Math.floor(timeInSeconds);
    let d = Math.floor(t / 86400);
    let h = Math.floor((t % 86400) / 3600);
    let m = Math.floor((t % 3600) / 60);
    let s = Math.floor(t % 60);

    let parts = [];
    if (d > 0) parts.push(`${d} ${i18next.t('time_d')}`);
    if (h > 0) parts.push(`${h} ${i18next.t('time_h')}`);
    if (m > 0) parts.push(`${m} ${i18next.t('time_m')}`);
    
    // Секунды показываем, если они больше 0, ИЛИ если всё остальное по нулям
    if (s > 0 || parts.length === 0) parts.push(`${s} ${i18next.t('time_s')}`);

    return parts.join(' ');
}

/**
 * Обнуляет время (к примеру после сбросов)
 */
const getZeroTime = () => ({ seconds: 0, minutes: 0, hours: 0, days: 0, timer: 0 });
/**
 * Делает значения времени пустыми (для 10 последних престижей)
 */
const getEmptyTime = () => ({ days: '', hours: '', minutes: '', seconds: '', timer: '' });
/**
 * Делает значения времени максимальными (для переменных типа "Самый быстрый Престиж" или "Самое быстрое выполнение испытания")
 */
const getMaxTime = () => ({ days: 999, hours: 99, minutes: 59, seconds: 59, timer: 99999 });

/**
 * Проверяет является ли значение числом или нет.
 * @param {any} val - Любой тип данных.
 */
function isRealNumber(val) {
    return typeof val === 'number' && Number.isFinite(val);
}

/**
 * Проверяет находится ли данное значение в радиусе чисел.
 * @param {Number} variable - Число, которое нужно обнаружить в радиусе.
 * @param {Number} min - Минимум радиуса чисел.
 * @param {Number} max - Максимум радиуса чисел.
 * @returns {Boolean} Возвращает true если входит и false если за пределами.
 */
function limits(variable, min, max) { 
    return variable >= min && variable <= max; 
}

/**
 * Возвращает три значения: текущий день, текущий месяц и текущий год.
 * Полезно для ивентов.
 */
function what_day_is_it_today() {
    const d = new Date();
    return { day: d.getDate(), month: d.getMonth() + 1, year: d.getFullYear() };
}

function getID(id) {
    return document.getElementById(id)
}

/**
 * Вызывает уведомление сверху справа с заданными параметрами.
 * @param {String} notiString - текст уведомления.
 * @param {String} notiColor - цвет уведомления (принимает как #RGB так и простой текст типа red)
 * @param {String} notiWidth - ширина уведомления, по умолчанию 350px.
 */
function notify(notiString, notiColor, notiWidth = '350px') {
    const notification = document.createElement('div');
    notification.classList.add('notification');
    notification.innerHTML = notiString;
    notification.style.backgroundColor = notiColor;
    notification.style.width = notiWidth;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 1800);
        }, 1700);
    }, 100);
}

// решить что с этими каками делать
//     let select = document.getElementById("changeFont");
//     let options = document.getElementsByClassName("fontSelector");
//     let selectedOption

//     let select2 = document.getElementById("changeNotation");
//     let selectedOption2

//     window.onload = loadGame();
//     if (player.settings.offline == true) window.onload = showOfflineGain()
//     myPopupBackdrop2.addEventListener("click", hidePopup);
    
//     changeFont.addEventListener("change", function(){
//         selectedOption = select.options[select.selectedIndex];
//         changeFonts(selectedOption)
// })

/**
 * Находит процентное соотношение одного множителя к группе.
 * @param {Number} multiplier - отдельный множитель, чьё соотношение нужно найти.
 * @param {Number} multipliers - группа множителей.
 * @returns - процентное соотношение от 0 до 100%.
 */
function findRatio(multiplier, multipliers){
    return parseFloat((Math.log10(multiplier)/ Math.log10(multipliers)*100).toFixed(2))
}

/**
 * Находит процентное соотношение одного множителя к группе для DECIMAL.
 * @param {Number} multiplier - отдельный множитель, чьё соотношение нужно найти.
 * @param {Number} multipliers - группа множителей.
 * @returns - процентное соотношение от 0 до 100%.
 */
function findRatioDecimal (multiplier, multipliers){
    let multiplier2 = new Decimal(multiplier), multipliers2 = new Decimal(multipliers)
    return (
        (
        new Decimal(multiplier2.log10())
            .div(new Decimal(multipliers2.log10()))
        ).mul("100")
    )
}

/**
 * Находит процентное соотношение одного множителя к группе для ЛИНЕЙНЫХ ЗНАЧЕНИЙ.
 * @param {Number} multiplier - отдельный множитель, чьё соотношение нужно найти.
 * @param {Number} multipliers - группа множителей.
 * @returns - процентное соотношение от 0 до 100%.
 */
function findRatioLinear(multiplier, multipliers){
    return parseFloat(((multiplier/ multipliers)*100).toFixed(2))
}

/**
 * Находит множитель из возведения в степень. К примеру из 2^2 = 4, найдёт на сколько нужно умножить 2, чтобы получить 4.
 * @param {Number} base - Число, которое мы возвели в степень.
 * @param {Number} power - Степень.
 * @returns - число, которое нужно умножить на base, чтобы получить такой же результат.
 */
function findMultiplier(base, power) {
    let num = Math.pow(base, power)
    return num/base
}

/**
 * Находит множитель из возведения в степень. К примеру из 2^2 = 4, найдёт на сколько нужно умножить 2, чтобы получить 4. ДЛЯ DECIMAL.
 * @param {Number} base - Число, которое мы возвели в степень.
 * @param {Number} power - Степень.
 * @returns - число, которое нужно умножить на base, чтобы получить такой же результат.
 */
function findMultiplierDecimal(base, power) {
    let base2 = new Decimal(base), power2 = new Decimal(power)
    let num = new Decimal(base2.pow((power2)))
    return new Decimal(num.div(base2))
}

/**
 * Находит множитель в аддитивных эффектах. К примеру из 10+2=12 найдёт на сколько нужн умножить 10 чтобы получить 12.
 * @param {Number} additiveEffect - Число B, которое мы прибавили к A.
 * @param {Number} sum - Число А, к которому мы прибавили b.
 * @returns - число, которое нужно прибавить к base, чтобы получить такой же результат.
 */
function findMultiplierInAdditive(additiveEffect, sum) {
    let num = sum - additiveEffect//5-1=4
    return sum/num //5/4=1.25
}

//4+1=5
//4/5 = 0.8
//1/5 = 0.2
//4*? = 5 -> 4*1.25
    // Hover handlers attached dynamically via setupHoverHandlers() in functions.js