//ACCELERATOR
/**
 * @typedef {AcceleratorManager & { [key: number]: AcceleratorBuyableUpgrade }} TAcceleratorManager
 */

/** @type {TAcceleratorManager} */
const ACCELERATOR = new AcceleratorManager('reflash', [
    {
        id: 1, power: 3, basePrice: 4, elementId: 'acceleratorU1',
        effect: function(x = player.reflash.acceleratorUpgrades[1], y = ACCELERATOR[3].effect()) { return x*0.2*y; }
    },
    {
        id: 2, power: 3, basePrice: 4, elementId: 'acceleratorU2',
        effect: function(x = player.reflash.acceleratorUpgrades[2], y = ACCELERATOR[3].effect()) { return x*0.25*y; }
    },
    {
        id: 3, power: 3, basePrice: 4, elementId: 'acceleratorU3',
        effect: function(x = player.reflash.acceleratorUpgrades[3]) { return 1+x*0.25; }
    },
    {
        id: 4, power: 3, basePrice: 4, elementId: 'acceleratorU4',
        effect: function(x = player.reflash.acceleratorUpgrades[4]) { return 1+x*0.125; }
    },
    {
        id: 5, power: 1.5, basePrice: 50, elementId: 'acceleratorU5',
        effect: function(x = player.reflash.acceleratorUpgrades[5]) {
            if (x === 0) return 1;
            // 1. Получаем случайный множитель текущего забега (от 0.1 до 0.25)
            let basePower = getAcceleratorPower(); 
            // 2. Получаем бонус 4-го улучшения (+10% за каждый уровень)
            let bonusU4 = ACCELERATOR[4].effect(); 
            // 3. Считаем: 1 + (Кол-во аксов * Силу) * Бонус 4-го улучшения
            return 1 + (x * basePower * bonusU4); 
        },
        min_effect: function(x=ACCELERATOR[1].effect(), y=ACCELERATOR[4].effect(), z=player.reflash.acceleratorUpgrades[5]) {
            x *= z
            return (1+1*(z+x))*y
        },
        max_effect: function(x=ACCELERATOR[2].effect(), y=ACCELERATOR[4].effect(), z=player.reflash.acceleratorUpgrades[5]) {
            x *= z
            return (1+3*(z+x))*y
        }
    },
], 'acceleratorUpgrades');

/**
 * Генерирует случайное значение эффекта Акселератора
 */
function getAcceleratorPower() {
    if (!player.reflash.seed) {
        player.reflash.seed = Math.floor(Math.random() * 4294967296);
    }
    let randomFloat = player.reflash.seed / 4294967296;
    
    return (1 + ACCELERATOR[1].effect()) + randomFloat * (2 + ACCELERATOR[2].effect()); // Returns a value between 1 and 3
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