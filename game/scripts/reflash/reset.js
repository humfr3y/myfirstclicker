const REFLASH = {
    doReset() {
        // УСЛОВИЕ ДЛЯ ПЕРЕПРОШИВАНИЯ
        if (player.coin.currency < 1.7e308 || !comPch(8)) return;

        // ПРОВЕРКА УСЛОВИЙ ДЛЯ ДОСТИЖЕНИЙ
        if (!ACHS.has(61)) ACHS.unl(61);
        if (!ACHS.has(69) && player.achievement_conditions[69]) ACHS.unl(69)
        if (!ACHS.has(70) && player.achievement_conditions[70]) ACHS.unl(70)
        player.achievement_conditions[69] = true
        player.achievement_conditions[70] = true

        // КРУТИМ СЛЕДУЮЩИЙ СИД ДЛЯ АКСЕЛЕРАТОРА
        rollNextAcceleratorSeed();

        // ПРИБАВЛЯЕТ БИТЫ И ПЕРЕПРОШИВАНИЯ К ОБЩЕМУ СЧЁТЧИКУ
        let refl_gain = REFLASH.reset();
        player.reflash.currency += refl_gain;
        player.reflash.total_currency += refl_gain;
        player.reflash.resets += 1;
        
        // ВЫПОЛНЯЕМ ЦЕЛЬ В ПРОГРЕСС-БАРЕ
        PROGRESS.add(10);

        // ОЧЕРЕДНАЯ КАША КОДА ДЛЯ 10 ПОСЛЕДНИХ ПЕРЕПРОШИВАНИЙ
        for (let i = player.reflash.table_resets - 1; i > 0; i--) {
            const k = i, j = i - 1;
            player.reflash.resetTable[k].resets = player.reflash.resetTable[j].resets;
            player.reflash.resetTable[k].currency = player.reflash.resetTable[j].currency;
            Object.assign(player.reflash.resetTable[k].time.game, player.reflash.resetTable[j].time.game);
            Object.assign(player.reflash.resetTable[k].time.real, player.reflash.resetTable[j].time.real);
        }
        player.reflash.resetTable[0].resets = 1;
        player.reflash.resetTable[0].currency = refl_gain;
        updateTimeObject(player.reflash.resetTable[0].time.game, player.time.game.reflash.timer);
        updateTimeObject(player.reflash.resetTable[0].time.real, player.time.real.reflash.timer);
        if (player.reflash.table_resets < 10) player.reflash.table_resets++;

        // ЧЕКАЕМ И ИЗМЕНЯЕМ САМОЕ БЫСТРОЕ ПЕРЕПРОШИВАНИЕ
        if (player.time.real.reflash.timer < player.time.real.fastestReflash.timer) {
            updateTimeObject(player.time.real.fastestReflash, player.time.real.reflash.timer);
        }
        if (player.time.game.reflash.timer < player.time.game.fastestReflash.timer) {
            updateTimeObject(player.time.game.fastestReflash, player.time.game.reflash.timer);
        }

        layerReset(2)

        player.time.game.reflash.timer = 0;
        player.time.real.reflash.timer = 0;

        hidePopup() 
        respecAlgorithmTree()

        // ПОСЛЕ СБРОСА ПРИБАВЛЯЕТ К СТАРТОВЫМ ЗНАЧЕНИЯМ БОНУСЫ, В ЗАВИСИМОСТИ ОТ КУПЛЕННЫХ НОД В ДРЕВЕ
        for (let i = 0; i < player.reflash.algo.length; i++) {
            const element = player.reflash.algo[i];
            ALGORITHM_TREE.update_if_bought(element)
        }
    },
}

const GAIN_REFLASH_BITS = {
    base() {
        let effect = 1
        let formula = 1 + Math.floor(Math.log10(player.prestige.currency) / 100)
        return ALGORITHM_TREE.checkAmount(101) ? formula : effect 
    },
    effect() {
        let effect = this.base()
        const mults = [
            [true, REFLASH_BUYABLE_UPGRADES[1].effect()],
        ];
        mults.forEach(([cond, val]) => { if (cond) effect *= val; });
        return Math.min(Math.floor(effect), COMPUTER[4].effect());
    },
    next_bit() {
        return Math.pow(1e100, this.effect())
    }
}

const GAIN_REFLASH_RESETS = {

}

/**
 * Вызывает окно подтверждения сброса Перепрошивания.
 * @param {Boolean} showConfirm - Если true, показывает окно с подтверждением, иначе пропускает и делает сброс сразу.
 */
function doReflash(showConfirm=player.settings.confirmations.reflash) {
    if (player.coin.currency < 1.7e308 || !comPch(8)) return 0;
    if (showConfirm) openWindow('reflashConfirm', true)
    else layerReset(2)
}

/**
 * Сбрасывает АЛГОРИТМ ДРЕВО если была активна кнопка сброса
 */
function respecAlgorithmTree() {
    if (!player.reflash.respecTree) return;

    ALGORITHM_TREE.respec()
    document.getElementById('respecTree').classList.remove('active')
    player.reflash.respecTree = false
}

function sumWatt() {
    return COMPUTER.sum_watt() + AUTOMECHANISMS.sum_watt()
}

