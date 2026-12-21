//SHOP_BUYABLE_UPGRADES
const SHOP_BUYABLE_UPGRADES = new ShopBuyablesManager('shop', [
    { id: 1, get power() { return player.shop.hypercharges[1] >= 2 ? 1.065 : 1.05 }, basePrice: 1.3, get maxAmount() { return player.shop.hypercharges[1] >= 2 ? 200 : 100 }, elementId: 'shopBuyableU1', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(1)) { return player.shop.hypercharges[1] >= 2 ? Math.pow(2, x) : 1 + x / 50; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(1)) { return player.shop.hypercharges[1] >= 3 ? Math.pow(10, x*1.5) : 1 }
    },
    { id: 2, get power() { return player.shop.hypercharges[2] >= 2 ? 1.065 : 1.05 }, basePrice: 1.3, get maxAmount() { return player.shop.hypercharges[2] >= 2 ? 200 : 100 }, elementId: 'shopBuyableU2', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(2)) { return player.shop.hypercharges[2] >= 2 ? Math.pow(2, x) : 1 + x / 50; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(2)) { return player.shop.hypercharges[2] >= 3 ? Math.pow(10, x*1.5) : 1 }
    },
    { id: 3, get power() { return player.shop.hypercharges[3] >= 2 ? 1.0715 : 1.06 }, basePrice: 1.4, get maxAmount() { return player.shop.hypercharges[3] >= 2 ? 200 : 100 }, elementId: 'shopBuyableU3', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(3)) { return player.shop.hypercharges[3] >= 2 ? Math.pow(1.8, x) : 1 + x / 66.666666; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(3)) { return player.shop.hypercharges[3] >= 3 ? Math.pow(10, x*1.5) : 1 }
    },
    { id: 4, get power() { return player.shop.hypercharges[4] >= 2 ? 1.075 : 1.065 }, basePrice: 1.5, get maxAmount() { return player.shop.hypercharges[4] >= 2 ? 200 : 100 }, elementId: 'shopBuyableU4', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(4)) { return player.shop.hypercharges[4] >= 2 ? 1 + x / 75 : 1 + x / 100; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(4)) { return player.shop.hypercharges[4] >= 3 ? 1 + x / 200 : 1 }
    },
    { id: 5, get power() { return player.shop.hypercharges[5] >= 2 ? 1.175 : 1.125 }, basePrice: 5, get maxAmount() { return player.shop.hypercharges[5] >= 2 ? 100 : 50 }, elementId: 'shopBuyableU5', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(5)) { return player.shop.hypercharges[5] >= 2 ? Math.pow(1.2, x) : 1 + x / 2; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(5)) { return player.shop.hypercharges[5] >= 3 ? x / 33.3333333 : 0 }
    },
    { id: 6, get power() { return player.shop.hypercharges[6] >= 2 ? 1.0875 : 1.075 }, basePrice: 10, get maxAmount() { return player.shop.hypercharges[6] >= 2 ? 200 : 100 }, elementId: 'shopBuyableU6', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(6)) { return player.shop.hypercharges[6] >= 2 ? 1 + x : 1 + x / 50; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(6)) { return player.shop.hypercharges[6] >= 3 ? x / 10 : 0 }
    },
    { id: 7, get power() { return player.shop.hypercharges[7] >= 2 ? 1.8 : 1.5 }, basePrice: 15, get maxAmount() { return player.shop.hypercharges[7] >= 2 ? 20 : 10 }, elementId: 'shopBuyableU7', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(7)) { return player.shop.hypercharges[7] >= 2 ? 1 + x / 60 : 1 + x / 100; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(7)) { return player.shop.hypercharges[7] >= 3 ? x * 4 : 0 }
    },
    { id: 8, get power() { return player.shop.hypercharges[8] >= 2 ? 1.0925 : 1.075 }, basePrice: 5, get maxAmount() { return player.shop.hypercharges[8] >= 2 ? 200 : 100 }, elementId: 'shopBuyableU8', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(8)) { return player.shop.hypercharges[8] >= 2 ? Math.pow(5, x) : 1 + x / 10; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(8)) { return player.shop.hypercharges[8] >= 3 ? x / 6000 : 0 }
    },
    { id: 9, get power() { return player.shop.hypercharges[9] >= 2 ? 1.0875 : 1.075 }, basePrice: 5, get maxAmount() { return player.shop.hypercharges[9] >= 2 ? 200 : 100 }, elementId: 'shopBuyableU9', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(9)) { return player.shop.hypercharges[9] >= 2 ? Math.pow(5, x) : 1 + x / 10; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(9)) { return player.shop.hypercharges[9] >= 3 ? x / 6000 : 0 }
    },
    { id: 10, get power() { return player.shop.hypercharges[10] >= 2 ? 1.095 : 1.08 }, basePrice: 5.5, get maxAmount() { return player.shop.hypercharges[10] >= 2 ? 200 : 100 }, elementId: 'shopBuyableU10', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(10)) { return player.shop.hypercharges[10] >= 2 ? Math.pow(4, x) : 1 + x / 15; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(10)) { return player.shop.hypercharges[10] >= 3 ? Math.pow(7, x) : 1 }
    },
    { id: 11, get power() { return player.shop.hypercharges[11] >= 2 ? 1.1 : 1.09 }, basePrice: 6, get maxAmount() { return player.shop.hypercharges[11] >= 2 ? 200 : 100 }, elementId: 'shopBuyableU11', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(11)) { return player.shop.hypercharges[11] >= 2 ? 1 + x / 60 : 1 + x / 75; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(11)) { return player.shop.hypercharges[11] >= 3 ? x / 50000 : 0 }
    },
    { id: 12, get power() { return player.shop.hypercharges[12] >= 2 ? 1.215 : 1.15 }, basePrice: 20, get maxAmount() { return player.shop.hypercharges[12] >= 2 ? 100 : 50 }, elementId: 'shopBuyableU12', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(12)) { return player.shop.hypercharges[12] >= 2 ? x * 300 : x * 60; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(12)) { return player.shop.hypercharges[12] >= 3 ? Math.pow(1.065, x) : 1 }
    },
    { id: 13, get power() { return player.shop.hypercharges[13] >= 2 ? 1.45 : 1.3 }, basePrice: 50, get maxAmount() { return player.shop.hypercharges[13] >= 2 ? 40 : 20 }, elementId: 'shopBuyableU13', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(13)) { return player.shop.hypercharges[13] >= 2 ? 1 + x / 40 : 1 + x / 50; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(13)) { return player.shop.hypercharges[13] >= 3 ? 1 + x / 150 : 1 }
    },
    { id: 14, get power() { return player.shop.hypercharges[14] >= 2 ? 1.275 : 1.2 }, basePrice: 25, get maxAmount() { return player.shop.hypercharges[14] >= 2 ? 100 : 50 }, elementId: 'shopBuyableU14', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(14)) { return player.shop.hypercharges[14] >= 2 ? 1 + x / 4 : 1 + x / 10; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(14)) { return player.shop.hypercharges[14] >= 3 ? 1 + x / 50 : 1 }
    },
    { id: 15, get power() { return player.shop.hypercharges[15] >= 2 ? 1.75 : 1.5 }, basePrice: 120, get maxAmount() { return player.shop.hypercharges[15] >= 2 ? 20 : 10 }, elementId: 'shopBuyableU15', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(15)) { return player.shop.hypercharges[15] >= 2 ? 1 + x / 4 : 1 + x / 10; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(15)) { return player.shop.hypercharges[15] >= 3 ? 1 + x / 20 : 1 }
    },
    { id: 16, get power() { return player.shop.hypercharges[16] >= 2 ? 1.25 : 1.175 }, basePrice: 10, get maxAmount() { return player.shop.hypercharges[16] >= 2 ? 100 : 25 }, elementId: 'shopBuyableU16', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(16)) { return player.shop.hypercharges[16] >= 2 ? Math.pow(1.6, x) : 1 + x / 12.5; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(16)) { return player.shop.hypercharges[16] >= 3 ? x / 5 : 0 }
    },
    { id: 17, get power() { return player.shop.hypercharges[17] >= 2 ? 1.0925 : 1.075 }, basePrice: 10, get maxAmount() { return player.shop.hypercharges[17] >= 2 ? 200 : 100 }, elementId: 'shopBuyableU17', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(17)) { return player.shop.hypercharges[17] >= 2 ? x / 35 : x / 50; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(17)) { return player.shop.hypercharges[17] >= 3 ? x / 4000 : 0 }
    },
    { id: 18, get power() { return player.shop.hypercharges[18] >= 2 ? 1.1 : 1.085 }, basePrice: 5, get maxAmount() { return player.shop.hypercharges[18] >= 2 ? 200 : 100 }, elementId: 'shopBuyableU18', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(18)) { return player.shop.hypercharges[18] >= 2 ? Math.pow(1.25, x) : 1 + x / 10; }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(18)) { return player.shop.hypercharges[18] >= 3 ? Math.pow(12, x) : 1 }
    },
    { id: 19, get power() { return player.shop.hypercharges[19] >= 2 ? 1.9 : 1.6 }, basePrice: 200, get maxAmount() { return player.shop.hypercharges[19] >= 2 ? 25 : 10 }, elementId: 'shopBuyableU19', 
        effect: function(x = SHOP_BUYABLE_UPGRADES.checkAmount(19)) { return player.shop.hypercharges[19] >= 2 ? Math.pow(5, x) : Math.pow(4, x); }, 
        hyper_effect(x = SHOP_BUYABLE_UPGRADES.checkAmount(19)) { return player.shop.hypercharges[19] >= 3 ? x / 1000 : 0 }
    }
], 'upgrades')

//SHOP_SPECIAL_UPGRADES
const SHOP_SPECIAL_UPGRADES = new ShopSpecialManager('shop', 'special', [
    // { id: 1, elementId: 'shopSingleU1', basePrice: 250 },
    { id: 1, elementId: 'shopSingleU1', basePrice: 500 },
    { id: 2, elementId: 'shopSingleU2', basePrice: 1000 },
    { id: 3, elementId: 'shopSingleU3', basePrice: 1500 },
    { id: 4, elementId: 'shopSingleU4', basePrice: 1000 },
    { id: 5, elementId: 'shopSingleU5', basePrice: 3000 },
    { id: 6, elementId: 'shopSingleU6', basePrice: 0 },
    { id: 7, elementId: 'shopSingleU7', basePrice: 10000 },
    { id: 8, elementId: 'shopSingleU8', basePrice: 50000 },
])

//SHOP_PERMANENT_UPGRADES
const SHOP_PERMANENT_UPGRADES = new ShopPermanentManager('shop', [
    { id: 1, power: 2, basePrice: 100, maxAmount: 5, elementId: 'shopPermanentU1', effect: function(x = SHOP_PERMANENT_UPGRADES.checkAmount(1)) { return 1 + x / 10; } },
    { id: 2, power: 5, basePrice: 1000, maxAmount: 3, elementId: 'shopPermanentU2', effect: function(x = SHOP_PERMANENT_UPGRADES.checkAmount(2)) { return x == 0 ? 0 : Math.pow(2, x - 1); } },
    { id: 3, power: 1.5, basePrice: 1400, maxAmount: 5, elementId: 'shopPermanentU3', effect: function(x = SHOP_PERMANENT_UPGRADES.checkAmount(3)) { return 0.5 + 0.015 * x; } },
    { id: 4, power: 1.5, basePrice: 1500, maxAmount: 5, elementId: 'shopPermanentU4', effect: function(x = SHOP_PERMANENT_UPGRADES.checkAmount(4)) { return !x ? 0 : 75 * x; } },
    { id: 5, power: 1.4, basePrice: 100, maxAmount: 5, elementId: 'shopPermanentU5', effect: function(x = SHOP_PERMANENT_UPGRADES.checkAmount(5)) { return !x ? 0 : x * 5; } },
    { id: 6, power: 1.25, basePrice: 250, maxAmount: 10, elementId: 'shopPermanentU6', effect: function(x = SHOP_PERMANENT_UPGRADES.checkAmount(6)) { return 1 + x / 10; } },
    { id: 7, power: 1.75, basePrice: 150, maxAmount: 10, elementId: 'shopPermanentU7', effect: function(x = SHOP_PERMANENT_UPGRADES.checkAmount(7)) { return 1 + x / 40; } },
    { id: 8, power: 1.5, basePrice: 100, maxAmount: 20, elementId: 'shopPermanentU8', effect: function(x = SHOP_PERMANENT_UPGRADES.checkAmount(8)) { return !x ? 1 : Math.pow(10, x / 6.666667) * 1000; } },
], 'permanentUpgrades');

//SHOP_ITEMS
const SHOP_ITEMS = new ShopItemsManager([
    { id: 1, maxAmount: 5, elementId: 'shopItem1', cost: () => 80, effect: () => { return player.shop.items.used[1]} },
    { id: 2, maxAmount: 3, elementId: 'shopItem2', cost: () => 250, effect: () => { return player.shop.items.used[2] } },
    { id: 3, maxAmount: 10, elementId: 'shopItem3', cost: () => 120, effect: () => offline_gain_time_warp(180) },
    { id: 4, maxAmount: 1, elementId: 'shopItem4', cost: () => 600, effect: () => { return player.shop.items.used[4]*1.05 }},
    { id: 5, maxAmount: 1, elementId: 'shopItem5', cost: () => 1000, effect: () => { return player.shop.items.used[5]*1.05 }},
    { id: 6, maxAmount: 2, elementId: 'shopItem6', cost: () => 300, effect: () => { return player.shop.items.used[6] }}
])

//так тут уже посложнее, надо чтобы одна пара кнопок-стрелок меняла полки НА ОДНОЙ ВКЛАДКЕ которые ещё так уебищно размечены мною
function changeShopPage(direction, reset=false) {
    //пусть для всех вкладок будет от 1 до 2 вкладок
    let minPage = 1, maxPage = 2

    //определяем цифру что за вкладка открыта (покупаемые, постоянные, особые или предметы)
    let shopTab = ELS.selectedShopTab

    //определяем какие вкладки будет менять
    const rowTypes = ['shopBuyablesRow', 'shopPermanentRow', 'shopSpecialRow', 'shopItemsRow']
    const requiredRow = rowTypes[shopTab]
    //так бляха тут ещё сложнее. Надо определить что если у нас будет 2 пары полок (4 элемента) то будет 1 и 3, 2 и 4, а если 3 пары (6 элементов) то 1 и 4, 2 и 5, 3 и 6, 4 пары (8 элементов) то 1 и 5, 2 и 6, 3 и 7, 4 и 8.
    //так как getElementsByClassName считает уёбищно, нужно как-то вычленить динамично порядковые номера полок. Первая полка будет всегда 1, а вот вторая 1+количество пар полок
    //В теории формула выйдет: { first: 1 (пока пусть 1), second: 1+length/2 }.

    //допустим у нас 2 пары, элементов будет 4. А, так можно просто умножать на индекс текущей страницы что ещё проще сделает ситуацию. 
    const rowElements = [...document.getElementsByClassName(requiredRow)]
    const rowLength = rowElements.length

    //ТЕКУЩИЕ ЭЛЕМЕНТЫ КОТОРЫЕ БУДЕМ СКРЫВАТЬ
    //тут определяется верхняя полка, 1, 2, 3 и т.д., так как её элементы расположены сверху и будут первыми в счетчике getElementsByClassName
    const first_current = ELS.shopPage
    //тут определяется нижняя полка, если 1 пара полок то 1+1=2, если 2 пары полок то 1+2=3, если 3 пары полок то 1+3=4 (как выше указывалось)
    const second_current = ELS.shopPage + rowLength / 2

    //меняем текущий индекс полок
    direction == 'right' ? ELS.shopPage++ : ELS.shopPage--;

    //если переключаем вкладку то сбрасывает текущую страницу до первой
    if (reset) {
        ELS.shopPage = 1
    }

    //СЛЕДУЮЩИЕ ЭЛЕМЕНТЫ КОТОРЫЕ МЫ БУДЕМ ПОКАЗЫВАТЬ
    const first_next = ELS.shopPage
    const second_next = ELS.shopPage + rowLength / 2

    //смена полок, скрываем current и показывает next
    document.getElementsByClassName(requiredRow)[first_current-1].style.display = 'none'
    document.getElementsByClassName(requiredRow)[second_current-1].style.display = 'none'
    document.getElementsByClassName(requiredRow)[first_next-1].style.display = 'flex'
    document.getElementsByClassName(requiredRow)[second_next-1].style.display = 'flex'

    //чек максимума и минимума страниц и показывать стрелку
    if (ELS.shopPage < maxPage)
        document.getElementsByClassName("right-shop-arrow")[0].style.display = "block";
    else
        document.getElementsByClassName("right-shop-arrow")[0].style.display = "none";
    if (ELS.shopPage > minPage)
        document.getElementsByClassName("left-shop-arrow")[0].style.display = "block";
    else   
        document.getElementsByClassName("left-shop-arrow")[0].style.display = "none";
}

function switchShopTab(tab) {
    ELS.selectedShopTab = tab;

    // Скрываем абсолютно все полки магазина
    document.querySelectorAll('.shopShelfRow').forEach(el => {
        el.style.display = 'none';
    });

    // Поскольку у каждой вкладки строго по 2 страницы, 
    // первая страница нужной вкладки всегда начинается с индекса: tab * 2
    const firstTopShelfIndex = tab * 2;
    const firstBottomShelfIndex = tab * 2;

    const topRow = document.getElementsByClassName('shopShelfRowTop')[firstTopShelfIndex];
    const bottomRow = document.getElementsByClassName('shopShelfRowBottom')[firstBottomShelfIndex];

    if (topRow) topRow.style.display = 'flex';
    if (bottomRow) bottomRow.style.display = 'flex';

    // Сбрасываем номер страницы на 1 и выставляем видимость стрелок
    changeShopPage(null, true);
}

/**
 * Если у игрока старое сохранение и он имеет "Разблокируемые" улучшения суперлавки, то переводит их в новый массив "Особые" (тоже самое только название другое) и затем удаляем старый массив
 */
function deleteShopUnlockables() {
    if (player.shop.unlockables) {
        player.shop.unlockables.forEach(upg => {
            player.shop.special.push(upg)
        })
        delete player.shop.unlockables
    }
}

function clampShopPermanentUpgrades() {
    SHOP_PERMANENT_UPGRADES._keys.forEach(id => {
        const max = SHOP_PERMANENT_UPGRADES[id].maxAmount;
        const val = player.shop.permanentUpgrades[id] || 0;
        if (val > max) {
            player.shop.permanentUpgrades[id] = max;
        }
    });
}