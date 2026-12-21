/**
 * Генерирует буквенный суффикс любой длины: A..Z -> AA..ZZ -> AAA..ZZZ -> AAAA...
 * @param {number} index - Индекс тройки нулей (1 = K/A, 2 = M/B и т.д.)
 * @param {boolean} isEn - Язык (EN / RU)
 * @returns {string}
 */
function getLetterSuffix(index, isEn) {
    if (index <= 0) return "";
    const letters = isEn ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : "АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЫЬЭЮЯ";
    const base = letters.length;
    let n = index;
    let res = "";

    while (n > 0) {
        n--; 
        res = letters[n % base] + res;
        n = Math.floor(n / base);
    }
    return res;
}

/**
 * Генерирует стандартное название числа любой длины:
 * @param {number} index - Индекс тройки нулей
 * @param {boolean} isEn - Язык (EN / RU)
 * @returns {string}
 */
function getStandardSuffix(index, isEn) {
    if (index <= 0) return "";

    const std1 = isEn 
        ? ["", "K", "M", "B", "T", "Qa", "Qt", "Sx", "Sp", "Oc", "No", "Dc"] 
        : ["", "Тыс.", "Млн", "Млрд", "Трлн", "Квдрлн", "Квнтлн", "Скс", "Спт", "Окт", "Нон", "Дц"];

    if (index < std1.length) return std1[index];

    const units = isEn 
        ? ["", "Un", "Du", "Tr", "Qd", "Qt", "Sx", "Sp", "Oc", "No"] 
        : ["", "Ун", "Ду", "Тр", "Квд", "Квнт", "Скс", "Спт", "Окт", "Нон"];

    const tens = isEn 
        ? ["", "Dc", "Vg", "Tg", "Qg", "Qtg", "Sxg", "Spg", "Ocg", "Nog"] 
        : ["", "Дц", "Вг", "Трг", "Квдг", "Квнтг", "Сксг", "Сптг", "Октг", "Нонг"];

    const hundreds = isEn 
        ? ["", "Ce", "DuCe", "TrCe", "QdCe", "QtCe", "SxCe", "SpCe", "OcCe", "NoCe"] 
        : ["", "Цен", "Дуцен", "Трцен", "Квдцен", "Квнтцен", "Сксцен", "Сптцен", "Октцен", "Нонцен"];
    const tiers = isEn
        ? ["", "MI", "MC", "NA", "PC", "FM", "AT", "ZP", "YC", "XN", "VE"]
        : ["", "МИ", "МК", "НА", "ПК", "ФМ", "АТ", "ЗП", "ЙК", "КС", "ВЕ"];
    let n = index - 1;
    let parts = [];
    let tierIdx = 0;

    while (n > 0) {
        const chunk = n % 1000;
        if (chunk > 0) {
            const u = chunk % 10;
            const t = Math.floor((chunk % 100) / 10);
            const h = Math.floor(chunk / 100);

            const chunkName = units[u] + tens[t] + hundreds[h];
            const tierName = tiers[tierIdx] ?? `T${tierIdx}`;

            if (chunk === 1 && tierIdx > 0) {
                parts.unshift(tierName);
            } else {
                parts.unshift(chunkName + tierName);
            }
        }
        n = Math.floor(n / 1000);
        tierIdx++;
    }

    return parts.join("-");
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
    if (number instanceof Decimal || (typeof number === 'object' && number !== null && 'mantissa' in number)) {
        return formatDecimal(number, mode, x, isReflash);
    }

    if (isReflash && number >= 8) {
        number /= 8;
    }  

    if (!Number.isFinite(number) || number >= 1.79e308) return "Infinity";

    const notation = player.settings.notation;
    if (notation === 'option5') return number > 0 ? "TRUE" : "FALSE";
    if (notation === 'option6') return "";
    if (notation === 'option4') {
        return mode === 'percent' 
            ? "log " + Math.log10(Math.max(1, number * 100 - 99)).toFixed(3) 
            : "log " + Math.log10(Math.max(0, number) + 1).toFixed(3);
    }

    const threshold = notation === 'option2' ? 1000000 : 1000;
    if (number < threshold) return formatSmallNumber(number, mode, x);

    const isEn = player.settings.currentLanguage === 'en';
    const index = Math.floor(Math.log10(number) / 3);
    const scaled = (number / Math.pow(10, index * 3)).toFixed(2);

    switch (notation) {
        case 'option1': // Standard
            return `${scaled} ${getStandardSuffix(index, isEn)}`;
        case 'option2': // Scientific
            return number.toExponential(2).replace("+", "");
        case 'option3': // Engineering
            return `${scaled}e${index * 3}`;
        case 'option7': // Letters
            return `${scaled} ${getLetterSuffix(index, isEn)}`;
    }
}

/**
 * Форматирует число в текущую нотацию. ДЛЯ ДЕЦИМАЛОВ
 * 
 * @param {number} number - Число которое нужно отформатировать.
 * @param {string} mode - Режим (number, floor, boost, power, percent).
 * @param {number} x - Количество цифр после запятой (для power).
 * @param {boolean} isReflash - Если число относится к БИТам то разделить его на 8.
 * @returns {number} Отформатированное число.
 */
function formatDecimal(value, mode = 'number', x = 3, isReflash = false) {
    if (typeof value === 'number') {
        return formatNumber(value, mode, x, isReflash);
    }

    let dec = (value instanceof Decimal) ? value : new Decimal(value);

    if (isReflash && dec.gte(8)) {
        dec = dec.div(8);
    }

    if (!player.reflash.console.activation.break_infinity && dec.gte("1.79e308")) {
        return "Infinity";
    }

    if (dec.lt("1.79e308")) {
        const num = dec.toNumber();
        if (Number.isFinite(num)) {
            return formatNumber(num, mode, x, false);
        }
    }

    const notation = player.settings.notation;
    const isEn = player.settings.currentLanguage === 'en';

    if (notation === 'option5') return dec.gt(0) ? "TRUE" : "FALSE";
    if (notation === 'option6') return "";
    if (notation === 'option4') {
        const logVal = mode === 'percent' ? dec.mul(100).log10() : dec.log10();
        return "log " + formatNumber(logVal, 'power', 3);
    }

    if (mode === 'percent') {
        dec = dec.mul(100);
    }

    const exp = dec.exponent;
    const mant = dec.mantissa;
    const index = Math.floor(exp / 3);

    const remainder = ((exp % 3) + 3) % 3;
    const engMantissa = (mant * Math.pow(10, remainder)).toFixed(2);
    const engExp = index * 3;

    switch (notation) {
        case 'option1': // Standard (10^303 -> Ce / Цен, 10^306 -> UnCe / УнЦен, 10^3003 -> MI / МИ...)
            return `${engMantissa} ${getStandardSuffix(index, isEn)}`;
        case 'option2': // Scientific
            return `${mant.toFixed(2)}e${exp}`;
        case 'option3': // Engineering
            return `${engMantissa}e${engExp}`;
        case 'option7': // Letters (ZZ -> AAA -> AAB ... -> AAAA)
            return `${engMantissa} ${getLetterSuffix(index, isEn)}`;
        default:
            return `${mant.toFixed(2)}e${exp}`;
    }
}

/**
 * Функция для форматирования числа в вид эффекта/бонуса.
 * @param {Number} value - raw число (formatNumber внутри есть) для эффекта.
 * @param {String} mode - режим функции formatNumber: number, boost, percent, power.
 * @param {String} prefix - знак перед числом (+, -, x, /, ^)
 * @param {String} suffix - знак после числа ('', %)
 * @returns строку в виде эффекта, к примеру '-' + '10.25' + '%' => -10.25%
 */
function formatBoost(value, mode, prefix = '', suffix = '') {
    return `${prefix}${formatNumber(value, mode)}${suffix}`;
}