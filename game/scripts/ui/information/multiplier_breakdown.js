function showStats(multId) {
    const panels = ['gainPerClick', 'gainPerSecond', 'wholeGain', 'superCoinsChance', 'crystalsMultiplier', 'shardsPerClick', 'shardsPerSecond', 'shardsEffect', 'critChance', 'critMulti', 'clickSimulation', 'prestigeMultiplier'];
    panels.forEach((p, idx) => {
        const statEl = document.getElementById(p + 'Stats');
        const graphEl = document.getElementById(p + 'Graphic');
        if (statEl) statEl.style.display = (idx === multId) ? 'block' : 'none';
        if (graphEl) graphEl.style.display = (idx === multId) ? 'block' : 'none';
    });
    const multBreakdownTitle = getID('multBreakdownTitle')
    if (multBreakdownTitle && text.multiBreakdown[multId]) multBreakdownTitle.innerHTML = text.multiBreakdown[multId];
}

function buildStatsUI(statsId, graphicId, descriptors, summaryTitle, summaryId, softcapHTML = '') {
    const statsC = document.getElementById(statsId);
    const graphC = document.getElementById(graphicId);
    if (!statsC || !graphC) return;

    let statsHTML = '';
    let graphHTML = '';

    descriptors.forEach(d => {
        statsHTML += `
        <div class="multiplierString" style="display: flex;">
            <span id="${d.id}Stats" class="text" style="margin-left: 30px;" data-i18n="${d.i18nKey || ''}">${d.title}</span>
            <span id="${d.id}StatsEffect" class="text" style="margin-right: 30px;">${d.hasPiece === false ? '^0' : 'x1'}</span>
        </div>`;

        if (d.hasPiece !== false) {
            graphHTML += `
            <div id="${d.id}Piece" class="graphicPiece" style="${d.colorStyle}">
                <span id="${d.id}PiecePercent" class="text pieceText">0%</span>
            </div>`;
        }
    });

    statsHTML += softcapHTML + `
    <div class="multiplierString footer" style="display: flex;">
        <span class="text" style="margin-left: 30px;" data-i18n="totalMultiplier">${summaryTitle}</span>
        <span id="${summaryId}" class="text" style="margin-right: 30px;">1.00x</span>
    </div>`;

    statsC.innerHTML = statsHTML; 
    graphC.innerHTML = graphHTML;
}
// 2. Обновляет значения и высоту полосок (заменяет дубликаты `forEach` циклов)
function applyStatsUpdate(sources, summaryId, summaryValue, summaryFormat = 'boost', summaryPrefix = 'x') {
    let totalWeight = 0;
    
    const processedSources = sources.map(src => {
        const effectRaw = src.effectValue();
        const graphicRaw = src.graphicValue ? src.graphicValue() : effectRaw;
        
        let weight = 0;
        let isActive = false;
        try {
            // Жёстко разделяем проверку активности для плюсов и умножения
            let numEffect = Number(effectRaw);
            if (src.effectPrefix === '+') {
                isActive = numEffect > 0;
            } else if (src.effectPrefix === '^') {
                isActive = numEffect !== 1;
            } else {
                isActive = numEffect > 1; // для обычных 'x' множителей
            }

            if (isActive) {
                let val = graphicRaw;
                let isDec = val && typeof val.gt === 'function' && typeof val.log10 === 'function';
                
                if (isDec) {
                    let num = Number(val.toString());
                    weight = val.gt(1) ? val.log10() : Math.max(0, num);
                } else {
                    let num = Number(val);
                    if (isFinite(num)) {
                        weight = num > 1 ? Math.log10(num) : Math.max(0, num);
                    }
                }
            }
            if (!isFinite(weight) || weight < 0) weight = 0;
        } catch (e) {
            weight = 0;
        }
        
        if (isActive) totalWeight += Number(weight);
        return { ...src, effectRaw, graphicRaw, weight, isActive };
    });

    processedSources.forEach(src => {
        const effectEl = document.getElementById(src.effectId);
        if (!effectEl) return;
        
        const textRow = effectEl.parentElement; // Кешируем родителя для скорости
        const pieceEl = src.pieceId ? document.getElementById(src.pieceId) : null;
        const piecePercentEl = src.piecePercentId ? document.getElementById(src.piecePercentId) : null;

        // Обновляем текст значения
        if (src.effectPrefix === '^') {
            effectEl.innerHTML = '^' + formatDecimal(src.effectRaw, 'power');
        } else {
            effectEl.innerHTML = (src.effectPrefix || '') + formatDecimal(src.effectRaw, src.effectMode || 'boost');
        }

        // Меняем display только если он реально отличается, чтобы не вызывать лишний Reflow
        const targetDisplay = src.isActive ? 'flex' : 'none';
        
        if (textRow && textRow.style.display !== targetDisplay) {
            textRow.style.display = targetDisplay;
        }
        
        if (pieceEl && piecePercentEl) {
            if (!src.isActive) {
                if (pieceEl.style.display !== 'none') pieceEl.style.display = 'none';
                piecePercentEl.innerHTML = '';
            } else {
                let ratio = totalWeight > 0 ? (src.weight / totalWeight) * 100 : 0;
                if (pieceEl.style.display !== 'flex') pieceEl.style.display = 'flex';
                pieceEl.style.height = `calc(${ratio}% - 1px)`;
                piecePercentEl.innerHTML = ratio >= 4.5 ? `${ratio.toFixed(2)}%` : '';
            }
        }
    });

    const summaryEl = document.getElementById(summaryId);
    if (summaryEl) {
        const summaryText = summaryPrefix + formatDecimal(summaryValue, summaryFormat);
        if (summaryEl.innerHTML !== summaryText) summaryEl.innerHTML = summaryText;
    }
}
// --- ВКЛАДКА "НАЖАТИЕ" ---

function createGainPerClickUI() {
    const descriptors = [
        { id: 'doubler', title: 'Удвоитель', i18nKey: 'doublerName', colorStyle: 'background-image: radial-gradient(#23e019, rgba(0, 0, 0, 0)210%)' },
        { id: 'midasCursor', title: 'Курсор Мидаса', i18nKey: 'midasCursorName', colorStyle: 'background-image: radial-gradient(#1226ff, black 210%)' },
        { id: 'rewardForFeats', title: 'Награда за Подвиги', i18nKey: 'rewardName', colorStyle: 'background-image: radial-gradient(#1226ff, black 210%)' },
        { id: 'challenge1', title: 'Испытание 1', i18nKey: 'challenge1Name', colorStyle: 'background-image: radial-gradient(rgb(127, 210, 136), black 210%)' },
        { id: 'goldenGlove', title: 'Золотая перчатка', i18nKey: 'goldenGloveName', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'goldenGlove2', title: 'sixthShopBuyableEffectName', i18nKey: 'sixthShopBuyableEffectName', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'gainClick', title: 'Общий доход', i18nKey: 'gainName', colorStyle: 'background-image: radial-gradient(gold, black 210%)' },
        { id: 'challenge6', title: 'Испытание 6', i18nKey: 'challenge6Name', colorStyle: 'background-image: radial-gradient(rgb(127, 210, 136), black 210%)' },
        { id: 'reflashAlgo11', title: 'Алгоритм Рефлеша', i18nKey: 'reflashAlgoName', colorStyle: 'background-image: radial-gradient(#26a826, black 210%)' },
        { id: 'digiPerm1', title: 'Цифровизация (Сокровище 1.1)', i18nKey: 'digiPerm1Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'digiTemp1', title: 'Цифровизация (Сокровище 1.2)', i18nKey: 'digiTemp1Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'digiPerm2', title: 'Цифровизация (Сокровище 2)', i18nKey: 'digiPerm2Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'digiPerm5', title: 'Цифровизация (Сокровище 5.1)', i18nKey: 'digiPerm5Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'digiTemp5', title: 'Цифровизация (Сокровище 5.2)', i18nKey: 'digiTemp5Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'virusBuff', title: 'Вирусный эффект', i18nKey: 'virusBuffName', colorStyle: 'background-image: radial-gradient(rgb(255, 0, 0), black 210%)' }
    ];
    
    const softcapHTML = `
    <div id="lastClickStats">
        <div id="postE13SoftcapClick" class="multiplierString" style="display: flex;">
            <span id="postE13coinsSoftcapClickStats" class="text" style="margin-left: 30px" data-i18n="postE13CoinSoftcap2">Пост-е13 Софткап</span>
            <span id="postE13coinsSoftcapClickStatsEffect" class="text" style="margin-right: 30px">^0.5</span>
        </div>
    </div>`;

    buildStatsUI('gainPerClickStats', 'gainPerClickGraphic', descriptors, 'Общий множитель', 'summaryClickStatsEffect', softcapHTML);
}
createGainPerClickUI();

function statsPerClickUpdate() {
    const gainWithoutPower = findMultiplierDecimal(GAIN_COIN_CLICK.base_effect().pow(1 / (comCh(6) ? CHALLENGE[6].effect() : 1)), (comCh(6) ? CHALLENGE[6].effect() : 1));

    const superSummary = GAIN_COIN_CLICK.base_effect() * GAIN_COIN_CLICK.post_softcap_effect()

    const sources = [
        { effectValue: () => COIN_BUYABLE_UPGRADES[3].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'doublerStatsEffect', pieceId: 'doublerPiece', piecePercentId: 'doublerPiecePercent', summary: () => superSummary },
        { effectValue: () => COIN_SINGLE_UPGRADES[12].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'midasCursorStatsEffect', pieceId: 'midasCursorPiece', piecePercentId: 'midasCursorPiecePercent', summary: () => superSummary },
        { effectValue: () => COIN_SINGLE_UPGRADES[23].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'rewardForFeatsStatsEffect', pieceId: 'rewardForFeatsPiece', piecePercentId: 'rewardForFeatsPiecePercent', summary: () => superSummary },
        { effectValue: () => CHALLENGE[1].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'challenge1StatsEffect', pieceId: 'challenge1Piece', piecePercentId: 'challenge1PiecePercent', summary: () => superSummary },
        { effectValue: () => SHOP_BUYABLE_UPGRADES[1].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'goldenGloveStatsEffect', pieceId: 'goldenGlovePiece', piecePercentId: 'goldenGlovePiecePercent', summary: () => superSummary },
        { effectValue: () => SHOP_BUYABLE_UPGRADES[8].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'goldenGlove2StatsEffect', pieceId: 'goldenGlove2Piece', piecePercentId: 'goldenGlove2PiecePercent', summary: () => superSummary },
        { effectValue: () => GAIN_COIN.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'gainClickStatsEffect', pieceId: 'gainClickPiece', piecePercentId: 'gainClickPiecePercent', summary: () => superSummary },
        
        { effectValue: () => (comCh(6) ? CHALLENGE[6].effect() : 1), effectPrefix: '^', effectMode: 'power', effectId: 'challenge6StatsEffect', pieceId: 'challenge6Piece', piecePercentId: 'challenge6PiecePercent', summary: () => superSummary, graphicValue: () => gainWithoutPower },
        // Новые источники (пост-софткап множители):
        { effectValue: () => ALGORITHM_TREE.checkAmount(11) ? ALGORITHM_TREE.effect(0) : new Decimal(1), effectPrefix: 'x', effectMode: 'boost', effectId: 'reflashAlgo11StatsEffect', pieceId: 'reflashAlgo11Piece', piecePercentId: 'reflashAlgo11PiecePercent', summary: () => superSummary },
        { effectValue: () => TREASURES.event.digitalization[1].permanent.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'digiPerm1StatsEffect', pieceId: 'digiPerm1Piece', piecePercentId: 'digiPerm1PiecePercent', summary: () => superSummary },
        { effectValue: () => TREASURES.event.digitalization[1].temporary.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'digiTemp1StatsEffect', pieceId: 'digiTemp1Piece', piecePercentId: 'digiTemp1PiecePercent', summary: () => superSummary },
        { effectValue: () => TREASURES.event.digitalization[2].permanent.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'digiPerm2StatsEffect', pieceId: 'digiPerm2Piece', piecePercentId: 'digiPerm2PiecePercent', summary: () => superSummary },
        { effectValue: () => TREASURES.event.digitalization[5].permanent.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'digiPerm5StatsEffect', pieceId: 'digiPerm5Piece', piecePercentId: 'digiPerm5PiecePercent', summary: () => superSummary },
        { effectValue: () => TREASURES.event.digitalization[5].temporary.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'digiTemp5StatsEffect', pieceId: 'digiTemp5Piece', piecePercentId: 'digiTemp5PiecePercent', summary: () => superSummary },
        { effectValue: () => {
            if (player.virus.effect.time > 0 && player.virus.effect.type == 1) {
                return player.virus.effect.multiplier;
            }
            return new Decimal(1);
        }, effectPrefix: 'x', effectMode: 'boost', effectId: 'virusBuffStatsEffect', pieceId: 'virusBuffPiece', piecePercentId: 'virusBuffPiecePercent', summary: () => superSummary },
    ];

    applyStatsUpdate(sources, 'summaryClickStatsEffect', GAIN_COIN_CLICK.effect());
}

// --- ВКЛАДКА "В СЕКУНДУ" ---

function createGainPerSecondUI() {
    const descriptors = [
        { id: 'smallInvestment', title: 'Небольшая Инвестиция', i18nKey: 'smallInvestmentName', colorStyle: 'background-image: radial-gradient(#23e019, rgba(0, 0, 0, 0)210%)' },
        { id: 'multiplierUpgrade', title: 'Умножитель', i18nKey: 'multiplierName', colorStyle: 'background-image: radial-gradient(#23e019, black 210%)' },
        { id: 'richFame', title: 'Богатая Слава', i18nKey: 'richFameName', colorStyle: 'background-image: radial-gradient(#1226ff, black 210%)' },
        { id: 'negativeAlpha', title: 'Негативная альфа частичка', i18nKey: 'negativeAlphaName', colorStyle: 'background-image: radial-gradient(#1226ff, black 210%)' },
        { id: 'goldenClock', title: 'Золотые часы', i18nKey: 'goldenClockName', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'goldenClock2', title: 'Золотые часы II', i18nKey: 'sixthShopBuyableEffectName', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'achievement15', title: 'Достижение 15', i18nKey: 'achievement15Name', colorStyle: 'background-image: radial-gradient(lightsteelblue, black 210%)' },
        { id: 'challenge8', title: 'Испытание 8', i18nKey: 'challenge8Name', colorStyle: 'background-image: radial-gradient(rgb(127, 210, 136), black 210%)' },
        { id: 'challenge3', title: 'Испытание 3', i18nKey: 'challenge3Name', colorStyle: 'background-image: radial-gradient(rgb(127, 210, 136), black 210%)' },
        { id: 'gainSecond', title: 'Общий доход', i18nKey: 'gainName', colorStyle: 'background-image: radial-gradient(gold, black 210%)' },
        { id: 'secReflashAlgo11', title: 'Алгоритм Рефлеша', i18nKey: 'reflashAlgoName', colorStyle: 'background-image: radial-gradient(#26a826, black 210%)' },
        { id: 'secDigiPerm1', title: 'Цифровизация (Сокровище 1.1)', i18nKey: 'digiPerm1Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'secDigiTemp1', title: 'Цифровизация (Сокровище 1.2)', i18nKey: 'digiTemp1Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'secDigiPerm2', title: 'Цифровизация (Сокровище 2)', i18nKey: 'digiPerm2Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'secDigiPerm5', title: 'Цифровизация (Сокровище 5.1)', i18nKey: 'digiPerm5Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'secDigiTemp5', title: 'Цифровизация (Сокровище 5.2)', i18nKey: 'digiTemp5Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'secVirusBuff', title: 'Вирусный эффект', i18nKey: 'virusBuffName', colorStyle: 'background-image: radial-gradient(rgb(255, 0, 0), black 210%)' }
    ];

    const softcapHTML = `
    <div id="postE13SoftcapSecond" class="multiplierString" style="display: flex;">
        <span id="postE13coinsSoftcapSecondStats" class="text" style="margin-left: 30px" data-i18n="postE13CoinSoftcap1">Пост-е13 Софткап</span>
        <span id="postE13coinsSoftcapSecondStatsEffect" class="text" style="margin-right: 30px">^0.5</span>
    </div>`;

    buildStatsUI('gainPerSecondStats', 'gainPerSecondGraphic', descriptors, 'Общий множитель', 'summarySecondStatsEffect', softcapHTML);
}
createGainPerSecondUI();

function statsPerSecondUpdate() {
    // Считаем единый супер-суммри для шкал без ломающих софткапов
    const superSummary = new Decimal(GAIN_COIN_SECOND.base_effect()).mul(GAIN_COIN_SECOND.post_softcap_effect());

    const sources = [
        { effectValue: () => COIN_BUYABLE_UPGRADES[1].effect(), effectPrefix: '+', effectMode: 'number', effectId: 'smallInvestmentStatsEffect', pieceId: 'smallInvestmentPiece', piecePercentId: 'smallInvestmentPiecePercent', summary: () => superSummary },
        { effectValue: () => COIN_BUYABLE_UPGRADES[4].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'multiplierUpgradeStatsEffect', pieceId: 'multiplierUpgradePiece', piecePercentId: 'multiplierUpgradePiecePercent', summary: () => superSummary },
        { effectValue: () => COIN_SINGLE_UPGRADES[11].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'richFameStatsEffect', pieceId: 'richFamePiece', piecePercentId: 'richFamePiecePercent', summary: () => superSummary },
        { effectValue: () => COIN_SINGLE_UPGRADES[21].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'negativeAlphaStatsEffect', pieceId: 'negativeAlphaPiece', piecePercentId: 'negativeAlphaPiecePercent', summary: () => superSummary },
        { effectValue: () => SHOP_BUYABLE_UPGRADES[2].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'goldenClockStatsEffect', pieceId: 'goldenClockPiece', piecePercentId: 'goldenClockPiecePercent', summary: () => superSummary },
        { effectValue: () => (comCh(8) ? CHALLENGE[8].effect() : 1), effectPrefix: 'x', effectMode: 'boost', effectId: 'challenge8StatsEffect', pieceId: 'challenge8Piece', piecePercentId: 'challenge8PiecePercent', summary: () => superSummary },
        { effectValue: () => Math.pow(1+0.0001*player.clicks.simulated, ACHS.has(15)), effectPrefix: 'x', effectMode: 'boost', effectId: 'achievement15StatsEffect', pieceId: 'achievement15Piece', piecePercentId: 'achievement15PiecePercent', summary: () => superSummary },
        { effectValue: () => (comCh(3) ? CHALLENGE[3].effect() : 1), effectPrefix: 'x', effectMode: 'boost', effectId: 'challenge3StatsEffect', pieceId: 'challenge3Piece', piecePercentId: 'challenge3PiecePercent', summary: () => superSummary },
        { effectValue: () => SHOP_BUYABLE_UPGRADES[9].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'goldenClock2StatsEffect', pieceId: 'goldenClock2Piece', piecePercentId: 'goldenClock2PiecePercent', summary: () => superSummary },
        { effectValue: () => GAIN_COIN.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'gainSecondStatsEffect', pieceId: 'gainSecondPiece', piecePercentId: 'gainSecondPiecePercent', summary: () => superSummary },
        { effectValue: () => ALGORITHM_TREE.checkAmount(11) ? ALGORITHM_TREE.effect(0) : new Decimal(1), effectPrefix: 'x', effectMode: 'boost', effectId: 'secReflashAlgo11StatsEffect', pieceId: 'secReflashAlgo11Piece', piecePercentId: 'secReflashAlgo11PiecePercent', summary: () => superSummary },
        { effectValue: () => TREASURES.event.digitalization[1].permanent.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'secDigiPerm1StatsEffect', pieceId: 'secDigiPerm1Piece', piecePercentId: 'secDigiPerm1PiecePercent', summary: () => superSummary },
        { effectValue: () => TREASURES.event.digitalization[1].temporary.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'secDigiTemp1StatsEffect', pieceId: 'secDigiTemp1Piece', piecePercentId: 'secDigiTemp1PiecePercent', summary: () => superSummary },
        { effectValue: () => TREASURES.event.digitalization[2].permanent.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'secDigiPerm2StatsEffect', pieceId: 'secDigiPerm2Piece', piecePercentId: 'secDigiPerm2PiecePercent', summary: () => superSummary },
        { effectValue: () => TREASURES.event.digitalization[5].permanent.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'secDigiPerm5StatsEffect', pieceId: 'secDigiPerm5Piece', piecePercentId: 'secDigiPerm5PiecePercent', summary: () => superSummary },
        { effectValue: () => TREASURES.event.digitalization[5].temporary.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'secDigiTemp5StatsEffect', pieceId: 'secDigiTemp5Piece', piecePercentId: 'secDigiTemp5PiecePercent', summary: () => superSummary },
        { effectValue: () => {
            if (player.virus.effect.time > 0 && player.virus.effect.type == 1) {
                return player.virus.effect.multiplier;
            }
            return new Decimal(1);
        }, effectPrefix: 'x', effectMode: 'boost', effectId: 'secVirusBuffStatsEffect', pieceId: 'secVirusBuffPiece', piecePercentId: 'secVirusBuffPiecePercent', summary: () => superSummary }
    ];

    applyStatsUpdate(sources, 'summarySecondStatsEffect', GAIN_COIN_SECOND.effect());
}

// --- ВКЛАДКА "ДОХОД" (GAIN) ---

function createGainWholeUI() {
    const descriptors = [
        { id: 'alphaPower', title: 'Альфа-Сила', i18nKey: 'alphaPowerName', colorStyle: 'background-image: radial-gradient(#23e019, black 210%)' },
        { id: 'doublerPlus', title: 'Удвоитель+', i18nKey: 'doublerPlusName', colorStyle: 'background-image: radial-gradient(#1226ff, rgba(0, 0, 0, 0)210%)' },
        { id: 'cashBack', title: 'Кэшбэк', i18nKey: 'cashBack', colorStyle: 'background-image: radial-gradient(#1226ff, black 210%)' },
        { id: 'goldenKey', title: 'Золотой ключ', i18nKey: 'goldenKeyName', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'goldenKey2', title: 'Золотой ключ 2', i18nKey: 'sixthShopBuyableEffectName', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'overdriveType1', title: 'Овердрайв', i18nKey: 'overdrive', colorStyle: 'background-image: radial-gradient(gold, black 210%)' },
        { id: 'achievement28', title: 'Достижение 28', i18nKey: 'achievement28Name', colorStyle: 'background-image: radial-gradient(lightsteelblue, black 210%)' },
        { id: 'hourglass', title: 'Часы', i18nKey: 'pse9Name', colorStyle: 'background-image: radial-gradient(rgb(0, 212, 212), black 210%)' },
        { id: 'antiHourglass', title: 'Анти-Часы', i18nKey: 'pse10Name', colorStyle: 'background-image: radial-gradient(rgb(0, 212, 212), black 210%)' },
        { id: 'shards', title: 'Осколки', i18nKey: 'shardsName', colorStyle: 'background-image: radial-gradient(rgb(138, 255, 249), black 210%)' },
        { id: 'achievements', title: 'Достижения', i18nKey: 'achievementsName', colorStyle: 'background-image: radial-gradient(lightsteelblue, black 210%)' },
        { id: 'secondMineralEffect1', title: 'Минерал', i18nKey: 'secondMineral2Name', colorStyle: 'background-image: radial-gradient(rgb(45, 202, 210), black 210%)' },
        { id: 'umultiplier', title: 'У-множители', i18nKey: 'umultiplierName', colorStyle: 'background-image: radial-gradient(cadetblue, black 210%)' },
        { id: 'coinFactory', title: 'Фабрика монет', i18nKey: 'coinFactoryName', colorStyle: 'background-image: radial-gradient(cadetblue, black 210%)' },
        { id: 'fortuneBoostCoin', title: 'Усиление Фортуны', i18nKey: 'coinBlessingName', colorStyle: 'background-image: radial-gradient(hotpink, black 210%)' },
        { id: 'plusCoinsForGain', title: 'Плюс монет', i18nKey: 'plusCoinForCoinsName', colorStyle: 'background-image: radial-gradient(white, black 210%)' },
        { id: 'pchall7', title: 'Испытание Престижа 7', i18nKey: 'pchall7Name', colorStyle: 'background-image: radial-gradient(rgb(0, 212, 212), black 210%)' },
        { id: 'upower', title: 'У-сила', i18nKey: 'upowerName', colorStyle: 'background-image: radial-gradient(palevioletred, black 210%)' },
        { id: 'activity2', title: 'Активность 2', i18nKey: 'pse2Name', colorStyle: 'background-image: radial-gradient(rgb(0, 212, 212), black 210%)' },
        { id: 'gainReflash11', title: 'Рефлеш (Алт. 11)', i18nKey: 'reflashUpg11Name', colorStyle: 'background-image: radial-gradient(#26a826, black 210%)' },
        { id: 'node71', title: 'Рефлеш (Алт. 11)', i18nKey: 'node71Name', colorStyle: 'background-image: radial-gradient(#26a826, black 210%)' }
    ];

    const softcapHTML = `
    <div id="postE15SoftcapGain" class="multiplierString" style="display: flex;">
        <span id="postE15SoftcapGainStats" class="text" style="margin-left: 30px" data-i18n="postE15CoinSoftcap">Пост-е15 Софткап</span>
        <span id="postE15SoftcapGainStatsEffect" class="text" style="margin-right: 30px">^0.5</span>
    </div>`;

    buildStatsUI('wholeGainStats', 'wholeGainGraphic', descriptors, 'Общий множитель', 'summaryGainStatsEffect', softcapHTML);
}
createGainWholeUI();
function statsGainUpdate() {
    const gainWithoutPower1 = findMultiplierDecimal(GAIN_COIN.base_effect().pow(1 / PRESTIGE_SINGLE_UPGRADES[12].effect()), PRESTIGE_SINGLE_UPGRADES[12].effect());
    const temp1 = GAIN_COIN.base_effect().pow(1 / PRESTIGE_SINGLE_UPGRADES[12].effect());
    const gainWithoutPower2 = findMultiplierDecimal(temp1.pow(1 / UTILS_EFFECTS.upower.effect()), UTILS_EFFECTS.upower.effect());

    // Собираем надежный супер-суммарный множитель для шкал (включая рефлеш, если открыт)

    const sources = [
        { effectValue: () => COIN_BUYABLE_UPGRADES[5].effect(), effectPrefix: '+', effectMode: 'number', effectId: 'alphaPowerStatsEffect', pieceId: 'alphaPowerPiece', piecePercentId: 'alphaPowerPiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => COIN_SINGLE_UPGRADES[13].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'doublerPlusStatsEffect', pieceId: 'doublerPlusPiece', piecePercentId: 'doublerPlusPiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => COIN_SINGLE_UPGRADES[22].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'cashBackStatsEffect', pieceId: 'cashBackPiece', piecePercentId: 'cashBackPiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => SHOP_BUYABLE_UPGRADES[3].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'goldenKeyStatsEffect', pieceId: 'goldenKeyPiece', piecePercentId: 'goldenKeyPiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => SHOP_BUYABLE_UPGRADES[10].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'goldenKey2StatsEffect', pieceId: 'goldenKey2Piece', piecePercentId: 'goldenKey2PiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => OVERDRIVE.effect('type1'), effectPrefix: 'x', effectMode: 'boost', effectId: 'overdriveType1StatsEffect', pieceId: 'overdriveType1Piece', piecePercentId: 'overdriveType1PiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => ACHS.effect.coin(), effectPrefix: 'x', effectMode: 'boost', effectId: 'achievementsStatsEffect', pieceId: 'achievementsPiece', piecePercentId: 'achievementsPiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => Math.pow(4, player.achievements.includes(28)), effectPrefix: 'x', effectMode: 'boost', effectId: 'achievement28StatsEffect', pieceId: 'achievement28Piece', piecePercentId: 'achievement28PiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => PRESTIGE_SINGLE_UPGRADES[31].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'hourglassStatsEffect', pieceId: 'hourglassPiece', piecePercentId: 'hourglassPiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => PRESTIGE_SINGLE_UPGRADES[32].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'antiHourglassStatsEffect', pieceId: 'antiHourglassPiece', piecePercentId: 'antiHourglassPiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => SHARD_EFFECT.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'shardsStatsEffect', pieceId: 'shardsPiece', piecePercentId: 'shardsPiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => MINERALS[2].effect1(), effectPrefix: 'x', effectMode: 'boost', effectId: 'secondMineralEffect1StatsEffect', pieceId: 'secondMineralEffect1Piece', piecePercentId: 'secondMineralEffect1PiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => UTILS_EFFECTS.umultiplier.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'umultiplierStatsEffect', pieceId: 'umultiplierPiece', piecePercentId: 'umultiplierPiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => SHARD_ACHIEVEMENTS[1].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'coinFactoryStatsEffect', pieceId: 'coinFactoryPiece', piecePercentId: 'coinFactoryPiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => FORTUNE_BOOSTS[1].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'fortuneBoostCoinStatsEffect', pieceId: 'fortuneBoostCoinPiece', piecePercentId: 'fortuneBoostCoinPiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => BALANCE_EFFECTS.plus.buff.coinBuff(), effectPrefix: 'x', effectMode: 'boost', effectId: 'plusCoinsForGainStatsEffect', pieceId: 'plusCoinsForGainPiece', piecePercentId: 'plusCoinsForGainPiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => PRESTIGE_CHALLENGE[7].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'pchall7StatsEffect', pieceId: 'pchall7Piece', piecePercentId: 'pchall7PiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => UTILS_EFFECTS.upower.effect(), effectPrefix: '^', effectMode: 'power', effectId: 'upowerStatsEffect', pieceId: 'upowerPiece', piecePercentId: 'upowerPiecePercent', summary: () => GAIN_COIN.base_effect(), graphicValue: () => gainWithoutPower2 },
        { effectValue: () => PRESTIGE_SINGLE_UPGRADES[12].effect(), effectPrefix: '^', effectMode: 'power', effectId: 'activity2StatsEffect', pieceId: 'activity2Piece', piecePercentId: 'activity2PiecePercent', summary: () => GAIN_COIN.base_effect(), graphicValue: () => gainWithoutPower1 },
        
        // Добавляем новый источник рефлеша в массив sources:
        { effectValue: () => REFLASH_SINGLES_UPGRADES[11].unl() ? REFLASH_SINGLES_UPGRADES[11].effect() : new Decimal(1), effectPrefix: 'x', effectMode: 'boost', effectId: 'gainReflash11StatsEffect', pieceId: 'gainReflash11Piece', piecePercentId: 'gainReflash11PiecePercent', summary: () => GAIN_COIN.base_effect() },
        { effectValue: () => ALGORITHM_TREE.checkAmount(71) ? ALGORITHM_TREE.effect(17) : new Decimal(1), effectPrefix: 'x', effectMode: 'boost', effectId: 'node71StatsEffect', pieceId: 'node71Piece', piecePercentId: 'node71PiecePercent', summary: () => GAIN_COIN.base_effect() }

        
    ];

    applyStatsUpdate(sources, 'summaryGainStatsEffect', GAIN_COIN.effect());
}

// --- ВКЛАДКА "СУПЕР-МОНЕТЫ (ШАНС)" ---

function createSuperCoinChanceUI() {
    const descriptors = [
        { id: 'luckyClover', title: 'Клевер удачи', i18nKey: 'luckyCloverName', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'luckyClover2', title: 'Клевер удачи II', i18nKey: 'sixthShopBuyableEffectName', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'charisma', title: 'Харизма', i18nKey: 'charismaName', colorStyle: 'background-image: radial-gradient(rgb(0, 212, 212), black 210%)' },
        { id: 'thirdSingleSuperEffect', title: 'Третий Сингл', i18nKey: 'thirdSingleSuperEffectName', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'firstSuperCrystalEffect', title: 'Супер-кристалл', i18nKey: 'firstSuperCrystalEffectName', colorStyle: 'background-image: radial-gradient(rgb(0, 180, 212), black 210%)' },
        { id: 'firstMineralEffect3', title: 'Минерал', i18nKey: 'firstMineralEffect3Name', colorStyle: 'background-image: radial-gradient(rgb(45, 202, 210), black 210%)' },
        { id: 'superDvor', title: 'Супер-двор', i18nKey: 'superDvorName', colorStyle: 'background-image: radial-gradient(rgb(253, 206, 78), black 210%)' },
        { id: 'hercCursor', title: 'Геркулес', i18nKey: 'hercCursorName', colorStyle: 'background-image: radial-gradient(rgb(0, 212, 212), black 210%)' },
        { id: 'fortuneBoostSupercoin', title: 'Фортуна', i18nKey: 'supercoinBlessingName', colorStyle: 'background-image: radial-gradient(hotpink, black 210%)' },
        { id: 'plusCoinForSupercoin', title: '+Монеты', i18nKey: 'plusCoinForSupercoinsName', colorStyle: 'background-image: radial-gradient(white, black 210%)' },
        { id: 'scDigiPerm3', title: 'Цифровизация (Сокровище 3.1)', i18nKey: 'digiPerm3Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'scDigiTemp2', title: 'Цифровизация (Сокровище 2.2)', i18nKey: 'digiTemp2Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'scVirusBuff4', title: 'Вирусный эффект (Тип 4)', i18nKey: 'virusBuffName', colorStyle: 'background-image: radial-gradient(rgb(255, 0, 0), black 210%)' },
        { id: 'achievement73', title: 'Достижение 73', i18nKey: 'achievement73Name', colorStyle: 'background-image: radial-gradient(lightsteelblue, black 210%)' },
        { id: 'achievement37', title: 'Достижение 37', i18nKey: 'achievement37Name', colorStyle: 'background-image: radial-gradient(lightsteelblue, black 210%)' },
        { id: 'scDigiTemp3', title: 'Цифровизация (Сокровище 3.2)', i18nKey: 'digiTemp3Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' }
    ];

    buildStatsUI('superCoinsChanceStats', 'superCoinsChanceGraphic', descriptors, 'Общий множитель', 'summarySCChanceStatsEffect');
}
createSuperCoinChanceUI();

function statsSuperCoinChanceUpdate() {
    const ach37Graphic = () => findMultiplierInAdditive(ACHS.has(37), GAIN_SUPERCOIN.chance());
    const digiTemp3Val = TREASURES.event.digitalization[3].temporary.effect();
    const digiTemp3Graphic = () => findMultiplierInAdditive(digiTemp3Val, GAIN_SUPERCOIN.chance());

    // Базовый суммарный итог шанса для шкал
    const totalChance = GAIN_SUPERCOIN.chance();

    const sources = [
        { effectValue: () => SHOP_BUYABLE_UPGRADES[4].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'luckyCloverStatsEffect', pieceId: 'luckyCloverPiece', piecePercentId: 'luckyCloverPiecePercent', summary: () => totalChance },
        { effectValue: () => SHOP_BUYABLE_UPGRADES[11].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'luckyClover2StatsEffect', pieceId: 'luckyClover2Piece', piecePercentId: 'luckyClover2PiecePercent', summary: () => totalChance },
        { effectValue: () => COIN_SINGLE_UPGRADES[13].effect_super(), effectPrefix: 'x', effectMode: 'boost', effectId: 'thirdSingleSuperEffectStatsEffect', pieceId: 'thirdSingleSuperEffectPiece', piecePercentId: 'thirdSingleSuperEffectPiecePercent', summary: () => totalChance },
        { effectValue: () => PRESTIGE_SINGLE_UPGRADES[13].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'charismaStatsEffect', pieceId: 'charismaPiece', piecePercentId: 'charismaPiecePercent', summary: () => totalChance },
        { effectValue: () => (Math.pow(1.5, SUPERCRYSTAL_UPGRADES[11].unl())), effectPrefix: 'x', effectMode: 'boost', effectId: 'firstSuperCrystalEffectStatsEffect', pieceId: 'firstSuperCrystalEffectPiece', piecePercentId: 'firstSuperCrystalEffectPiecePercent', summary: () => totalChance },
        { effectValue: () => MINERALS[1].effect3(), effectPrefix: 'x', effectMode: 'boost', effectId: 'firstMineralEffect3StatsEffect', pieceId: 'firstMineralEffect3Piece', piecePercentId: 'firstMineralEffect3PiecePercent', summary: () => totalChance },
        { effectValue: () => SHARD_ACHIEVEMENTS[2].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'superDvorStatsEffect', pieceId: 'superDvorPiece', piecePercentId: 'superDvorPiecePercent', summary: () => totalChance },
        { effectValue: () => BREAKPRESTIGE_SINGLE_UPGRADES[12].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'hercCursorStatsEffect', pieceId: 'hercCursorPiece', piecePercentId: 'hercCursorPiecePercent', summary: () => totalChance },
        { effectValue: () => FORTUNE_BOOSTS[4].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'fortuneBoostSupercoinStatsEffect', pieceId: 'fortuneBoostSupercoinPiece', piecePercentId: 'fortuneBoostSupercoinPiecePercent', summary: () => totalChance },
        { effectValue: () => BALANCE_EFFECTS.plus.buff.chanceBuffer(), effectPrefix: 'x', effectMode: 'boost', effectId: 'plusCoinForSupercoinStatsEffect', pieceId: 'plusCoinForSupercoinPiece', piecePercentId: 'plusCoinForSupercoinPiecePercent', summary: () => totalChance },
        { effectValue: () => TREASURES.event.digitalization[3].permanent.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'scDigiPerm3StatsEffect', pieceId: 'scDigiPerm3Piece', piecePercentId: 'scDigiPerm3PiecePercent', summary: () => totalChance },
        { effectValue: () => TREASURES.event.digitalization[2].temporary.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'scDigiTemp2StatsEffect', pieceId: 'scDigiTemp2Piece', piecePercentId: 'scDigiTemp2PiecePercent', summary: () => totalChance },
        { effectValue: () => {
            if (player.virus.effect.time > 0 && player.virus.effect.type == 4) {
                return player.virus.effect.multiplier;
            }
            return 1;
        }, effectPrefix: 'x', effectMode: 'boost', effectId: 'scVirusBuff4StatsEffect', pieceId: 'scVirusBuff4Piece', piecePercentId: 'scVirusBuff4PiecePercent', summary: () => totalChance },
        { effectValue: () => Math.pow(1.1, ACHS.has(73)), effectPrefix: 'x', effectMode: 'boost', effectId: 'achievement73StatsEffect', pieceId: 'achievement73Piece', piecePercentId: 'achievement73PiecePercent', summary: () => totalChance },
        { effectValue: () => Number(ACHS.has(37)), effectPrefix: '+', effectMode: 'boost', effectId: 'achievement37StatsEffect', pieceId: 'achievement37Piece', piecePercentId: 'achievement37PiecePercent', summary: () => totalChance, graphicValue: ach37Graphic },
        { effectValue: () => digiTemp3Val, effectPrefix: '+', effectMode: 'boost', effectId: 'scDigiTemp3StatsEffect', pieceId: 'scDigiTemp3Piece', piecePercentId: 'scDigiTemp3PiecePercent', summary: () => totalChance, graphicValue: digiTemp3Graphic },
    ];

    applyStatsUpdate(sources, 'summarySCChanceStatsEffect', GAIN_SUPERCOIN.chance(), 'boost', '');
    document.getElementById('summarySCChanceStatsEffect').innerHTML += '%'; // Докидываем % в конец
}

// --- ВКЛАДКА "КРИСТАЛЛЫ" ---

function createCrystalsUI() {
    const descriptors = [
        { id: 'baseCrystal', title: 'Удвоитель', i18nKey: 'baseCrystalName', colorStyle: 'background-image: radial-gradient(rgb(0, 242, 255), black 210%)' },
        { id: 'achievement282', title: 'Удвоитель', i18nKey: 'achievement28Name', colorStyle: 'background-image: radial-gradient(lightsteelblue, black 210%)' },
        { id: 'brilliantDoubler', title: 'Удвоитель', i18nKey: 'brilliantDoublerName', colorStyle: 'background-image: radial-gradient(rgb(0, 151, 151), black 210%)' },
        { id: 'recycling', title: 'Удвоитель', i18nKey: 'recyclingName', colorStyle: 'background-image: radial-gradient(rgb(111, 202, 199), black 210%)' },
        { id: 'challenge10', title: 'Испытание 10', i18nKey: 'challenge10Name', colorStyle: 'background-image: radial-gradient(rgb(127, 210, 136), black 210%)' },
        { id: 'crystalBoost', title: 'Кристаллический Усилитель', i18nKey: 'crystalBoostName', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'overdrive2Effect', title: 'Кристаллический Усилитель', i18nKey: 'overdrive2Name', colorStyle: 'background-image: radial-gradient(rgb(0, 242, 255), black 210%)' },
        { id: 'thirdMineralEffect1', title: 'Кристаллический Усилитель', i18nKey: 'thirdMineralEffect1Name', colorStyle: 'background-image: radial-gradient(rgb(45, 202, 210), black 210%)' },
        { id: 'secondSuperCrystalSingleEffect', title: 'Кристаллический Усилитель', i18nKey: 'secondSuperCrystalSingleEffectName', colorStyle: 'background-image: radial-gradient(rgb(0, 180, 212), black 210%)' },
        { id: 'prestigeFame', title: 'Кристаллический Усилитель', i18nKey: 'prestigeFameName', colorStyle: 'background-image: radial-gradient(rgb(0, 212, 212), black 210%)' },
        { id: 'crystalShAch', title: 'Кристаллический Усилитель', i18nKey: 'crystalShAchName', colorStyle: 'background-image: radial-gradient(rgb(86, 247, 255), black 210%)' },
        { id: 'fortuneBoostCrystal', title: 'Альфа-Усилитель', i18nKey: 'crystalBlessingName', colorStyle: 'background-image: radial-gradient(hotpink, black 210%)' },
        { id: 'minusCoinsForCrystals', title: 'Альфа-Усилитель', i18nKey: 'minusCoinForCrystalsName', colorStyle: 'background-image: radial-gradient(white, black 210%)' },
        { id: 'pchall1', title: 'Испытание Престижа 1', i18nKey: 'pchall1Name', colorStyle: 'background-image: radial-gradient(rgb(0, 212, 212), black 210%)' },
        { id: 'achievementBonus2', title: 'Кристаллический Усилитель', i18nKey: 'achievementBonus2Name', colorStyle: 'background-image: radial-gradient(lightsteelblue, black 210%)' },
        { id: 'crystalDigiPerm4', title: 'Цифровизация (Сокровище 4.1)', i18nKey: 'digiPerm4Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'crystalDigiTemp4', title: 'Цифровизация (Сокровище 4.2)', i18nKey: 'digiTemp4Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'crystalDigiPerm5', title: 'Цифровизация (Сокровище 5.1)', i18nKey: 'digiPerm5Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'crystalDigiTemp5', title: 'Цифровизация (Сокровище 5.2)', i18nKey: 'digiTemp5Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'crystalVirusBuff2', title: 'Вирусный эффект (Тип 2)', i18nKey: 'virusBuffName', colorStyle: 'background-image: radial-gradient(rgb(255, 0, 0), black 210%)' },
        { id: 'crystalReflashSingle12', title: 'Рефлеш (Сингл 12)', i18nKey: 'reflashUpg12Name', colorStyle: 'background-image: radial-gradient(#26a826, black 210%)' },
        { id: 'crystalReflashAlgo22', title: 'Алгоритм Рефлеша (22)', i18nKey: 'reflashAlgo22Name', colorStyle: 'background-image: radial-gradient(#26a826, black 210%)' },
        { id: 'node81', title: 'Рефлеш (Алт. 11)', i18nKey: 'node81Name', colorStyle: 'background-image: radial-gradient(#26a826, black 210%)' }
    ];

    const softcapHTML = `
    <div id="postE50SoftcapCrystal" class="multiplierString" style="display: flex;">
        <span id="CRYSTAL_GAIN_SC_001Stats" class="text" style="margin-left: 30px" data-i18n="postE50CrystalSoftcap">Пост-е50 Софткап</span>
        <span id="CRYSTAL_GAIN_SC_001StatsEffect" class="text" style="margin-right: 30px">^0.5</span>
    </div>`;

    buildStatsUI('crystalsMultiplierStats', 'crystalsMultiplierGraphic', descriptors, 'Общий множитель', 'summaryCrystalStatsEffect', softcapHTML);
}
createCrystalsUI();

function statsCrystalsUpdate() {
    const gain = GAIN_PRESTIGE_CRYSTALS.base()
    
    const superSummary = GAIN_PRESTIGE_CRYSTALS.base_effect() * GAIN_PRESTIGE_CRYSTALS.post_softcap_effect();

    const sources = [
        { effectValue: () => gain, effectPrefix: 'x', effectMode: 'boost', effectId: 'baseCrystalStatsEffect', pieceId: 'baseCrystalPiece', piecePercentId: 'baseCrystalPiecePercent', summary: () => superSummary },
        { effectValue: () => Math.pow(4, ACHS.has(28)), effectPrefix: 'x', effectMode: 'boost', effectId: 'achievement282StatsEffect', pieceId: 'achievement282Piece', piecePercentId: 'achievement282PiecePercent', summary: () => superSummary },
        { effectValue: () => PRESTIGE_BUYABLE_UPGRADES[1].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'brilliantDoublerStatsEffect', pieceId: 'brilliantDoublerPiece', piecePercentId: 'brilliantDoublerPiecePercent', summary: () => superSummary },
        { effectValue: () => SHARD_SINGLE_UPGRADES[11].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'recyclingStatsEffect', pieceId: 'recyclingPiece', piecePercentId: 'recyclingPiecePercent', summary: () => superSummary },
        { effectValue: () => (comCh(10) ? CHALLENGE[10].effect() : 1), effectPrefix: 'x', effectMode: 'boost', effectId: 'challenge10StatsEffect', pieceId: 'challenge10Piece', piecePercentId: 'challenge10PiecePercent', summary: () => superSummary },
        { effectValue: () => SHOP_BUYABLE_UPGRADES[16].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'crystalBoostStatsEffect', pieceId: 'crystalBoostPiece', piecePercentId: 'crystalBoostPiecePercent', summary: () => superSummary },
        { effectValue: () => OVERDRIVE.effect('type2'), effectPrefix: 'x', effectMode: 'boost', effectId: 'overdrive2EffectStatsEffect', pieceId: 'overdrive2EffectPiece', piecePercentId: 'overdrive2EffectPiecePercent', summary: () => superSummary },
        { effectValue: () => MINERALS[3].effect1(), effectPrefix: 'x', effectMode: 'boost', effectId: 'thirdMineralEffect1StatsEffect', pieceId: 'thirdMineralEffect1Piece', piecePercentId: 'thirdMineralEffect1PiecePercent', summary: () => superSummary },
        { effectValue: () => Math.pow(3, SUPERCRYSTAL_UPGRADES[12].unl()), effectPrefix: 'x', effectMode: 'boost', effectId: 'secondSuperCrystalSingleEffectStatsEffect', pieceId: 'secondSuperCrystalSingleEffectPiece', piecePercentId: 'secondSuperCrystalSingleEffectPiecePercent', summary: () => superSummary },
        { effectValue: () => BREAKPRESTIGE_SINGLE_UPGRADES[11].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'prestigeFameStatsEffect', pieceId: 'prestigeFamePiece', piecePercentId: 'prestigeFamePiecePercent', summary: () => superSummary },
        { effectValue: () => SHARD_ACHIEVEMENTS[3].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'crystalShAchStatsEffect', pieceId: 'crystalShAchPiece', piecePercentId: 'crystalShAchPiecePercent', summary: () => superSummary },
        { effectValue: () => ACHS.effect.crystal(), effectPrefix: 'x', effectMode: 'boost', effectId: 'achievementBonus2StatsEffect', pieceId: 'achievementBonus2Piece', piecePercentId: 'achievementBonus2PiecePercent', summary: () => superSummary },
        { effectValue: () => FORTUNE_BOOSTS[2].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'fortuneBoostCrystalStatsEffect', pieceId: 'fortuneBoostCrystalPiece', piecePercentId: 'fortuneBoostCrystalPiecePercent', summary: () => superSummary },
        { effectValue: () => BALANCE_EFFECTS.minus.buff.crystalGainBuff(), effectPrefix: 'x', effectMode: 'boost', effectId: 'minusCoinsForCrystalsStatsEffect', pieceId: 'minusCoinsForCrystalsPiece', piecePercentId: 'minusCoinsForCrystalsPiecePercent', summary: () => superSummary },
        { effectValue: () => comPch(1) ? PRESTIGE_CHALLENGE[1].effect() : 1, effectPrefix: 'x', effectMode: 'boost', effectId: 'pchall1StatsEffect', pieceId: 'pchall1Piece', piecePercentId: 'pchall1PiecePercent', summary: () => superSummary },
        { effectValue: () => TREASURES.event.digitalization[4].permanent.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'crystalDigiPerm4StatsEffect', pieceId: 'crystalDigiPerm4Piece', piecePercentId: 'crystalDigiPerm4PiecePercent', summary: () => superSummary },
        { effectValue: () => TREASURES.event.digitalization[4].temporary.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'crystalDigiTemp4StatsEffect', pieceId: 'crystalDigiTemp4Piece', piecePercentId: 'crystalDigiTemp4PiecePercent', summary: () => superSummary },
        { effectValue: () => TREASURES.event.digitalization[5].permanent.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'crystalDigiPerm5StatsEffect', pieceId: 'crystalDigiPerm5Piece', piecePercentId: 'crystalDigiPerm5PiecePercent', summary: () => superSummary },
        { effectValue: () => TREASURES.event.digitalization[5].temporary.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'crystalDigiTemp5StatsEffect', pieceId: 'crystalDigiTemp5Piece', piecePercentId: 'crystalDigiTemp5PiecePercent', summary: () => superSummary },
        
        { effectValue: () => {
            if (player.virus.effect.time > 0 && player.virus.effect.type == 2) {
                return player.virus.effect.multiplier;
            }
            return 1;
        }, effectPrefix: 'x', effectMode: 'boost', effectId: 'crystalVirusBuff2StatsEffect', pieceId: 'crystalVirusBuff2Piece', piecePercentId: 'crystalVirusBuff2PiecePercent', summary: () => superSummary },
        { effectValue: () => ALGORITHM_TREE.effect(2), effectPrefix: 'x', effectMode: 'boost', effectId: 'crystalReflashAlgo22StatsEffect', pieceId: 'crystalReflashAlgo22Piece', piecePercentId: 'crystalReflashAlgo22PiecePercent', summary: () => superSummary },
        { effectValue: () => ALGORITHM_TREE.checkAmount(81) ? ALGORITHM_TREE.effect(18) : new Decimal(1), effectPrefix: 'x', effectMode: 'boost', effectId: 'node81StatsEffect', pieceId: 'node81Piece', piecePercentId: 'node81PiecePercent', summary: () => superSummary},
        { effectValue: () => REFLASH_SINGLES_UPGRADES[12].unl() ? REFLASH_SINGLES_UPGRADES[12].effect() : 1, effectPrefix: 'x', effectMode: 'boost', effectId: 'crystalReflashSingle12StatsEffect', pieceId: 'crystalReflashSingle12Piece', piecePercentId: 'crystalReflashSingle12PiecePercent', summary: () => superSummary },

        { effectValue: () => GAIN_PRESTIGE_CRYSTALS.softcap_power(), effectPrefix: '^', effectMode: 'power', effectId: 'CRYSTAL_GAIN_SC_001StatsEffect' }
    ];

    applyStatsUpdate(sources, 'summaryCrystalStatsEffect', GAIN_PRESTIGE_CRYSTALS.effect());
}

// --- ОСКОЛКИ (SHARDS) ---
function createShardsUI() {
    buildStatsUI('shardsPerClickStats', 'shardsPerClickGraphic', [
        { id: 'firstShardBuyableEffect', title: 'Удвоитель', i18nKey: 'firstShardBuyableEffectName', colorStyle: 'background-image: radial-gradient(rgb(111, 202, 199), black 210%)' },
        { id: 'fifthShopBuyableEffect', title: 'Удвоитель', i18nKey: 'firstShardBuyableEffectName', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'ninthSuperCrystalSingleEffect', title: 'Удвоитель', i18nKey: 'ninthSuperCrystalSingleEffectName', colorStyle: 'background-image: radial-gradient(rgb(0, 151, 151), black 210%)' },
        { id: 'fortuneBoostShardClick', title: 'Альфа-Усилитель', i18nKey: 'shardBlessingName', colorStyle: 'background-image: radial-gradient(hotpink, black 210%)' },
        { id: 'breakPrestigeBuyable31', title: 'Удвоитель', i18nKey: 'triplerName', colorStyle: 'background-image: radial-gradient(rgb(111, 202, 199), black 210%)' },
        { id: 'shardClickDigiPerm5', title: 'Цифровизация (Сокровище 5.1)', i18nKey: 'digiPerm5Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'shardClickDigiTemp5', title: 'Цифровизация (Сокровище 5.2)', i18nKey: 'digiTemp5Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'shardClickVirus3', title: 'Вирусный эффект (Тип 3)', i18nKey: 'virusBuffName', colorStyle: 'background-image: radial-gradient(rgb(255, 0, 0), black 210%)' },
        { id: 'shardClickReflashAlgo42', title: 'Алгоритм Рефлеша (42)', i18nKey: 'reflashAlgo42Name', colorStyle: 'background-image: radial-gradient(#26a826, black 210%)' },
        { id: 'nodeshClick91', title: 'Рефлеш (Алт. 11)', i18nKey: 'node91Name', colorStyle: 'background-image: radial-gradient(#26a826, black 210%)' }
    ], 'Общий множитель', 'summaryShPerClickStatsEffect');

    buildStatsUI('shardsPerSecondStats', 'shardsPerSecondGraphic', [
        { id: 'secondShardBuyableEffect', title: 'Удвоитель', i18nKey: 'secondShardBuyableEffectName', colorStyle: 'background-image: radial-gradient(rgb(111, 202, 199), black 210%)' },
        { id: 'fifthShopBuyableEffect2', title: 'Удвоитель', i18nKey: 'fifthShopBuyableEffectStats2Name', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'thirdMineralEffect2', title: 'Удвоитель', i18nKey: 'thirdMineralEffect2Name', colorStyle: 'background-image: radial-gradient(rgb(45, 202, 210), black 210%)' },
        { id: 'shardShAch', title: 'Удвоитель', i18nKey: 'shardShAchName', colorStyle: 'background-image: radial-gradient(rgb(86, 247, 255), black 210%)' },
        { id: 'achievement39', title: 'Удвоитель', i18nKey: 'achievement39Name', colorStyle: 'background-image: radial-gradient(lightsteelblue, black 210%)' },
        { id: 'fortuneBoostShardSecond', title: 'Удвоитель', i18nKey: 'shardBlessingName', colorStyle: 'background-image: radial-gradient(hotpink, black 210%)' },
        { id: 'breakPrestigeBuyable32', title: 'Удвоитель', i18nKey: 'triplerName', colorStyle: 'background-image: radial-gradient(rgb(111, 202, 199), black 210%)' },
        { id: 'achievementBonus3', title: 'Удвоитель', i18nKey: 'achievementBonus3Name', colorStyle: 'background-image: radial-gradient(lightsteelblue, black 210%)' },
        { id: 'shardSecDigiPerm5', title: 'Цифровизация (Сокровище 5.1)', i18nKey: 'digiPerm5Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'shardSecDigiTemp5', title: 'Цифровизация (Сокровище 5.2)', i18nKey: 'digiTemp5Name', colorStyle: 'background-image: radial-gradient(rgb(255, 215, 130), black 210%)' },
        { id: 'shardSecVirus3', title: 'Вирусный эффект (Тип 3)', i18nKey: 'virusBuffName', colorStyle: 'background-image: radial-gradient(rgb(255, 0, 0), black 210%)' },
        { id: 'shardSecReflashAlgo42', title: 'Алгоритм Рефлеша (42)', i18nKey: 'reflashAlgo42Name', colorStyle: 'background-image: radial-gradient(#26a826, black 210%)' },
        { id: 'nodeshSecond91', title: 'Рефлеш (Алт. 11)', i18nKey: 'node91Name', colorStyle: 'background-image: radial-gradient(#26a826, black 210%)' }
    ], 'Общий множитель', 'summaryShPerSecondStatsEffect');

    const effectDescriptors = [
        { id: 'shard', title: 'Удвоитель', i18nKey: 'shardName', colorStyle: 'background-image: radial-gradient(rgb(111, 202, 199), black 210%)' },
        { id: 'achievement30', title: 'Удвоитель', i18nKey: 'achievement30Name', colorStyle: 'background-image: radial-gradient(lightsteelblue, black 210%)' },
        { id: 'fourthShardSingleEffect', title: 'Удвоитель', i18nKey: 'fourthShardSingleEffectName', colorStyle: 'background-image: radial-gradient(rgb(127, 210, 136), black 210%)' },
        { id: 'challengeReward7', title: 'Удвоитель', i18nKey: 'challengeReward7Name', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'pchall3', title: 'Испытание Престижа 3', i18nKey: 'pchall3Name', colorStyle: 'background-image: radial-gradient(rgb(0, 212, 212), black 210%)' },
    ];

    const softcapHTML = `
    <div id="postE7SoftcapShard" class="multiplierString" style="display: flex;">
        <span id="SHARD_EFF_SC_001Stats" class="text" style="margin-left: 30px" data-i18n="postE7ShardSoftcap">Пост-e7 Софткап</span>
        <span id="SHARD_EFF_SC_001StatsEffect" class="text" style="margin-right: 30px">^0.5</span>
    </div>`;

    buildStatsUI('shardsEffectStats', 'shardsEffectGraphic', effectDescriptors, 'Общий множитель', 'summaryShEffectStatsEffect', softcapHTML);
}
createShardsUI();

function statsShardsPerClickUpdate() {
    const totalClick = GAIN_SHARD_CLICK.effect();

    applyStatsUpdate([
        { effectValue: () => SHARD_BUYABLE_UPGRADES[1].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'firstShardBuyableEffectStatsEffect', pieceId: 'firstShardBuyableEffectPiece', piecePercentId: 'firstShardBuyableEffectPiecePercent', summary: () => totalClick },
        { effectValue: () => SHOP_BUYABLE_UPGRADES[5].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'fifthShopBuyableEffectStatsEffect', pieceId: 'fifthShopBuyableEffectPiece', piecePercentId: 'fifthShopBuyableEffectPiecePercent', summary: () => totalClick },
        { effectValue: () => Math.pow(SUPERCRYSTAL_UPGRADES[33].effect(), SUPERCRYSTAL_UPGRADES[33].unl()), effectPrefix: 'x', effectMode: 'boost', effectId: 'ninthSuperCrystalSingleEffectStatsEffect', pieceId: 'ninthSuperCrystalSingleEffectPiece', piecePercentId: 'ninthSuperCrystalSingleEffectPiecePercent', summary: () => totalClick },
        { effectValue: () => FORTUNE_BOOSTS[3].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'fortuneBoostShardClickStatsEffect', pieceId: 'fortuneBoostShardClickPiece', piecePercentId: 'fortuneBoostShardClickPiecePercent', summary: () => totalClick },
        { effectValue: () => BREAKPRESTIGE_BUYABLE_UPGRADES[3].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'breakPrestigeBuyable31StatsEffect', pieceId: 'breakPrestigeBuyable31Piece', piecePercentId: 'breakPrestigeBuyable31PiecePercent', summary: () => totalClick },
        { effectValue: () => TREASURES.event.digitalization[5].permanent.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'shardClickDigiPerm5StatsEffect', pieceId: 'shardClickDigiPerm5Piece', piecePercentId: 'shardClickDigiPerm5PiecePercent', summary: () => totalClick },
        { effectValue: () => TREASURES.event.digitalization[5].temporary.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'shardClickDigiTemp5StatsEffect', pieceId: 'shardClickDigiTemp5Piece', piecePercentId: 'shardClickDigiTemp5PiecePercent', summary: () => totalClick },
        { effectValue: () => {
            if (player.virus.effect.time > 0 && player.virus.effect.type == 3) {
                return player.virus.effect.multiplier;
            }
            return 1;
        }, effectPrefix: 'x', effectMode: 'boost', effectId: 'shardClickVirus3StatsEffect', pieceId: 'shardClickVirus3Piece', piecePercentId: 'shardClickVirus3PiecePercent', summary: () => totalClick },
        { effectValue: () => ALGORITHM_TREE.effect(10), effectPrefix: 'x', effectMode: 'boost', effectId: 'shardClickReflashAlgo42StatsEffect', pieceId: 'shardClickReflashAlgo42Piece', piecePercentId: 'shardClickReflashAlgo42PiecePercent', summary: () => totalClick },
        { effectValue: () => ALGORITHM_TREE.effect(19), effectPrefix: 'x', effectMode: 'boost', effectId: 'nodeshClick91StatsEffect', pieceId: 'nodeshClick91Piece', piecePercentId: 'nodeshClick91PiecePercent', summary: () => totalClick },
    ], 'summaryShPerClickStatsEffect', totalClick);
}

function statsShardsPerSecondUpdate() {
    const totalSecond = GAIN_SHARD_SECOND;

    applyStatsUpdate([
        { effectValue: () => SHARD_BUYABLE_UPGRADES[2].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'secondShardBuyableEffectStatsEffect', pieceId: 'secondShardBuyableEffectPiece', piecePercentId: 'secondShardBuyableEffectPiecePercent', summary: () => totalSecond },
        { effectValue: () => SHOP_BUYABLE_UPGRADES[5].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'fifthShopBuyableEffect2StatsEffect', pieceId: 'fifthShopBuyableEffect2Piece', piecePercentId: 'fifthShopBuyableEffect2PiecePercent', summary: () => totalSecond },
        { effectValue: () => MINERALS[3].effect2(), effectPrefix: 'x', effectMode: 'boost', effectId: 'thirdMineralEffect2StatsEffect', pieceId: 'thirdMineralEffect2Piece', piecePercentId: 'thirdMineralEffect2PiecePercent', summary: () => totalSecond },
        { effectValue: () => SHARD_ACHIEVEMENTS[4].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'shardShAchStatsEffect', pieceId: 'shardShAchPiece', piecePercentId: 'shardShAchPiecePercent', summary: () => totalSecond },
        { effectValue: () => Math.pow(1.337, ACHS.has(39)), effectPrefix: 'x', effectMode: 'boost', effectId: 'achievement39StatsEffect', pieceId: 'achievement39Piece', piecePercentId: 'achievement39PiecePercent', summary: () => totalSecond },
        { effectValue: () => ACHS.effect.shard(), effectPrefix: 'x', effectMode: 'boost', effectId: 'achievementBonus3StatsEffect', pieceId: 'achievementBonus3Piece', piecePercentId: 'achievementBonus3PiecePercent', summary: () => totalSecond },
        { effectValue: () => FORTUNE_BOOSTS[3].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'fortuneBoostShardSecondStatsEffect', pieceId: 'fortuneBoostShardSecondPiece', piecePercentId: 'fortuneBoostShardSecondPiecePercent', summary: () => totalSecond },
        { effectValue: () => BREAKPRESTIGE_BUYABLE_UPGRADES[3].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'breakPrestigeBuyable32StatsEffect', pieceId: 'breakPrestigeBuyable32Piece', piecePercentId: 'breakPrestigeBuyable32PiecePercent', summary: () => totalSecond },
        { effectValue: () => TREASURES.event.digitalization[5].permanent.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'shardSecDigiPerm5StatsEffect', pieceId: 'shardSecDigiPerm5Piece', piecePercentId: 'shardSecDigiPerm5PiecePercent', summary: () => totalSecond },
        { effectValue: () => TREASURES.event.digitalization[5].temporary.effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'shardSecDigiTemp5StatsEffect', pieceId: 'shardSecDigiTemp5Piece', piecePercentId: 'shardSecDigiTemp5PiecePercent', summary: () => totalSecond },
        { effectValue: () => {
            if (player.virus.effect.time > 0 && player.virus.effect.type == 3) {
                return player.virus.effect.multiplier;
            }
            return 1;
        }, effectPrefix: 'x', effectMode: 'boost', effectId: 'shardSecVirus3StatsEffect', pieceId: 'shardSecVirus3Piece', piecePercentId: 'shardSecVirus3PiecePercent', summary: () => totalSecond },
        { effectValue: () => ALGORITHM_TREE.effect(10), effectPrefix: 'x', effectMode: 'boost', effectId: 'shardSecReflashAlgo42StatsEffect', pieceId: 'shardSecReflashAlgo42Piece', piecePercentId: 'shardSecReflashAlgo42PiecePercent', summary: () => totalSecond },
        { effectValue: () => ALGORITHM_TREE.effect(19), effectPrefix: 'x', effectMode: 'boost', effectId: 'nodeshSecond91StatsEffect', pieceId: 'nodeshSecond91Piece', piecePercentId: 'nodeshSecond91PiecePercent', summary: () => totalSecond },
    ], 'summaryShPerSecondStatsEffect', totalSecond);
}

function statsShardsEffectUpdate() {
    applyStatsUpdate([
        { effectValue: () => 1 + player.shard.currency / 100, effectPrefix: 'x', effectMode: 'boost', effectId: 'shardStatsEffect', pieceId: 'shardPiece', piecePercentId: 'shardPiecePercent', summary: () => SHARD_EFFECT.base_effect() },
        { effectValue: () => Math.pow(1+Math.pow(player.prestige.resets, 0.3), ACHS.has(30)), effectPrefix: 'x', effectMode: 'boost', effectId: 'achievement30StatsEffect', pieceId: 'achievement30Piece', piecePercentId: 'achievement30PiecePercent', summary: () => SHARD_EFFECT.base_effect() },
        { effectValue: () => SHARD_SINGLE_UPGRADES[21].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'fourthShardSingleEffectStatsEffect', pieceId: 'fourthShardSingleEffectPiece', piecePercentId: 'fourthShardSingleEffectPiecePercent', summary: () => SHARD_EFFECT.base_effect() },
        { effectValue: () => (comCh(7) ? CHALLENGE[7].effect() : 1), effectPrefix: 'x', effectMode: 'boost', effectId: 'challengeReward7StatsEffect', pieceId: 'challengeReward7Piece', piecePercentId: 'challengeReward7PiecePercent', summary: () => SHARD_EFFECT.base_effect() },
        { effectValue: () => PRESTIGE_CHALLENGE[3].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'pchall3StatsEffect', pieceId: 'pchall3Piece', piecePercentId: 'pchall3PiecePercent', summary: () => SHARD_EFFECT.base_effect() },
        { effectValue: () => SHARD_EFFECT.softcap_power(), effectPrefix: '^', effectMode: 'power', effectId: 'SHARD_EFF_SC_001StatsEffect' }
    ], 'summaryShEffectStatsEffect', SHARD_EFFECT.effect());
}

// --- КРИТ. ШАНС (UI ГЕНЕРИРУЕМ, ФУНКЦИЮ ОБНОВЛЕНИЯ ПРОПУСКАЕМ) ---

function createCritChanceUI() {
    buildStatsUI('critChanceStats', 'critChanceGraphic', [
        { id: 'baseCriticalChanceEffect', title: 'Удвоитель', i18nKey: 'baseCriticalChanceEffectName', colorStyle: 'background-image: radial-gradient(rgb(255, 0, 0), black 210%)' },
        { id: 'fourthSuperCrystalSingleEffect', title: 'Удвоитель', i18nKey: 'fourthSuperCrystalSingleEffectName', colorStyle: 'background-image: radial-gradient(rgb(0, 180, 212), black 210%)' },
        { id: 'eighthShopBuyableEffect', title: 'Удвоитель', i18nKey: 'eighthShopBuyableEffectName', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'firstMineralEffect1', title: 'Удвоитель', i18nKey: 'firstMineralEffect1Name', colorStyle: 'background-image: radial-gradient(rgb(45, 202, 210), black 210%)' },
        { id: 'critChShAch', title: 'Удвоитель', i18nKey: 'critChShAchName', colorStyle: 'background-image: radial-gradient(rgb(179, 0, 0), black 210%)' },
        { id: 'fortuneBoostCritChance', title: 'Альфа-Усилитель', i18nKey: 'critChanceBlessingName', colorStyle: 'background-image: radial-gradient(hotpink, black 210%)' },
        { id: 'plusCoinsForCritChance', title: 'Альфа-Усилитель', i18nKey: 'plusCoinForCritChanceName', colorStyle: 'background-image: radial-gradient(white, black 210%)' }
    ], 'Общий множитель', 'summaryCritChanceStatsEffect');
}
createCritChanceUI();

// Функция statsCritChanceUpdate остается твоя оригинальная (не вставляю ее сюда, чтобы не затирать твою логику весов)

function statsCritChanceUpdate() {
    const setIf = (id, text) => { const el = document.getElementById(id); if (el) el.innerHTML = text; }
    
    // Обновляем текстовые значения
    setIf('baseCriticalChanceEffectStatsEffect', '+' + formatDecimal(1, 'boost'));
    setIf('fourthSuperCrystalSingleEffectStatsEffect', '+' + formatDecimal(SUPERCRYSTAL_UPGRADES[21].unl() ? 2 : 0, 'boost'));
    setIf('eighthShopBuyableEffectStatsEffect', '+' + formatDecimal(SHOP_BUYABLE_UPGRADES[17].effect(), 'boost'));
    setIf('firstMineralEffect1StatsEffect', 'x' + formatDecimal(MINERALS[1].effect1(), 'boost'));
    setIf('critChShAchStatsEffect', 'x' + formatDecimal(SHARD_ACHIEVEMENTS[8].effect(), 'boost'));
    setIf('fortuneBoostCritChanceStatsEffect', 'x' + formatDecimal(FORTUNE_BOOSTS[5].effect(), 'boost'));
    setIf('plusCoinsForCritChanceStatsEffect', 'x' + formatDecimal(BALANCE_EFFECTS.plus.buff.chanceBuffer(), 'boost'));

    const additiveSources = [
        { raw: 1, pid: 'baseCriticalChanceEffectPiece', ppid: 'baseCriticalChanceEffectPiecePercent' },
        { raw: (SUPERCRYSTAL_UPGRADES[21].unl() ? 2 : 0), pid: 'fourthSuperCrystalSingleEffectPiece', ppid: 'fourthSuperCrystalSingleEffectPiecePercent' },
        { raw: SHOP_BUYABLE_UPGRADES[17].effect(), pid: 'eighthShopBuyableEffectPiece', ppid: 'eighthShopBuyableEffectPiecePercent' }
    ];

    const multiplicativeSources = [
        { raw: MINERALS[1].effect1(), pid: 'firstMineralEffect1Piece', ppid: 'firstMineralEffect1PiecePercent' },
        { raw: SHARD_ACHIEVEMENTS[8].effect(), pid: 'critChShAchPiece', ppid: 'critChShAchPiecePercent' },
        { raw: FORTUNE_BOOSTS[5].effect(), pid: 'fortuneBoostCritChancePiece', ppid: 'fortuneBoostCritChancePiecePercent' },
        { raw: BALANCE_EFFECTS.plus.buff.chanceBuffer(), pid: 'plusCoinsForCritChancePiece', ppid: 'plusCoinsForCritChancePiecePercent' },
    ];

    // 1. Считаем «веса» зон
    const sumAdd = additiveSources.reduce((sum, src) => sum + Math.max(0, src.raw), 0);
    
    const getLogWeight = (val) => {
        let num = Number(val);
        if (!isFinite(num) || num <= 1) return 0;
        return Math.log10(num);
    };

    const multWeights = multiplicativeSources.map(src => getLogWeight(src.raw));
    const sumMultWeights = multWeights.reduce((sum, w) => sum + w, 0);

    // Общий объем для пропорции между зонами (если соткап или пусто, страхуем от деления на ноль)
    // Можем дать аддитивной зоне базовый условный вес 1, если там есть хоть что-то, 
    // либо делить пропорционально суммарной значимости.
    const addZonePower = sumAdd > 0 ? sumAdd : 0;
    const multZonePower = sumMultWeights > 0 ? sumMultWeights : 0;
    const totalPower = addZonePower + multZonePower;

    // Если вообще ничего нет, гасим всё
    if (totalPower <= 0) {
        [...additiveSources, ...multiplicativeSources].forEach(src => {
            const pieceEl = document.getElementById(src.pid);
            const piecePercentEl = document.getElementById(src.ppid);
            if (pieceEl) pieceEl.style.display = 'none';
            if (piecePercentEl) piecePercentEl.innerHTML = '';
        });
        setIf('summaryCritChanceStatsEffect', formatDecimal(CRITICAL_CHANCE.effect(), 'boost') + "%");
        return;
    }

    // Проценты высоты всей аддитивной и мультипликативной зоны от общей шкалы (в сумме дают 100%)
    const addZonePct = (addZonePower / totalPower) * 100;
    const multZonePct = (multZonePower / totalPower) * 100;

    // 2. АДДИТИВНАЯ ЗОНА
    additiveSources.forEach(src => {
        const pieceEl = document.getElementById(src.pid);
        const piecePercentEl = document.getElementById(src.ppid);
        if (!pieceEl || !piecePercentEl) return;

        if (src.raw <= 0 || sumAdd <= 0) {
            pieceEl.style.display = 'none';
            piecePercentEl.innerHTML = '';
            return;
        }

        // Доля внутри зоны * размер всей зоны от общей шкалы
        const localShare = src.raw / sumAdd;
        const finalPct = localShare * addZonePct;

        pieceEl.style.display = 'flex';
        pieceEl.style.height = `calc(${finalPct}% - 1px)`;
        piecePercentEl.innerHTML = (finalPct >= 3.0) ? finalPct.toFixed(2) + '%' : '';
    });

    // 3. МУЛЬТИПЛИКАТИВНАЯ ЗОНА
    multiplicativeSources.forEach((src, idx) => {
        const pieceEl = document.getElementById(src.pid);
        const piecePercentEl = document.getElementById(src.ppid);
        if (!pieceEl || !piecePercentEl) return;

        const w = multWeights[idx];
        if (w <= 0 || sumMultWeights <= 0) {
            pieceEl.style.display = 'none';
            piecePercentEl.innerHTML = '';
            return;
        }

        // Доля внутри зоны * размер всей зоны от общей шкалы
        const localShare = w / sumMultWeights;
        const finalPct = localShare * multZonePct;

        pieceEl.style.display = 'flex';
        pieceEl.style.height = `calc(${finalPct}% - 1px)`;
        piecePercentEl.innerHTML = (finalPct >= 3.0) ? finalPct.toFixed(2) + '%' : '';
    });

    setIf('summaryCritChanceStatsEffect', formatDecimal(CRITICAL_CHANCE.effect(), 'boost') + "%");
}

// --- КРИТ. УРОН ---

function createCritMultiUI() {
    buildStatsUI('critMultiStats', 'critMultiGraphic', [
        { id: 'baseCriticalGainEffect', title: 'Удвоитель', i18nKey: 'baseCriticalGainEffectName', colorStyle: 'background-image: radial-gradient(rgb(255, 0, 0), black 210%)' },
        { id: 'fifthSuperCrystalSingleEffect', title: 'Удвоитель', i18nKey: 'fifthSuperCrystalSingleEffectName', colorStyle: 'background-image: radial-gradient(rgb(0, 180, 212), black 210%)' },
        { id: 'ninthShopBuyableEffect', title: 'Удвоитель', i18nKey: 'ninthShopBuyableEffectName', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'firstMineralEffect2', title: 'Удвоитель', i18nKey: 'firstMineralEffect2Name', colorStyle: 'background-image: radial-gradient(rgb(45, 202, 210), black 210%)' },
        { id: 'critMuShAch', title: 'Удвоитель', i18nKey: 'critMuShAchName', colorStyle: 'background-image: radial-gradient(rgb(179, 0, 0), black 210%)' },
        { id: 'thirdBuyableSuperEffect', title: 'Удвоитель', i18nKey: 'thirdBuyableSuperEffectName', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'fortuneBoostCritMulti', title: 'Альфа-Усилитель', i18nKey: 'critMultiplierBlessingName', colorStyle: 'background-image: radial-gradient(hotpink, black 210%)' }
    ], 'Общий множитель', 'summaryCritMultiStatsEffect');
}
createCritMultiUI();

function statsCritMultiUpdate() {
    applyStatsUpdate([
        { effectValue: () => 2, effectPrefix: 'x', effectMode: 'boost', effectId: 'baseCriticalGainEffectStatsEffect', pieceId: 'baseCriticalGainEffectPiece', piecePercentId: 'baseCriticalGainEffectPiecePercent', summary: () => CRITICAL_MULTIPLIER.effect() },
        { effectValue: () => Math.pow(5, SUPERCRYSTAL_UPGRADES[22].unl()), effectPrefix: 'x', effectMode: 'boost', effectId: 'fifthSuperCrystalSingleEffectStatsEffect', pieceId: 'fifthSuperCrystalSingleEffectPiece', piecePercentId: 'fifthSuperCrystalSingleEffectPiecePercent', summary: () => CRITICAL_MULTIPLIER.effect() },
        { effectValue: () => SHOP_BUYABLE_UPGRADES[18].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'ninthShopBuyableEffectStatsEffect', pieceId: 'ninthShopBuyableEffectPiece', piecePercentId: 'ninthShopBuyableEffectPiecePercent', summary: () => CRITICAL_MULTIPLIER.effect() },
        { effectValue: () => MINERALS[1].effect2(), effectPrefix: 'x', effectMode: 'boost', effectId: 'firstMineralEffect2StatsEffect', pieceId: 'firstMineralEffect2Piece', piecePercentId: 'firstMineralEffect2PiecePercent', summary: () => CRITICAL_MULTIPLIER.effect() },
        { effectValue: () => SHARD_ACHIEVEMENTS[9].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'critMuShAchStatsEffect', pieceId: 'critMuShAchPiece', piecePercentId: 'critMuShAchPiecePercent', summary: () => CRITICAL_MULTIPLIER.effect() },
        { effectValue: () => FORTUNE_BOOSTS[6].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'fortuneBoostCritMultiStatsEffect', pieceId: 'fortuneBoostCritMultiPiece', piecePercentId: 'fortuneBoostCritMultiPiecePercent', summary: () => CRITICAL_MULTIPLIER.effect() },
        { effectValue: () => COIN_BUYABLE_UPGRADES[3].effect_super(), effectPrefix: 'x', effectMode: 'boost', effectId: 'thirdBuyableSuperEffectStatsEffect', pieceId: 'thirdBuyableSuperEffectPiece', piecePercentId: 'thirdBuyableSuperEffectPiecePercent', summary: () => CRITICAL_MULTIPLIER.effect() }
    ], 'summaryCritMultiStatsEffect', CRITICAL_MULTIPLIER.effect());
}

// --- СИМУЛЯЦИЯ КЛИКА ---

function createClickSimulationUI() {
    buildStatsUI('clickSimulationStats', 'clickSimulationGraphic', [
        { id: 'thirdSuperCrystalSingleEffect', title: 'Удвоитель', i18nKey: 'thirdSuperCrystalSingleEffectName', colorStyle: 'background-image: radial-gradient(rgb(0, 180, 212), black 210%)' },
        { id: 'fortuneBoostSimulation', title: 'Альфа-Усилитель', i18nKey: 'simulationBlessingName', colorStyle: 'background-image: radial-gradient(hotpink, black 210%)' }
    ], 'Общий множитель', 'summaryClickSimStatsEffect');
}
createClickSimulationUI();

function statsClickSimulationUpdate() {
    applyStatsUpdate([
        { effectValue: () => Math.pow(2, SUPERCRYSTAL_UPGRADES[13].unl()), effectPrefix: 'x', effectMode: 'boost', effectId: 'thirdSuperCrystalSingleEffectStatsEffect', pieceId: 'thirdSuperCrystalSingleEffectPiece', piecePercentId: 'thirdSuperCrystalSingleEffectPiecePercent', summary: () => SIMULATION.effect() },
        { effectValue: () => FORTUNE_BOOSTS[10].effect(), effectPrefix: 'x', effectMode: 'boost', effectId: 'fortuneBoostSimulationStatsEffect', pieceId: 'fortuneBoostSimulationPiece', piecePercentId: 'fortuneBoostSimulationPiecePercent', summary: () => SIMULATION.effect()  }
    ], 'summaryClickSimStatsEffect', SIMULATION.effect());
}

// --- ПРЕСТИЖИ ---
function createPrestigeUI(){
    const descriptors = [
        { id: 'prestigeBase', title: 'Базовый прирост', i18nKey: 'basePrestigesName', colorStyle: 'background-image: radial-gradient(rgba(0, 242, 255, 1), black 210%)' },
        { id: 'prestigeAch35', title: 'Достижение 35', i18nKey: 'achievement35Name', colorStyle: 'background-image: radial-gradient(lightsteelblue, black 210%)' },
        { id: 'prestigeBreakSingle13', title: 'Супер-престиж 13', i18nKey: 'thirdBreakPrestigeSingleEffectName', colorStyle: 'background-image: radial-gradient(rgb(0, 212, 212), black 210%)' },
        { id: 'prestigeShop6', title: 'Магазин 6', i18nKey: 'sixthShopBuyableEffectName', colorStyle: 'background-image: radial-gradient(rgb(255, 174, 0), black 210%)' },
        { id: 'prestigeShardAch7', title: 'Осколки (ach7)', i18nKey: 'prestigeShAchName', colorStyle: 'background-image: radial-gradient(rgb(0, 212, 212), black 210%)' },
        { id: 'prestigeFortune22', title: 'Фортуна 22', i18nKey: 'fifthFortuneSingleEffectName', colorStyle: 'background-image: radial-gradient(hotpink, black 210%)' },
        { id: 'prestigeReflashAlgo32', title: 'Алгоритм Рефлеша (32)', i18nKey: 'reflashAlgoName', colorStyle: 'background-image: radial-gradient(#26a826, black 210%)' }
    ];

    buildStatsUI('prestigeMultiplierStats', 'prestigeMultiplierGraphic', descriptors, 'Итоговый прирост', 'summaryPrestigeStatsEffect');
}
createPrestigeUI();

function statsPrestigeUpdate() {
    const totalPrestige = GAIN_PRESTIGE_RESETS.effect();

    applyStatsUpdate([
        { effectValue: () => (MILESTONES.has(15) ? Math.floor(Math.log10(player.coin.currency + 10) - 14) : 1), effectPrefix: '', effectMode: 'number', effectId: 'prestigeBaseStatsEffect', pieceId: 'prestigeBasePiece', piecePercentId: 'prestigeBasePiecePercent', summary: () => totalPrestige },
        { effectValue: () => (ACHS.has(35) ? (1 + COIN_SINGLE_UPGRADES.totalSuperAmount() / 100) : 1), effectPrefix: 'x', effectMode: 'boost', effectId: 'prestigeAch35StatsEffect', pieceId: 'prestigeAch35Piece', piecePercentId: 'prestigeAch35PiecePercent', summary: () => totalPrestige },
        { effectValue: () => (BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(13) ? BREAKPRESTIGE_SINGLE_UPGRADES[13].effect() : 1), effectPrefix: 'x', effectMode: 'boost', effectId: 'prestigeBreakSingle13StatsEffect', pieceId: 'prestigeBreakSingle13Piece', piecePercentId: 'prestigeBreakSingle13PiecePercent', summary: () => totalPrestige },
        { effectValue: () => (SHOP_BUYABLE_UPGRADES.checkAmount(6) ? SHOP_BUYABLE_UPGRADES[6].effect() : 1), effectPrefix: 'x', effectMode: 'boost', effectId: 'prestigeShop6StatsEffect', pieceId: 'prestigeShop6Piece', piecePercentId: 'prestigeShop6PiecePercent', summary: () => totalPrestige },
        { effectValue: () => (player.shard.achievements[7] ? SHARD_ACHIEVEMENTS[7].effect() : 1), effectPrefix: 'x', effectMode: 'boost', effectId: 'prestigeShardAch7StatsEffect', pieceId: 'prestigeShardAch7Piece', piecePercentId: 'prestigeShardAch7PiecePercent', summary: () => totalPrestige },
        { effectValue: () => (FORTUNE_SINGLE_UPGRADES.checkAmount(22) ? 2 : 1), effectPrefix: 'x', effectMode: 'boost', effectId: 'prestigeFortune22StatsEffect', pieceId: 'prestigeFortune22Piece', piecePercentId: 'prestigeFortune22PiecePercent', summary: () => totalPrestige },
        
        // Новый источник рефлеша для престижей:
        { effectValue: () => ALGORITHM_TREE.effect(6), effectPrefix: 'x', effectMode: 'boost', effectId: 'prestigeReflashAlgo32StatsEffect', pieceId: 'prestigeReflashAlgo32Piece', piecePercentId: 'prestigeReflashAlgo32PiecePercent', summary: () => totalPrestige }
    ], 'summaryPrestigeStatsEffect', totalPrestige, 'number', '');
}

// --- ГЛОБАЛЬНАЯ ОБРАБОТКА НАВЕДЕНИЯ НА ГРАФИКИ (БЕЗ СТАРЫХ ФУНКЦИЙ) ---

document.addEventListener('mouseover', (event) => {
    const piece = event.target.closest('.graphicPiece');
    if (!piece || !piece.id) return;
    
    // Защита от мерцания: игнорируем, если мышь двигается ВНУТРИ самой полоски (например, над текстом 13.55%)
    const related = event.relatedTarget;
    if (related && piece.contains(related)) return;

    // Отрезаем "Piece" от ID (например, "doublerPiece" -> "doubler")
    const prefix = piece.id.replace(/Piece$/, '');
    
    // Находим текст слева и красим напрямую
    const titleEl = document.getElementById(prefix + 'Stats');
    const effectEl = document.getElementById(prefix + 'StatsEffect');
    
    if (titleEl) titleEl.style.color = 'yellow';
    if (effectEl) effectEl.style.color = 'yellow';
});

document.addEventListener('mouseout', (event) => {
    const piece = event.target.closest('.graphicPiece');
    if (!piece || !piece.id) return;
    
    const related = event.relatedTarget;
    if (related && piece.contains(related)) return;

    const prefix = piece.id.replace(/Piece$/, '');
    const titleEl = document.getElementById(prefix + 'Stats');
    const effectEl = document.getElementById(prefix + 'StatsEffect');
    
    // Убираем желтый цвет, возвращая контроль CSS-классу (whiteText)
    if (titleEl) titleEl.style.color = '';
    if (effectEl) effectEl.style.color = '';
});

// НЕ ИСПОЛЬЗУЮТСЯ

function hidePiece(condition, idOfPiece, idOfPiecePercent, summary) {
    if (condition > 1) {
        let ratio = findRatio(condition, summary);
        idOfPiece.style.display = 'flex';
        idOfPiece.style.height = `${ratio}%`;
        idOfPiecePercent.innerHTML = ratio >= 4.5 ? `${ratio}%` : '';
    } else {
        idOfPiece.style.display = 'none';
    }
}

function hidePiece2(condition, idOfPiece, idOfPiecePercent, summary, temp2) {
    if (condition > 0) {
        let ratio = findRatioLinear(condition, summary);
        idOfPiece.style.display = 'flex';
        idOfPiece.style.height = `${ratio}%`;
        idOfPiecePercent.innerHTML = ratio >= 4.5 ? `${(ratio / temp2).toFixed(2)}%` : '';
    } else {
        idOfPiece.style.display = 'none';
    }
}

function hidePieceDecimal(condition, idOfPiece, idOfPiecePercent, summary) {
    let cond = new Decimal(condition), summ = new Decimal(summary);
    if (cond.gt(1)) {
        let ratio = findRatioDecimal(cond, summ);
        idOfPiece.style.display = 'flex';
        idOfPiece.style.height = `calc(${ratio}% - 1px)`;
        idOfPiecePercent.innerHTML = new Decimal(ratio).gte(4.5) ? `${formatNumber(ratio, 'boost')}%` : '';
    } else {
        idOfPiece.style.display = 'none';
    }
}