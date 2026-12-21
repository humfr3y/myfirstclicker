//ACCELERATOR
/**
 * @typedef {AcceleratorManager & { [key: number]: AcceleratorBuyableUpgrade }} TAcceleratorManager
 */

/** @type {TAcceleratorManager} */
const ACCELERATOR = new AcceleratorManager('reflash', [
    {
        id: 1, power: 3, basePrice: 4, elementId: 'acceleratorU1',
        effect: function(x = player.reflash.acceleratorUpgrades[1], y = ACCELERATOR[3].effect()) { return x * 0.175 * y * ALGORITHM_TREE.effect(112); }
    },
    {
        id: 2, power: 3, basePrice: 4, elementId: 'acceleratorU2',
        effect: function(x = player.reflash.acceleratorUpgrades[2], y = ACCELERATOR[3].effect()) { return x * 0.225 * y * ALGORITHM_TREE.effect(112); }
    },
    {
        id: 3, power: 3, basePrice: 4, elementId: 'acceleratorU3',
        effect: function(x = player.reflash.acceleratorUpgrades[3]) { return 1 + x * 0.2 * ALGORITHM_TREE.effect(112); }
    },
    {
        id: 4, power: 3, basePrice: 4, elementId: 'acceleratorU4',
        effect: function(x = player.reflash.acceleratorUpgrades[4]) { return 1 + x * 0.125 * ALGORITHM_TREE.effect(112); }
    },
    {
        id: 5, power: 1.5, basePrice: 50, elementId: 'acceleratorU5',
        effect: function(x = player.reflash.acceleratorUpgrades[5]) {
            if (x === 0) return 1;
            const min = this.min_effect();
            const max = this.max_effect();
            return min + getAcceleratorSeedFloat() * (max - min);
        },
        min_effect: function(x = ACCELERATOR[1].effect(), y = ACCELERATOR[4].effect(), z = player.reflash.acceleratorUpgrades[5]) {
            const mult = y * DIGITAL_BUYABLE_UPGRADES[6].effect() * ALGORITHM_TREE.effect(112) * REFLASH_SINGLES_UPGRADES[21].effect();
            return 1 + z * (1 + x) * mult;
        },
        max_effect: function(x = ACCELERATOR[2].effect(), y = ACCELERATOR[4].effect(), z = player.reflash.acceleratorUpgrades[5]) {
            const mult = y * DIGITAL_BUYABLE_UPGRADES[6].effect() * ALGORITHM_TREE.effect(112) * REFLASH_SINGLES_UPGRADES[21].effect();
            return 1 + z * (2.5 + x) * mult;
        }
    },
], 'acceleratorUpgrades');

function getAcceleratorSeedFloat() {
    if (!player.reflash.seed) {
        player.reflash.seed = Math.floor(Math.random() * 4294967296);
    }
    return player.reflash.seed / 4294967296;
}
/**
 * Каждое Перепрошивание генерирует сид для эффекта Акселератора (функции getAcceleratorPower())
 */
function rollNextAcceleratorSeed() {
    if (!player.reflash.seed) player.reflash.seed = Math.floor(Math.random() * 4294967296);
    player.reflash.seed = (player.reflash.seed * 1664525 + 1013904223) % 4294967296;
}

function updateAcceleratorButton() {
    let current = totalUtilsAmount();
    let required = ACCELERATOR[5].cost();

    let height = (current / required) * 100;
    let ratio = height;
    
    // Жестко ограничиваем от 0 до 100%
    height = Math.min(Math.max(height, 0), 100);
    ratio = Math.min(Math.max(ratio, 0), 100);
    
    acceleratorMachineProgressBar.style.height = height + "%";
}