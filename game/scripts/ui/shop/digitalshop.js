const DIGITAL_BUYABLE_UPGRADES = new ShopBuyablesManager('digital', [
    {
        id: 1,
        power: 1,
        basePrice: 5,
        maxAmount: 100,
        elementId: 'digitalBuyableU1',
        effect: function(x = DIGITAL_BUYABLE_UPGRADES.checkAmount(1)) {
            return 1+x/50
        }
    },
    {
        id: 2,
        power: 1,
        basePrice: 5,
        maxAmount: 100,
        elementId: 'digitalBuyableU2',
        effect: function(x = DIGITAL_BUYABLE_UPGRADES.checkAmount(2)) {
            return 1+x/50
        }
    },
    {
        id: 3,
        power: 1,
        basePrice: 5,
        maxAmount: 100,
        elementId: 'digitalBuyableU3',
        effect: function(x = DIGITAL_BUYABLE_UPGRADES.checkAmount(3)) {
            return 1+x/100
        }
    },
    {
        id: 4,
        power: 1,
        basePrice: 10,
        maxAmount: 100,
        elementId: 'digitalBuyableU4',
        effect: function(x = DIGITAL_BUYABLE_UPGRADES.checkAmount(4)) {
            return 1+x/250
        }
    },
    {
        id: 5,
        power: 1,
        basePrice: 5,
        maxAmount: 100,
        elementId: 'digitalBuyableU5',
        effect: function(x = DIGITAL_BUYABLE_UPGRADES.checkAmount(5)) {
            return 1+x/5
        }
    },
    {
        id: 6,
        power: 1,
        basePrice: 10,
        maxAmount: 100,
        elementId: 'digitalBuyableU6',
        effect: function(x = DIGITAL_BUYABLE_UPGRADES.checkAmount(6)) {
            return 1+x/200
        }
    }
])

const DAILY_REWARDS = {
    daily: {
        min() {
            return 5 * this.multiplier() + TREASURES.event.remembrance[4].permanent.effect();
        },
        max() {
            return 10 * this.multiplier() + TREASURES.event.remembrance[4].permanent.effect()
        },
        multiplier() {
            let effect = 1
            const mults = [
                [true, SHOP_PERMANENT_UPGRADES[1].effect()],
                [true, SHOP_PERMANENT_UPGRADES[6].effect()],
                [true, TREASURES.event.remembrance[4].temporary.effect()],
                [ACHS.has(52), 1.25]
            ];
            mults.forEach(([cond, val]) => { if (cond) effect *= val; });
            return effect;
        }
    },
    export: {
        effect() {
            return (20 * SHOP_PERMANENT_UPGRADES[6].effect() * TREASURES.event.remembrance[4].temporary.effect()) + TREASURES.event.remembrance[4].permanent.effect()
        }
    }
}

/**
 * Возвращает случайное число от минимума до максимума Ежедневной награды
 * @returns случайное число супермонет для награды
 */
function generateDailyReward() {
    return randomNumber(DAILY_REWARDS.daily.min(), DAILY_REWARDS.daily.max());
}

function getDailyReward() {
    // Если игрок ещё не получил ежедневную награду то выдаёт её
    if (!player.got_daily_reward) {
        let gain = player.offline_gain.daily;
        player.digital.currency += gain;
        player.digital.total_currency += gain;
        player.got_daily_reward = true;
        dailyDesc.innerHTML = text.daily.true;
        toggleBadges(['badge-settings', 'badge-misc', 'badge-daily'], false);
    }  // Если игрок уже сегодня забирал награду до показывает текст сколько осталось до следующей
    else {
        dailyDesc.innerHTML = text.daily.false;
    }
    openWindow('daily', true);
}