function unlockHyperCharge(id) {
    const hyperLevel = player.shop.hypercharges[id] || 0;
    const element = document.getElementById(`shopBuyableU${id}`);
    const titleCont = document.getElementById(`shop_hypercharge_title_b${id}`);
    const effectCont = document.getElementById(`shop_hypercharge_b${id}`);

    if (!element) return;

    const hyperTooltip = document.getElementById(`tooltip-shopBuyableU${id}_hyper`);
    function checkHyperLevel(x = hyperLevel, req) { return x >= req ? 'hypercharge_text' : ''; }
    function checkUpcomingBoost(x = hyperLevel, req) { return x === req ? 'hypercharge_upcoming' : ''; }
    function checkHyperCost(x = hyperLevel) {
        return x < 3 ? 
        `<br><span data-i18n="shop_hypercoins_cost_1">${i18next.t('shop_hypercoins_cost_1')}</span> 
            <span id="sb${id}_hcost">${SHOP_BUYABLE_UPGRADES.cost_hyper(id)}</span>
            <span data-i18n="shop_hypercoins_cost_2">${i18next.t('shop_hypercoins_cost_2')}</span>` : '';
    }
    function checkHyperReq(x = hyperLevel) {
        return x < 3 ? 
        `<br><span data-i18n="shop_hypercharge_req_1">${i18next.t('shop_hypercharge_req_1')}</span> <span data-i18n="shop_hypercharge_req_2.${hyperLevel}">${i18next.t(`shop_hypercharge_req_2.${hyperLevel}`)}</span>` : '';
    }

    hyperTooltip.innerHTML = `
        <ut class="hypercharge_text" data-i18n="shop_hypercharge_rank_caps.${hyperLevel}">${i18next.t(`shop_hypercharge_rank_caps.${hyperLevel}`)}</ut>
        <span class="text standard bold" data-i18n="levelupHyperchargeRank.${hyperLevel}">${i18next.t(`levelupHyperchargeRank.${hyperLevel}`)}</span>
        ${hyperLevel < 3 ? `<br><span data-i18n="levelupHyperchargeUnlock">${i18next.t('levelupHyperchargeUnlock')}</span>` : ''}
        <br><span class="${checkHyperLevel(hyperLevel, 1)} ${checkUpcomingBoost(hyperLevel, 0)} text sub grey">
            <span data-i18n="shop_hypercharge_rank.1">${i18next.t('shop_hypercharge_rank.1')}</span><span data-i18n="shop_b${id}_hyper_desc.1">${i18next.t(`shop_b${id}_hyper_desc.1`)}</span>
        </span>
        <br><span class="${checkHyperLevel(hyperLevel, 2)} ${checkUpcomingBoost(hyperLevel, 1)} text sub grey">
            <span data-i18n="shop_hypercharge_rank.2">${i18next.t('shop_hypercharge_rank.2')}</span><span data-i18n="shop_b${id}_hyper_desc.2">${i18next.t(`shop_b${id}_hyper_desc.2`)}</span>
        </span>
        <br><span class="${checkHyperLevel(hyperLevel, 3)} ${checkUpcomingBoost(hyperLevel, 2)} text sub grey">
            <span data-i18n="shop_hypercharge_rank.3">${i18next.t('shop_hypercharge_rank.3')}</span><span data-i18n="shop_b${id}_hyper_desc.3">${i18next.t(`shop_b${id}_hyper_desc.3`)}</span>
        </span>
        <span>${checkHyperCost(hyperLevel)}</span>
        <span>${checkHyperReq(hyperLevel)}</span>
        <div class="arrow hypercoin_arrow" data-popper-arrow></div>
    `;

    if (hyperLevel < 1) {
        element.classList.remove('hypercoin_border');
        const img = element.querySelector('img');
        if (img) img.removeAttribute('src');
        if (titleCont) titleCont.innerHTML = '';
        if (effectCont) effectCont.innerHTML = '';
        return;
    }

    element.classList.add('hypercoin_border');

    const img = element.querySelector('img');
    if (img) {
        img.src = `/game/assets/images/icons/shop/hypercharge/rank${hyperLevel}_no_outline.png`;
    }

    if (titleCont) {
        titleCont.innerHTML = `<ut class="hypercharge_text" data-i18n="shop_hypercharge_rank_caps.${hyperLevel}">${i18next.t(`shop_hypercharge_rank_caps.${hyperLevel}`)}</ut><br>`;
    }

    if (!effectCont) return;

    if (hyperLevel < 3) {
        effectCont.innerHTML = '';
        return;
    }

    if (player.settings.hypercharge_activated) {
        element.classList.toggle('hypercharge-bought', true);
    }

    effectCont.innerHTML = `
        <span class="hypercharge_text" data-i18n="shop_b${id}_hyper_desc.3_2">${i18next.t(`shop_b${id}_hyper_desc.3_2`)}</span><br>
        <span class="hypercharge_text">
            <span data-i18n="word_hypercurrently">${i18next.t('word_hypercurrently')}</span> <span id="sb${id}_hypereffect">0</span><span id="sb${id}_next_hcont"> => <span id="sb${id}_nheff">0</span></span>
        </span><br>
    `;
}
function hyperize() {
    player.settings.hypercharge_activated = !player.settings.hypercharge_activated;
    const isMod = player.settings.hypercharge_activated;

    SHOP_BUYABLE_UPGRADES._keys.forEach(id => {
        const el = SHOP_BUYABLE_UPGRADES[id]?.element;
        if (!el) return;
        const shopTooltip = document.getElementById(`tooltip-shopBuyableU${id}`)
        const hyperTooltip = document.getElementById(`tooltip-shopBuyableU${id}_hyper`)
        const hyperLevel = player.shop.hypercharges[id] || 0;

        if (isMod) {
            const isMaxHyper = hyperLevel >= 3;
            el.classList.toggle('hypercharge-bought', isMaxHyper);
            el.classList.toggle('hypercharge-mode', !isMaxHyper);
            el.classList.add('hyperchargeButton');
            el.classList.add('hypercoin_border');
            shopTooltip.style.opacity = '0', hyperTooltip.style.opacity = '1'
        } else {
            el.classList.remove('hypercharge-bought', 'hypercharge-mode', 'hyperchargeButton');
            el.classList.toggle('hypercoin_border', hyperLevel >= 1);
            shopTooltip.style.opacity = '1', hyperTooltip.style.opacity = '0'
        }
    });
    initHyperTooltips()
}
