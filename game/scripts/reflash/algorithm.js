//ALGORITHM_TREE.tree
const ALGORITHM_TREE = {
    tree: [ // lmao looks weird and fine at same time
        //bit tree                  nodes to draw line btwn required nodes              cpu req level   required to not have    required to have at least one           cost of node
        { id: 11, row: 1, col: 1,   draw: [],               req: [],                                                                                                    cost: 1,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 100 : 1} }, 
        { id: 21, row: 2, col: 1,   draw: [11],             req: [11],                                                                                                  cost: 1,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 5 : 0}  },
        { id: 22, row: 2, col: 2,   draw: [11],             req: [11],                                                                                                  cost: 1,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 10 : 1}  },
        { id: 23, row: 2, col: 3,   draw: [11],             req: [11],                                                                                                  cost: 1,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? true : false}  },
        { id: 24, row: 2, col: 4,   draw: [23],             req: [23],                                                                                                  cost: 4,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? true : false } },
        { id: 31, row: 3, col: 1,   draw: [21],             req: [21],                                                                                                  cost: 1,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? { shard: 1e9, rune: 3} : { shard: 0, rune: 0} } },
        { id: 32, row: 3, col: 2,   draw: [22],             req: [22],                                                                                                  cost: 2,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 10 : 1}  },
        { id: 33, row: 3, col: 3,   draw: [23],             req: [23],                                                                                                  cost: 2,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 10 : 1}  },
        { id: 34, row: 3, col: 4,   draw: [23],             req: [23],                                                                                                  cost: 1,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 0.1 : 0}  },
        { id: 41, row: 4, col: 1,   draw: [31],             req: [31],                                                                                                  cost: 3,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 3 : 0 }  },
        { id: 42, row: 4, col: 2,   draw: [32],             req: [32],                                                                                                  cost: 2,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 100 : 1}  },
        { id: 43, row: 4, col: 3,   draw: [33],             req: [33],                                                                                                  cost: 6,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 0.98 : 1}  },
        { id: 44, row: 4, col: 4,   draw: [34],             req: [34],                                                                                                  cost: 4,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 2 : 1}  },
        { id: 51, row: 5, col: 2,   draw: [41, 42, 43],                                                                         at_least_one_req: [41, 42, 43],         cost: 6     },
        // byte tree                nodes to draw line btwn required nodes              cpu req level   required to not have    required to have at least one           cost of node
        { id: 61, row: 6, col: 2,   draw: [51],             req: [51],                  cpu_req: 1,                             at_least_one_req: [41, 42, 43],         cost: 8,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 1.25 : 1}},
        { id: 62, row: 6, col: 3,   draw: [61],             req: [61],                  cpu_req: 2,                                                                     cost: 16,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 0.75 : 1} },
        { id: 63, row: 6, col: 4,   draw: [62],             req: [62],                  cpu_req: 3,                                                                     cost: 64,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 1.25 : 1}},
        { id: 71, row: 7, col: 1,   draw: [61],             req: [61],                  cpu_req: 1,     not_req: [72, 73],                                              cost: 8,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 1e15 : 1}},
        { id: 81, row: 8, col: 1,   draw: [71],             req: [71],                  cpu_req: 1,                                                                     cost: 8,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 1e9 : 1}},
        { id: 91, row: 9, col: 1,   draw: [81],             req: [81],                  cpu_req: 1,                                                                     cost: 8,    effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 1e12 : 1}},
        { id: 72, row: 7, col: 2,   draw: [61],             req: [61],                  cpu_req: 2,     not_req: [71, 73],                                              cost: 16    },
        { id: 82, row: 8, col: 2,   draw: [72],             req: [72],                  cpu_req: 2,                                                                     cost: 16,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 1.5 : 1}},
        { id: 92, row: 9, col: 2,   draw: [82],             req: [82],                  cpu_req: 2,                                                                     cost: 16,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 1.5 : 1}},
        { id: 73, row: 7, col: 3,   draw: [61],             req: [61],                  cpu_req: 3,     not_req: [71, 72],                                              cost: 24,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 0.85 : 1}},
        { id: 83, row: 8, col: 3,   draw: [73],             req: [73],                  cpu_req: 3,                                                                     cost: 24,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 1.0075 : 1} },
        { id: 93, row: 9, col: 3,   draw: [83],             req: [83],                  cpu_req: 3,                                                                     cost: 24,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 0.9 : 1} },
        { id: 101, row: 10, col: 2, draw: [91, 92, 93],                                 cpu_req: 3,                             at_least_one_req: [91, 92, 93],         cost: 24,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 3 : 1}},
        // byte tree                nodes to draw line btwn required nodes              cpu req level   required to not have    required to have at least one           cost of node
        { id: 111, row: 11, col: 1, draw: [101],            req: [101],                 cpu_req: 4,                                                                     cost: 192,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 1.05 : 1} },
        { id: 112, row: 11, col: 3, draw: [101],            req: [101],                 cpu_req: 4,                                                                     cost: 192,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 1.25 : 1} },
        { id: 121, row: 12, col: 1, draw: [111],                                        cpu_req: 4,                             at_least_one_req: [111],                cost: 384,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 1 : 0} },
        { id: 122, row: 12, col: 2, draw: [111, 112],                                   cpu_req: 4,                             at_least_one_req: [111, 112],           cost: 384,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? player.prestige.resets+1 : 1} },
        { id: 123, row: 12, col: 3, draw: [112],                                        cpu_req: 4,                             at_least_one_req: [112],                cost: 384,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 1.25 : 1} },
        { id: 131, row: 13, col: 1, draw: [121, 122],                                   cpu_req: 5,                             at_least_one_req: [121, 122],           cost: 768,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 2.5 : 1} },
        { id: 132, row: 13, col: 3, draw: [122, 123],                                   cpu_req: 5,                             at_least_one_req: [122, 123],           cost: 768,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? true : false} },
        { id: 141, row: 14, col: 1, draw: [131],            req: [131],                 cpu_req: 5,                                                                     cost: 1024,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 2 : 1} },
        { id: 142, row: 14, col: 3, draw: [132],            req: [132],                 cpu_req: 5,                                                                     cost: 1024,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? 0.9 : 1} },
        { id: 151, row: 15, col: 2, draw: [141, 142],                                   cpu_req: 6,                             at_least_one_req: [141, 142],           cost: 4096,   effect() { return ALGORITHM_TREE.checkAmount(this.id) ? true : false} },

        //пример
        // { 
        //     id: 62, 
        //     row: 6, 
        //     col: 3, 
        //     cpu_req: 2,                 
        //     not_req: [24, 34],          
        //     at_least_one_req: [61, 51], 
        //     cost: 16 
        // }
    ],
    buy(id) {
        if (!player.reflash.algo) player.reflash.algo = [];
        if (ALGORITHM_TREE.checkAmount(id)) return;
        
        let node = this.tree.find(n => n.id === id);
        if (!node) return;
        
        let maxNodes = COMPUTER && COMPUTER[5] ? COMPUTER[5].effect() : Infinity;
        if (player.reflash.algo.length >= maxNodes) return;

        if (!this.checkRequirements(node)) return;
        
        if (player.reflash.currency >= node.cost) {
            player.reflash.currency -= node.cost;
            node.id != 51 ? player.reflash.spent_currency_on_algo += node.cost : null;
            player.reflash.algo.push(id);
            this.updateStates();
            this.update_if_bought(id)
        }
    },

    checkRequirements(node) {
        if (node.cpu_req !== undefined) {
            let currentCpu = player.reflash.computer && player.reflash.computer[3] ? player.reflash.computer[3] : 0;
            if (currentCpu < node.cpu_req) return false;
        }

        if (node.not_req !== undefined) {
            let notArray = Array.isArray(node.not_req) ? node.not_req : [node.not_req];
            let hasForbidden = notArray.some(r => ALGORITHM_TREE.checkAmount(r));
            if (hasForbidden) return false;
        }

        if (node.at_least_one_req !== undefined && Array.isArray(node.at_least_one_req)) {
            let hasOne = node.at_least_one_req.some(r => ALGORITHM_TREE.checkAmount(r));
            if (!hasOne) return false;
        }

        if (node.req !== undefined) {
            let reqMet = node.req.length === 0 || node.req.every(r => ALGORITHM_TREE.checkAmount(r));
            if (!reqMet) return false;
        }

        return true;
    },

    updateStates() {
        if (!player.reflash.algo) return;
        
        let maxNodes = COMPUTER && COMPUTER[5] ? COMPUTER[5].effect() : Infinity;
        let reachedNodeLimit = player.reflash.algo.length >= maxNodes;
        let currentCpu = player.reflash.computer && player.reflash.computer[3] ? player.reflash.computer[3] : 0;

        this.tree.forEach(node => {
            let btn = document.getElementById('algoNode_' + node.id);
            let div = document.getElementById('algoNodeGhost_' + node.id);
            if (!btn) return;
            
            let isBought = ALGORITHM_TREE.checkAmount(node.id);
            let reqMet = this.checkRequirements(node);
            let canAfford = player.reflash.currency >= node.cost;
            let cpuLocked = node.cpu_req !== undefined && currentCpu < node.cpu_req;

            if (isBought) {
                btn.classList.add('bought');
                btn.classList.remove('locked');
                btn.disabled = false;
            } else if (!reqMet || reachedNodeLimit) {
                btn.classList.add('locked');
                btn.classList.remove('bought');
                btn.disabled = true;
            } else {
                btn.classList.remove('locked');
                btn.classList.remove('bought');
                btn.disabled = !canAfford;
            }

            if (div) {
                if (cpuLocked && !isBought) {
                    div.classList.add('locked');
                } else {
                    div.classList.remove('locked');
                }
            }

            let parentIds = node.draw && Array.isArray(node.draw) ? node.draw : [];

            parentIds.forEach(parentId => {
                let line = document.getElementById(`algoLine_${parentId}_${node.id}`);
                if (!line) return;

                let parentBought = ALGORITHM_TREE.checkAmount(parentId);
                let isAtLeastOne = node.at_least_one_req && node.at_least_one_req.includes(parentId);

                if (isAtLeastOne) {
                    if (isBought && parentBought) {
                        line.setAttribute('stroke', 'color-mix(in srgb, var(--reflash) 80%, black 60%)');
                    } else {
                        line.setAttribute('stroke', '#333333');
                    }
                } else {
                    let childCanBeUnlocked = this.checkRequirements(node);

                    if (isBought && parentBought) {
                        line.setAttribute('stroke', 'color-mix(in srgb, var(--reflash) 80%, black 60%)');
                    } else if (parentBought && childCanBeUnlocked) {
                        line.setAttribute('stroke', '#adabab');
                    } else {
                        line.setAttribute('stroke', '#333333');
                    }
                }
            });
        });

        const targetIds = [11, 23, 22, 21, 31, 32, 33, 41, 24, 43, 42, 34, 44];
        let hasAll = targetIds.every(id => ALGORITHM_TREE.checkAmount(id));
        if (hasAll && !ACHS.has(65)) ACHS.unl(65);
    },
    respec() {
        if (!player.reflash.algo || !player.reflash.respecTree) return;
        let refund = player.reflash.spent_currency_on_algo;
        player.reflash.currency += refund;
        player.reflash.spent_currency_on_algo = 0;
        if (ALGORITHM_TREE.checkAmount(51)) player.reflash.algo = [51];
        else player.reflash.algo = [];
        this.updateStates();
    },
    update_if_bought(id) {
        switch (id) {
            case 21:
                player.supercrystal.currency += this.effect(21);
                player.supercrystal.total_currency += this.effect(21);
                break;
            case 23:
                player.prestige.singleUpgrades = [11,12,13,14,21,22,23,24,31,32,33,34,41,42,43,44];
                player.shard.singleUpgrades = [11,12,13,21,22,23];
                player.shard.unlockables = [1,2,3,4];
                break;
            case 24:
                player.challenge.completed = [1,2,3,4,5,6,7,8,9,10,11,12];
                for (let i = 1; i <= 12; i++) {
                    updateTimeObject(player.challenge.time[i], 0.05);
                } 
                break;
            case 31:
                // Используем правильный ID ноды (31 вместо 5)
                const eff31 = this.effect(31);
                player.shard.currency += eff31.shard;
                player.rune.currency += eff31.rune;
                player.rune.total_currency += eff31.rune;
                break;
            case 33:
                player.fortune.upgrades.singles.push(31);
                break;
            case 41:
                player.fortune.tokens += 3;
                player.fortune.total_tokens += 3;
                break;
            default:
                break; 
        }
    },
    checkAmount(id) {
        return player.reflash.algo.includes(id)
    },
    effect(id) {
        const node = this.tree.find(n => n.id === id);
        if (!node || typeof node.effect !== 'function') return 1;
        return node.effect();
    },
}
/**
 * Даёт пресетам имена (запускается со страницей).
 */
function renamePresets() {
    for (let i = 1; i <= 6; i++) {
        document.getElementsByClassName('presetButton')[i-1].textContent = player.reflash.presets[i].name;
    }
}

/**
 * Переименовывает пресет
 * @param {Number} number - Порядковый номер пресета.
 */
function presetRename(number) {
    let promptMsg = player.settings.currentLanguage === 'ru'
        ? "Введите новое название набора (максимум 8 символов):"
        : player.settings.currentLanguage === 'zh'
            ? "输入新预设名称（最多 8 个字符）："
            : "Enter a new name for the preset (max 8 characters):";

    let newName = prompt(promptMsg, player.reflash.presets[number].name);
    if (newName === null) return;
    if (newName.length > 8) {
        alert(player.settings.currentLanguage === 'ru' ? "Слишком длинное название!" : player.settings.currentLanguage === 'zh' ? "名称过长！" : "Name is too long!");
        return; 
    }
    player.reflash.presets[number].name = newName || player.reflash.presets[number].name;   
    renamePresets();
    document.getElementById('presetName').innerText = player.reflash.presets[number].name;
}

/**
 * Копирует набор узлов ДРЕВА в буфер обмена. Формат "11, 21, 22, XX, ...".
 * @param {Number} number - Порядковый номер пресета.
 */
function copyPreset(number) {
    let preset = player.reflash.presets[number].ids.join(', ');
    notify(text.notification.reflash.copy, 'limegreen');
    navigator.clipboard.writeText(preset);
}

/**
 * Вставляет набор узлов ДРЕВА из буфер обмена. Формат "11, 21, 22, XX, ...".
 * @param {Number} number - Порядковый номер пресета.
 */
async function pastePreset(number) {
    let alertMsg = player.settings.currentLanguage === 'ru'
        ? "Неверный формат (нужно: 11, 21, 31...)"
        : player.settings.currentLanguage === 'zh'
            ? "格式错误（应为：11, 21, 31...）"
            : "Wrong format (should be: 11, 21, 31...)";
    const paste = await navigator.clipboard.readText();
    const regex = /^(\d+)(,\s*\d+)*$/;

    if (regex.test(paste.trim())) {
        document.getElementById('nodeOrderInput').value = paste.trim();
        notify(text.notification.reflash.paste, 'limegreen');
    } else {
        alert(alertMsg);
    }
} 

/**
 * Сбрасывает набор узлов ДРЕВА в том числе и его имя.
 * @param {Number} number - Порядковый номер пресета.
 */
function resetPreset(number) {
    player.reflash.presets[number].name = number
    player.reflash.presets[number].ids = []
    document.getElementById('presetName').innerText = player.reflash.presets[number].name;
    document.getElementById('nodeOrderInput').value = player.reflash.presets[number].ids;
    document.getElementsByClassName('presetButton')[number-1].textContent = player.reflash.presets[number].name;
    notify(text.notification.reflash.reset, 'red');
}

/**
 * Сохраняет введённый набор узлов ДРЕВА в память.
 * @param {Number} number - Порядковый номер пресета.
 */
function savePreset(number) {
    let alertMsg = player.settings.currentLanguage === 'ru'
        ? "Неверный формат (нужно: 11, 21, 31...)"
        : player.settings.currentLanguage === 'zh'
            ? "格式错误（应为：11, 21, 31...）"
            : "Wrong format (should be: 11, 21, 31...)";
    const paste = document.getElementById('nodeOrderInput').value;
    const regex = /^(\d+)(,\s*\d+)*$/;
    if (regex.test(paste.trim())) {
        raw = paste.trim();
        notify(text.notification.reflash.paste, 'limegreen');
    } else {
        alert(alertMsg);
        return;
    }

    player.reflash.presets[number].ids = JSON.parse('[' + raw + ']')
    notify(text.notification.reflash.save, 'limegreen');
}


function importPreset(number) {
    let algo = player.reflash.algo //то что сейчас в древе куплено
    let ids = player.reflash.presets[number].ids //то что будет куплено из буфера обмена

    notify(text.notification.reflash.import, 'limegreen');

    const uniqueIds = ids.filter(id => !algo.includes(id))

    uniqueIds.forEach(id => ALGORITHM_TREE.buy(id))
}

/**
 * Копирует набор узлов текущего ДРЕВА в буфер обмена. Формат "11, 21, 22, XX, ...".
 */
function exportTree() {
    let preset = player.reflash.algo.join(', ')
    notify(text.notification.reflash.copy, 'limegreen');
    navigator.clipboard.writeText(preset);
}

/**
 * Вставляет в текущее ДРЕВО набор узлов из буфер обмена. Формат "11, 21, 22, XX, ...".
 */
async function importTree() {
    let algo = player.reflash.algo //то что сейчас в древе куплено
    let ids = [] //то что будет куплено из буфера обмена
    let raw = ''

    let alertMsg = player.settings.currentLanguage === 'ru'
        ? "Неверный формат (нужно: 11, 21, 31...)"
        : player.settings.currentLanguage === 'zh'
            ? "格式错误（应为：11, 21, 31...）"
            : "Wrong format (should be: 11, 21, 31...)";
    const paste = await navigator.clipboard.readText();
    const regex = /^(\d+)(,\s*\d+)*$/;
    if (regex.test(paste.trim())) {
        raw = paste.trim();
        notify(text.notification.reflash.import, 'limegreen');
    } else {
        alert(alertMsg);
        return 0;
    }
    ids = raw.split(',').map(id => Number(id.trim()))
    const uniqueIds = ids.filter(id => !algo.includes(id))

    uniqueIds.forEach(id => ALGORITHM_TREE.buy(id))
}

/**
 * Активирует сброс ДРЕВА после Перепрошивания.
 */
function respecTree() {
    if (!player.reflash.respecTree) {
        document.getElementById('respecTree').classList.add('active')
        player.reflash.respecTree = true
    }
    else {
        document.getElementById('respecTree').classList.remove('active')
        player.reflash.respecTree = false
    }
}

const treeObserver = new ResizeObserver(() => {
    drawTreeLines();
});

