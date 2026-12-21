//UPGS.reflash.comouter
const COMPUTER = new ComputerManager('reflash', [
    {
        id: 1, power: 3, basePrice: 3, elementId: 'computerComponent1', maxAmount: 8,
        effect: function(x = player.reflash.computer[1]) { return 1 + x; },
        consumation: function(x = player.reflash.computer[1]) { return x * 6; },
        next_effect: function() { return this.effect(x = player.reflash.computer[1] + 1) },
        next_consumation: function() { return this.consumation(x = player.reflash.computer[1] + 1) },
    },
    {
        id: 2, power: 3.15, basePrice: 3, elementId: 'computerComponent2', maxAmount: 6,
        effect: function(x = player.reflash.computer[2]) { return 25 * (x + 1); },
        next_effect: function() { return this.effect(x = player.reflash.computer[2] + 1) },
    },
    {
        id: 3, power: 3.05, basePrice: 4, elementId: 'computerComponent3', maxAmount: 6,
        // effect: function(x = player.reflash.computer[3]) { return Math.pow(2, x); },
        consumation: function(x = player.reflash.computer[3]) { return x * 5; },
        next_consumation: function() { return this.consumation(x = player.reflash.computer[3] + 1) },
    },
    {
        id: 4, power: 4, basePrice: 3, elementId: 'computerComponent4', maxAmount: 5,
        effect: function(x = player.reflash.computer[4]) { return 32 * Math.pow(2, x); },
        consumation: function(x = player.reflash.computer[4]) { return x * 2; },
        next_effect: function() { return this.effect(x = player.reflash.computer[4] + 1) },
        next_consumation: function() { return this.consumation(x = player.reflash.computer[4] + 1) },
    },
    {
        id: 5, power: 4, basePrice: 3, elementId: 'computerComponent5', maxAmount: 4,
        effect: function(x = player.reflash.computer[5]) { return 12 + x * 3 },
        consumation: function(x = player.reflash.computer[5]) { return x * 3; },
        next_effect: function() { return this.effect(x = player.reflash.computer[5] + 1) },
        next_consumation: function() { return this.consumation(x = player.reflash.computer[5] + 1) },
    },
], 'computer')
