const GAIN_HYPERCOIN = {
    chance() {
        let effect = SHOP_BUYABLE_UPGRADES[11].hyper_effect()

        return effect
    },
}


const HYPERCOIN_CONVERT = {
    cost() {
        return 1e6 * (1+player.hypercoin.converted_currency / 5)
    }
}

/**
 * Возвращает true если случайное число, которое генерируется при каждом клике равно 0
 */
function getHypercoin() {
    if (SHOP_BUYABLE_UPGRADES[11].hyper_effect() === 0) return 
    return Math.random() * 100 < GAIN_HYPERCOIN.chance();
}


function convertSupercoinToHypercoin() {
    if (player.supercoin.currency < HYPERCOIN_CONVERT.cost()) return 0
    player.supercoin.currency -= HYPERCOIN_CONVERT.cost()
    player.hypercoin.currency++
    player.hypercoin.total_currency++
    player.hypercoin.converted_currency++
}

const csth = getID('convertSupercoinToHypercoin')

csth.addEventListener('click', () => convertSupercoinToHypercoin());