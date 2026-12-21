const fb8 = () => FORTUNE_BOOSTS[8].effect();

const vb7 = () => virusBoost(7);

const PENALTIES = {
    apply1: (eff) => eff.pow(0.8)
    .mul(new Decimal(1 + COIN_BUYABLE_UPGRADES.totalAmount() + COIN_SINGLE_UPGRADES.totalAmount())
    .pow(new Decimal("1.005")
    .pow(player.clicks.prestige * 2))),
    apply7: (eff) => COIN_BUYABLE_UPGRADES.totalAmount() + COIN_SINGLE_UPGRADES.totalAmount() < 50 ? eff.pow(1 - (COIN_BUYABLE_UPGRADES.totalAmount() + COIN_SINGLE_UPGRADES.totalAmount()) / 50) : new Decimal(0),
    apply8: (eff) => eff.div(CHALLENGE.virusCoins_gen()),
    apply12: (eff) => eff.pow(0.1).mul(UTILS_EFFECTS.umultiplier.effect()).pow(UTILS_EFFECTS.upower.effect())
};

const CHALLENGE = {
    getBoost() {
        return fb8() * vb7();
    },

    checkCompletion(x) {
        return !checkChallenge_Specific(null, [8]) && comCh(x);
    },
    
    getEffect(id, calcFn) {
        if (!this.checkCompletion(id)) return 1;
        const boost = this.getBoost();
        return calcFn(boost)
    },

    1: { effect: () => CHALLENGE.getEffect(1, b => Math.pow(player.challenge.completed.length + 1, 3.5) * b) },
    2: { effect: () => CHALLENGE.getEffect(2, b => 1000 * b) },
    3: { effect: () => CHALLENGE.getEffect(3, b => Math.pow(1 + player.prestige.resets, 0.35) * b) },
    4: { effect: () => CHALLENGE.getEffect(4, b => Math.pow(1.2, player.achievements.length) * b) },
    5: { effect: () => CHALLENGE.getEffect(5, () => 0.9) },
    6: { effect: () => CHALLENGE.getEffect(6, () => 1.1) },
    7: { effect: () => CHALLENGE.getEffect(7, b => Math.log2(player.shard.currency + 2) * b) },
    8: { effect: () => CHALLENGE.getEffect(8, b => (1 + player.time.real.prestige.timer) * b) },
    9: { effect: () => CHALLENGE.getEffect(9, b => Math.pow(1 + player.supercoin.total_currency, 1.5) * b) },
    10: { effect: () => CHALLENGE.getEffect(10, b => 1 + ((COIN_BUYABLE_UPGRADES.totalAmount() + COIN_SINGLE_UPGRADES.totalAmount()) / 2) * b) },

    virusCoins_gen() {
        return Math.min(Math.pow(1.1, player.time.real.prestige.timer), 1e100);
    }
};

/**
 * Универсальный обработчик запуска/выхода из испытаний
 * @param {number} number - Номер испытания (или номер выхода)
 * @param {boolean} again - Флаг повторного запуска
 * @param {Object} config - Конфигурация для конкретного типа испытаний
 */
function handleChallengeTransition(number, again, config) {
    if (config.beforeStart) config.beforeStart();
    if (again && config.restartCheckbox.checked) {
        layerReset(1);
        return;
    }
    if (number === 0 && config.restartCheckbox.checked) {
        config.startFunction(config.getCurrentActivated());
        return;
    }
    config.setActivated((number !== config.exitCode) ? number : 0);
    layerReset(1)
    if (number !== config.exitCode) {
        layerReset(1);
    }
}

function startChallenge(number, again = false) {
    handleChallengeTransition(number, again, {
        exitCode: 13,
        restartCheckbox: restartChallenge,
        getCurrentActivated: () => player.challenge.activated,
        setActivated: (val) => { player.challenge.activated = val; },
        startFunction: startChallenge,
        beforeStart: () => {
            if (!ACHS.has(31)) ACHS.unl(31);
        }
    });
}

function startPChallenge(number, again = false) {
    handleChallengeTransition(number, again, {
        exitCode: 9,
        restartCheckbox: restartPChallenge,
        getCurrentActivated: () => player.prestige.challenge.activated,
        setActivated: (val) => { player.prestige.challenge.activated = val; },
        startFunction: startPChallenge,
        beforeStart: () => {
            FORTUNE_BOOSTS.respec(true);
        }
    });
}

/**
 * Универсальная функция для проверки активное ли ЛЮБОЕ испытание или нет.
 * @param {String} type - Тип испытаний (обычное - null, престижное - "Prestige")
 * @returns {Boolean} Активно ли вообще любое испытание или нет.
 */
function checkChallenge_AtAll() {
    return player.challenge.activated !== 0 || player.prestige.challenge.activated !== 0
}

/**
 * Функция для проверки активное ли испытание ДАННОГО ТИПА или нет.
 * @param {String} type - Тип испытаний (обычное - null, престижное - "Prestige")
 * @returns {Boolean} Активно ли вообще испытание данного типа или нет
 */
function checkChallenge_SeparateType(type=null) {
    return type === null ? player.challenge.activated !== 0 : player[type].challenge.activated !== 0
}

/**
 * Функция для проверки активное ли данное испытание или нет. 
 * @param {Array} challengeArray - Массив в котором ищут на данный момент активное испытание или нет
 * @param {Array} pChallengeArray - Массив в котором ищут на данный момент активное Престижное испытание или нет
 * @returns {Boolean} Активно ли испытание указанное в аргументах или нет
 */
function checkChallenge_Specific(challengeArray=[], pChallengeArray=[]) { //[12], [2,7]
    let activatedChallenge = player.challenge.activated, activatedPChallenge = player.prestige.challenge.activated
    let cA = challengeArray, pcA = pChallengeArray
    if (challengeArray === null || challengeArray === undefined) cA = []
    if (pChallengeArray === null || pChallengeArray === undefined) pcA = []
    return cA.includes(activatedChallenge) || pcA.includes(activatedPChallenge)
}
/**
 * Функция для проверки пройдено ли испытание или нет.
 * @param {Number} number - Порядковый номер испытания.
 * @returns {Boolean} Пройдено ли данное испытание или нет.
 */
const comCh = (number) => completedChallenge(null, number)
/**
 * Функция для проверки пройдено ли Престижное испытание или нет.
 * @param {Number} number - Порядковый номер испытания.
 * @returns {Boolean} Пройдено ли данное испытание или нет.
 */
const comPch = (number) => completedChallenge('prestige', number)

/**
 * Функция для проверки пройдено ли испытание или нет.
 * @param {String} type - Тип испытаний (обычное - null, престижное - "Prestige").
 * @param {Number} number - Порядковый номер испытания.
 * @returns {Boolean} Пройдено ли данное испытание или нет.
 */
function completedChallenge(type, number) {
    const list = type === 'prestige' 
        ? player.prestige.challenge.completed 
        : player.challenge.completed;
        
    return list.includes(number);
}