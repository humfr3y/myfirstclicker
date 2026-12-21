const REMEMBRANCE = {
    start: new Date("2026-12-24T00:00:00Z").getTime(),
    end: new Date("2027-01-17T23:59:00Z").getTime(),

    rewardData: {
        20:  { type: 'cosmetic', category: 'coins',        value: 'option3'  }, // Coin icon
        28:  { type: 'cosmetic', category: 'progressBars', value: 'option10' }, // Progress bar
        75:  { type: 'cosmetic', category: 'progressBars', value: 'option11' }, // Shard progress bar
        81:  { type: 'cosmetic', category: 'progressBars', value: 'option12' }, // Triple gradient progress bar
        103: { type: 'cosmetic', category: 'progressBars', value: 'option13' }, // Mystical progress bar
        126: { type: 'cosmetic', category: 'progressBars', value: 'option14' }, // Supercoin progress bar
        129: { type: 'cosmetic', category: 'progressBars', value: 'option15' }, // Cabel progress bar

        37:  { type: 'treasure', id: 1  }, // Remembrance
        45:  { type: 'treasure', id: 2  }, // Digital God
        50:  { type: 'treasure', id: 3  }, // Revolution
        66:  { type: 'treasure', id: 4  }, // Speedometer of Past
        70:  { type: 'treasure', id: 5  }, // Soul of Snow Fox
        80:  { type: 'treasure', id: 6  }, // Orbs of Power
        97:  { type: 'treasure', id: 7  }, // Shard Trophy
        109: { type: 'treasure', id: 8  }, // The Infinity
        119: { type: 'treasure', id: 9  }, // The Core
        130: { type: 'treasure', id: 10 }  // Amulet of Travel
    },

    check_event() {
        const now = Date.now();
        if (limits(now, this.start, this.end)) {
            player.event.remembrance.activated = true
            this.enable()
        }
        else {
            player.event.remembrance.activated = false
            this.disable()
        }
    },
    enable() {
        if (!player.event.remembrance.activated) return 0
        document.getElementById('remembranceEvent').style.display = 'flex'
        getID('noEvent').style.display = 'none'
        this.updateQuestButtons()
        this.applyVisuals()
    },
    disable() {
        document.getElementById('remembranceEvent').style.display = 'none'
        getID('noEvent').style.display = 'block'
    },
    time_left() {
        const now = Date.now();
        return convert_time_temp((this.end-now)/1000)
    },
    time_left_to_start() {
        const now = Date.now()
        return convert_time_temp((this.start-now)/1000)
    },
    quests: {
        1: { stage_req: 0, cost: 1000, title: 'Upgrade coin amount text', reward: '1 digital coin', level: 'coinAmount' },
        2: { stage_req: 0, cost: 2500, title: 'Upgrade warning text', reward: '1 digital coins', level: 'warningText' },
        3: { stage_req: 0, cost: 5000, title: 'Upgrade upgrades buttons', reward: '1 digital coin', level: 'upgradeButtons' },
        4: { stage_req: 0, cost: 10000, title: 'Upgrade coin clicker button', reward: '2 digital coins', level: 'clickerButton' },
        5: { stage_req: 0, cost: 15000, title: 'Upgrade version to 0.1', reward: '20 digital coins', isVersion: true },
        6: { stage_req: 1, cost: 40000, title: 'Add strange language select', reward: '2 digital coins', level: 'language' },
        7: { stage_req: 1, cost: 50000, title: 'Add colorful save game button', reward: '2 digital coins', level: 'saveBtn' },
        8: { stage_req: 1, cost: 60000, title: 'Add colorful load game button', reward: '2 digital coins', level: 'loadBtn' },
        9: { stage_req: 1, cost: 70000, title: 'Add colorful changelog button', reward: '2 digital coins', level: 'changelogBtn' },
        10: { stage_req: 1, cost: 85000, title: 'Upgrade upgrades buttons', reward: '2 digital coins', level: 'upgradeButtons' },
        11: { stage_req: 1, cost: 120000, title: 'Upgrade version to 0.2', reward: '50 digital coins', isVersion: true },
        12: { stage_req: 2, cost: 125000, title: 'Add new upgrade', reward: '2 digital coins', level: 'newUpgrade3' },
        13: { stage_req: 2, cost: 250000, title: 'Upgrade font', reward: '2 digital coins', level: 'font' },
        14: { stage_req: 2, cost: 300000, title: 'Add total coin amount text', reward: '2 digital coins', level: 'coinAmount' },
        15: { stage_req: 2, cost: 350000, title: 'Upgrade upgrades buttons', reward: '3 digital coins', level: 'upgradeButtons' },
        16: { stage_req: 2, cost: 400000, title: 'Make all settings buttons same color', reward: '3 digital coins', level: 'settingsButtons' },
        17: { stage_req: 2, cost: 500000, title: 'Add background', reward: '3 digital coins', level: 'background' },
        18: { stage_req: 2, cost: 420000, title: 'Add autosave button', reward: '3 digital coins', level: 'autosaveBtn' },
        19: { stage_req: 2, cost: 500000, title: 'Upgrade coin clicker button', reward: '3 digital coins', level: 'clickerButton' },
        20: { stage_req: 2, cost: 1_000_000, title: 'Upgrade version to 0.3', reward: 'Coin icon (cosmetics)', isVersion: true },
        21: { stage_req: 3, cost: 500000, title: 'Add new 3 single upgrades', reward: '3 digital coins', level: 'singleUpgrades3' },
        22: { stage_req: 3, cost: 50_000_000, title: 'Add disabled upgrade hover', reward: '3 digital coins', level: 'disabledHover' },
        23: { stage_req: 3, cost: 100_000_000, title: 'Upgrade coin amount text', reward: '3 digital coins', level: 'coinAmount' },
        24: { stage_req: 3, cost: 150_000_000, title: 'Upgrade coin clicker button', reward: '3 digital coins', level: 'clickerButton' },
        25: { stage_req: 3, cost: 200_000_000, title: 'Upgrade language', reward: '3 digital coins', level: 'language' },
        26: { stage_req: 3, cost: 220_000_000, title: 'Upgrade settings buttons', reward: '3 digital coins', level: 'settingsButtons' },
        27: { stage_req: 3, cost: 250_000_000, title: 'Add new hard reset button', reward: '3 digital coins', level: 'hardResetBtn' },
        28: { stage_req: 3, cost: 1_000_000_000, title: 'Upgrade version to 0.4', reward: 'Progress bar (cosmetics)', isVersion: true },
        29: { stage_req: 4, cost: 500_000_000, title: 'Upgrade all upgrades formulas and reset game', reward: '4 digital coins' },
        30: { stage_req: 4, cost: 2000, title: 'Remove background (make it black)', reward: '4 digital coins', level: 'background' },
        31: { stage_req: 4, cost: 4000, title: 'Upgrade coin clicker button', reward: '4 digital coins', level: 'clickerButton' },
        32: { stage_req: 4, cost: 6600, title: 'Upgrade coin amount text', reward: '4 digital coins', level: 'coinAmount' },
        33: { stage_req: 4, cost: 10000, title: 'Upgrade upgrade buttons', reward: '4 digital coins', level: 'upgradeButtons' },
        34: { stage_req: 4, cost: 20000, title: 'Make tab buttons', reward: '5 digital coins', level: 'tabButtons' },
        35: { stage_req: 4, cost: 25000, title: 'Upgrade font', reward: '4 digital coins', level: 'font' },
        36: { stage_req: 4, cost: 40000, title: 'Make stats tab', reward: '4 digital coins', level: 'statsTab' },
        37: { stage_req: 4, cost: 100000, title: 'Upgrade version to 0.5', reward: 'Remembrance (Treasure)', isVersion: true },
        38: { stage_req: 5, cost: 320_000_000, title: 'Upgrade tab buttons', reward: '4 digital coins', level: 'tabButtons' },
        39: { stage_req: 5, cost: 340_000_000, title: 'Upgrade settings buttons', reward: '4 digital coins', level: 'settingsButtons' },
        40: { stage_req: 5, cost: 360_000_000, title: 'Upgrade upgrades buttons', reward: '4 digital coins', level: 'upgradeButtons' },
        41: { stage_req: 5, cost: 380_000_000, title: 'Upgrade clicker screen', reward: '4 digital coins', level: 'clickerButton' },
        42: { stage_req: 5, cost: 500_000_000, title: 'Add Prestige', reward: '10 digital coins', level: 'prestige' },
        43: { stage_req: 5, cost: 1e85, title: 'Add Automation tab', reward: '5 digital coins' },
        44: { stage_req: 5, cost: 1e90, title: 'Add Fortune tab button', reward: '5 digital coins' },
        45: { stage_req: 5, cost: 1e100, title: 'Upgrade version to 0.6', reward: 'Digital God (Treasure)', isVersion: true },
        46: { stage_req: 6, cost: 1e110, title: 'Add prestige reset button', reward: '5 digital coins', level: 'prestige' },
        47: { stage_req: 6, cost: 1e120, title: 'Upgrade settings buttons', reward: '5 digital coins', level: 'settingsButtons' },
        48: { stage_req: 6, cost: 1e125, title: 'Add Buy Max button', reward: '5 digital coins' },
        49: { stage_req: 6, cost: 1e130, title: 'Upgrade statistics tab', reward: '5 digital coins', level: 'statsTab' },
        50: { stage_req: 6, cost: 1e150, title: 'Upgrade version to 0.7 and lose all coins', reward: 'Revolution (Treasure)', isVersion: true },
        51: { stage_req: 7, cost: 20, title: 'Revolute buyable upgrades', reward: '5 digital coins' },
        52: { stage_req: 7, cost: 50000, title: 'Revolute single upgrades', reward: '5 digital coins' },
        53: { stage_req: 7, cost: 1e6, title: 'Add U-tils', reward: '5 digital coins' },
        54: { stage_req: 7, cost: 1e8, title: 'Revolute settings', reward: '5 digital coins', level: 'settingsButtons' },
        55: { stage_req: 7, cost: 1e10, title: 'Add achievements', reward: '5 digital coins', level: 'achievements' },
        56: { stage_req: 7, cost: 1e12, title: 'Revolute statistics', reward: '5 digital coins', level: 'statsTab' },
        57: { stage_req: 7, cost: 1e13, title: 'Upgrade version to 0.8', reward: '250 digital coins', isVersion: true },
        58: { stage_req: 8, cost: 5e12, title: 'Add loading screen', reward: '5 digital coins', level: 'loadingScreen' },
        59: { stage_req: 8, cost: 7e12, title: 'Add supershop', reward: '5 digital coins', level: 'supershop' },
        60: { stage_req: 8, cost: 1e13, title: 'Add codes with rewards', reward: '5 digital coins' },
        61: { stage_req: 8, cost: 2e13, title: 'Add multipliers breakdown', reward: '5 digital coins' },
        62: { stage_req: 8, cost: 4e13, title: 'Add game lore', reward: '5 digital coins' },
        63: { stage_req: 8, cost: 6e13, title: 'Add multipliers breakdown', reward: '5 digital coins' },
        64: { stage_req: 8, cost: 8e13, title: 'Add how to play', reward: '5 digital coins' },
        65: { stage_req: 8, cost: 1e14, title: 'Add overdrive', reward: '5 digital coins', level: 'overdrive' },
        66: { stage_req: 8, cost: 1e15, title: 'Upgrade version to 0.9', reward: 'Speedometer of Past (Treasure)', isVersion: true },
        67: { stage_req: 9, cost: 1e15, title: 'Upgrade loading screen', reward: '5 digital coins', level: 'loadingScreen' },
        68: { stage_req: 9, cost: 1e15, title: 'Revolute prestige', reward: '10 digital coins', level: 'prestige' },
        69: { stage_req: 9, cost: 5e17, title: 'Add events', reward: '5 digital coins' },
        70: { stage_req: 9, cost: 2e18, title: 'Successfully launch Spiritual Event', reward: 'Soul of Snow Fox (Treasure)' },
        71: { stage_req: 9, cost: 1e19, title: 'Upgrade upgrades buttons', reward: '5 digital coins', level: 'upgradeButtons' },
        72: { stage_req: 9, cost: 5e19, title: 'Add new row of achievements', reward: '5 digital coins', level: 'achievements' },
        73: { stage_req: 9, cost: 2e20, title: 'Add prestige milestones', reward: '5 digital coins' },
        74: { stage_req: 9, cost: 2e21, title: 'Add shards', reward: '5 digital coins' },
        75: { stage_req: 9, cost: 1e25, title: 'Upgrade version to 0.10', reward: 'Shard progress bar (Cosmetics)', isVersion: true },
        76: { stage_req: 10, cost: 1e24, title: 'Upgrade loading screen', reward: '5 digital coins', level: 'loadingScreen' },
        77: { stage_req: 10, cost: 1e25, title: 'Add challenges', reward: '10 digital coins' },
        78: { stage_req: 10, cost: 5e27, title: 'Upgrade supershop', reward: '5 digital coins', level: 'supershop' },
        79: { stage_req: 10, cost: 1e30, title: 'Add items', reward: '5 digital coins' },
        80: { stage_req: 10, cost: 1e33, title: 'Successfully launch Triple Power event', reward: 'Orbs of Power (Treasure)' },
        81: { stage_req: 10, cost: 1e35, title: 'Upgrade version to 0.11', reward: 'Triple gradient progress bar (Cosmetics)', isVersion: true },
        82: { stage_req: 11, cost: 5e34, title: 'Upgrade loading screen', reward: '5 digital coins', level: 'loadingScreen' },
        83: { stage_req: 11, cost: 1e36, title: 'BIG REWRITE TIME (rewrite whole code)', reward: '10 digital coins' },
        84: { stage_req: 11, cost: 1e37, title: 'Add critical clicks', reward: '5 digital coins' },
        85: { stage_req: 11, cost: 1e38, title: 'Add supercrystals', reward: '5 digital coins' },
        86: { stage_req: 11, cost: 1e42, title: 'Add click simulation', reward: '5 digital coins' },
        87: { stage_req: 11, cost: 1e45, title: 'Add new row of achievements', reward: '5 digital coins', level: 'achievements' },
        88: { stage_req: 11, cost: 1e47, title: 'Add minerals', reward: '5 digital coins' },
        89: { stage_req: 11, cost: 1e52, title: 'Add super-modernization', reward: '5 digital coins' },
        90: { stage_req: 11, cost: 1e60, title: 'Add overdrive 2', reward: '5 digital coins', level: 'overdrive' },
        91: { stage_req: 11, cost: 1e65, title: 'Upgrade version to 0.12', reward: '350 digital coins', isVersion: true },
        92: { stage_req: 12, cost: 1e64, title: 'Upgrade loading screen', reward: '5 digital coins', level: 'loadingScreen' },
        93: { stage_req: 12, cost: 1e66, title: 'Add superprestige', reward: '5 digital coins' },
        94: { stage_req: 12, cost: 1e80, title: 'Add U-adder and U-reducer', reward: '5 digital coins' },
        95: { stage_req: 12, cost: 1e87, title: 'Add Shard achievements', reward: '5 digital coins', level: 'achievements' },
        96: { stage_req: 12, cost: 1e95, title: 'Add new row of achievements', reward: '5 digital coins', level: 'achievements' },
        97: { stage_req: 12, cost: 1e100, title: 'Upgrade version to 0.13', reward: 'Shard Trophy (Treasure)', isVersion: true },
        98: { stage_req: 13, cost: 1e102, title: 'Upgrade loading screen', reward: '5 digital coins', level: 'loadingScreen' },
        99: { stage_req: 13, cost: 1e105, title: 'Add fortune', reward: '10 digital coins' },
        100: { stage_req: 13, cost: 1e150, title: 'Add balance', reward: '10 digital coins' },
        101: { stage_req: 13, cost: 1e170, title: 'Add new mineral', reward: '5 digital coins' },
        102: { stage_req: 13, cost: 1e180, title: 'Add new achievements', reward: '5 digital coins', level: 'achievements' },
        103: { stage_req: 13, cost: 1e200, title: 'Upgrade version to 0.14', reward: 'Mystical progress bar (Cosmetics)', isVersion: true },
        104: { stage_req: 14, cost: 1e205, title: 'Upgrade loading screen', reward: '5 digital coins', level: 'loadingScreen' },
        105: { stage_req: 14, cost: 1e210, title: 'Add prestige challenges', reward: '5 digital coins' },
        106: { stage_req: 14, cost: 1e250, title: 'Add new achievements', reward: '5 digital coins', level: 'achievements' },
        107: { stage_req: 14, cost: 1e270, title: 'Add passive supercoin gain', reward: '5 digital coins' },
        108: { stage_req: 14, cost: 1e308, title: 'Reach Infinity. What\'s next?', reward: '5 digital coins' },
        109: { stage_req: 14, cost: 1e308, title: 'Upgrade version to 0.15. Gain crystals instead of coins', reward: 'The Infinity (Treasure)', isVersion: true },
        110: { stage_req: 15, cost: 1e100, title: 'Animate loading screen', reward: '10 digital coins', level: 'loadingScreen' },
        111: { stage_req: 15, cost: 1e102, title: 'Add Reflash', reward: '50 digital coins' },
        112: { stage_req: 15, cost: 1e120, title: 'Add accelerator', reward: '5 digital coins' },
        113: { stage_req: 15, cost: 1e125, title: 'Add algorithmic tree', reward: '5 digital coins' },
        114: { stage_req: 15, cost: 1e130, title: 'Add treasures', reward: '5 digital coins' },
        115: { stage_req: 15, cost: 1e133, title: 'Add viruses... Wait what?', reward: '5 digital coins' },
        116: { stage_req: 15, cost: 1e135, title: 'Add dialogue system', reward: '5 digital coins' },
        117: { stage_req: 15, cost: 1e137, title: 'Add cosmetics', reward: '5 digital coins' },
        118: { stage_req: 15, cost: 1e138, title: 'Bring events back', reward: '5 digital coins' },
        119: { stage_req: 15, cost: 1e139, title: 'Successfully launch DIGITALIZATION event', reward: 'The Core (Treasure)' },
        120: { stage_req: 15, cost: 1e140, title: 'Add new items in supershop', reward: '5 digital coins', level: 'supershop' },
        121: { stage_req: 15, cost: 1e141, title: 'Upgrade diary', reward: '5 digital coins' },
        122: { stage_req: 15, cost: 5e141, title: 'Feel that we got less Upgrade and more Add', reward: '5 digital coins' },
        123: { stage_req: 15, cost: 1e143, title: 'Upgrade version to 1.0', reward: '400 digital coins', isVersion: true },
        124: { stage_req: 16, cost: 1e141, title: 'Upgrade loading screen', reward: '5 digital coins', level: 'loadingScreen' },
        125: { stage_req: 16, cost: 1e142, title: 'Add new items in supershop', reward: '5 digital coins', level: 'supershop' },
        126: { stage_req: 16, cost: 1e145, title: 'Add overdrive III', reward: 'Supercoin progress bar', level: 'overdrive' },
        127: { stage_req: 16, cost: 1e146, title: 'Add new nodes', reward: '5 digital coins' },
        128: { stage_req: 16, cost: 1e150, title: 'Add auto-mechanisms', reward: '5 digital coins' },
        129: { stage_req: 16, cost: 5e152, title: 'Upgrade version to 1.1', reward: 'Cabel progress bar (Cosmetics)', isVersion: true },
        130: { stage_req: 17, cost: 1e150, title: 'The End of Past Journey', reward: 'Amulet of Travel (Treasure)' },
    },
    isVersionQuest(id) {
        return this.quests[id].title.toLowerCase().includes('upgrade version to');
    },

    canBuyQuest(id) {
        const q = this.quests[id];
        const r = player.event.remembrance;
        if (!q || r.completedQuests.includes(id)) return false;
        if (r.stage < q.stage_req) return false;
        if (id >= 30 && !r.completedQuests.includes(29)) return false;
        if (r.currency < q.cost) return false;

        if (this.isVersionQuest(id)) {
            for (const [k, v] of Object.entries(this.quests)) {
                const qId = Number(k);
                if (v.stage_req === q.stage_req && qId !== id && !r.completedQuests.includes(qId)) {
                    return false;
                }
            }
        }
        return true;
    },

    buyQuest(slotIndex) {
        const r = player.event.remembrance;
        const id = r.activeQuests[slotIndex];
        if (!this.canBuyQuest(id)) return;

        const q = this.quests[id];
        r.currency -= q.cost;
        r.completedQuests.push(id);
        if (q.level) r.levels[q.level]++;

        const reward = this.rewardData[id];
        if (reward?.type === 'cosmetic') {
            const arr = player.cosmetics[reward.category].styles;
            if (!arr.includes(reward.value)) arr.push(reward.value);
            updateCoinSelector();
            updateProgressBarSelector();
        } else if (reward?.type === 'treasure') {
            const today = what_day_is_it_today();
            const formattedDate = `${String(today.day).padStart(2, '0')}.${String(today.month).padStart(2, '0')}.${today.year}`;
            player.treasure.remembrance[reward.id].amount++;
            player.treasure.remembrance[reward.id].date = formattedDate;
            initEventTreasures()
        } else {
            const coins = Number(q.reward.match(/\d+/)?.[0] || 0);
            player.digital.currency += coins;
            player.digital.total_currency += coins;
        }

        if (this.isVersionQuest(id)) r.stage++;

        if (id === 29) {
            r.currency = 0;
            r.total_currency = 0;
            r.buyables = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
            r.singles = [];

            const coinText = document.getElementsByClassName('rem-coin-text')[0];
            coinText.textContent = r.levels.coinAmount >= 2
                ? '0 coins.'
                : 'Dollars: 0';
            const totalText = document.getElementsByClassName('rem-total-coins')[0];
            totalText.textContent = 'Total you collected: 0 coins';
            this.updateSingleButtons();
        }

        const nextId = Object.keys(this.quests).map(Number).find(
            k => !r.completedQuests.includes(k) && !r.activeQuests.includes(k)
        );
        r.activeQuests[slotIndex] = nextId || null;

        this.updateQuestButtons();
        this.applyVisuals()
    },

    updateQuestButtons() {
        const btns = document.getElementsByClassName('remembranceUpgrade');
        const r = player.event.remembrance;
        const active = r.activeQuests;

        for (let i = 0; i < btns.length; i++) {
            const id = active[i];
            if (!id || !this.quests[id]) {
                btns[i].disabled = true;
                btns[i].innerHTML = 'No more quests';
                continue;
            }
            const q = this.quests[id];
            btns[i].disabled = !this.canBuyQuest(id);

            if (r.stage < q.stage_req) {
                const reqVer = q.stage_req <= 15 ? `0.${q.stage_req}` : `1.${q.stage_req - 16}`;
                btns[i].innerHTML = `#${id}: ${q.title}<br><span style="color: #ff6b6b;">Requires version ${reqVer}</span>`;
            } else if (id >= 30 && !r.completedQuests.includes(29)) {
                btns[i].innerHTML = `#${id}: ${q.title}<br><span style="color: #ff6b6b;">Requires quest #29</span>`;
            } else {
                const currency = player.event.remembrance.levels.coinAmount >= 2 ?
                'coins' : 'dollars'
                btns[i].innerHTML = `#${id}: ${q.title}<br>Cost: ${q.cost} ${currency} <br> Reward: ${q.reward}`;
            }
        }
    },

    upgrades: {
        buyables: {
                1: {
                    cost: () => {
                        const r = player.event.remembrance;
                        const amt = r.buyables[1];
                        if (r.completedQuests.includes(29)) {
                            return amt >= 1 ? Math.round(10 * Math.pow(1.175, amt)) : 10;
                        }
                        if (r.stage >= 2) {
                            return amt >= 1 ? Math.round(10 + ((amt + 1) * 10 * Math.log2(amt + 1) * amt)) : 10;
                        }
                        return (amt + 1) * 10;
                    },
                    effect: () => player.event.remembrance.buyables[1],
                    buy() { REMEMBRANCE.buyBuyable(1); }
                },
                2: {
                    cost: () => {
                        const r = player.event.remembrance;
                        const amt = r.buyables[2];
                        if (r.completedQuests.includes(29)) {
                            return amt >= 1 ? Math.round(100 * Math.pow(1.275, amt)) : 100;
                        }
                        if (r.stage >= 2) {
                            return amt >= 1 ? Math.round(100 + ((amt + 1) * 100 * Math.log2(amt + 1) * amt)) : 100;
                        }
                        return (amt + 1) * 100;
                    },
                    effect: () => {
                        const r = player.event.remembrance;
                        const amt = r.buyables[2];
                        if (r.completedQuests.includes(29)) {
                            const s3 = r.singles.includes(3) ? REMEMBRANCE.upgrades.singles[3].effect() : 1;
                            return amt >= 1 ? 1 + ((amt / 10) * s3) : 1;
                        }
                        if (r.stage >= 2) return 1 + amt / 10;
                        return 1.1 + amt / 10;
                    },
                    buy() { REMEMBRANCE.buyBuyable(2); }
                },
                3: {
                    cost: () => {
                        const r = player.event.remembrance;
                        const amt = r.buyables[3];
                        if (r.completedQuests.includes(29)) {
                            return amt >= 1 ? Math.round(1000 * Math.pow(1.375, amt)) : 1000;
                        }
                        return amt >= 1 ? Math.round(1000 + ((amt + 1) * 1000 * Math.pow(1.08, amt))) : 1000;
                    },
                    effect: () => {
                        const r = player.event.remembrance;
                        const amt = r.buyables[3];
                        if (r.completedQuests.includes(29)) {
                            return amt >= 1 ? Math.pow(1.05, amt) : 1;
                        }
                        return Math.pow(1.05, amt);
                    },
                    buy() { REMEMBRANCE.buyBuyable(3); }
                }
            },
        singles: {
            1: {
                cost: () => 100000,
                effect: () => {
                    const r = player.event.remembrance;
                    if (!r.singles.includes(1)) return 1;
                    if (r.completedQuests.includes(29)) {
                        return Math.max(1, Math.log(Math.max(2, r.total_currency || 0)));
                    }
                    return Math.max(1, Math.log(Math.max(2, r.total_currency || 0)) / 5);
                },
                buy() { REMEMBRANCE.buySingle(1); }
            },
            2: {
                cost: () => 1200000,
                effect: () => {
                    const r = player.event.remembrance;
                    if (!r.singles.includes(2)) return 1;
                    return 2;
                },
                buy() { REMEMBRANCE.buySingle(2); }
            },
            3: {
                cost: () => 5000000,
                effect: () => {
                    const r = player.event.remembrance;
                    if (!r.singles.includes(3)) return 1;
                    if (r.completedQuests.includes(29)) {
                        return Math.max(1, Math.pow(Math.log(Math.max(2, r.buyables[1] || 0)), 2));
                    }
                    return Math.max(1, Math.log10((r.buyables[1] || 0) + 1));
                },
                buy() { REMEMBRANCE.buySingle(3); }
            },
            4: { cost: () => 5000, effect: () => 1, buy() { REMEMBRANCE.buySingle(4); } },
            5: { cost: () => 10000, effect: () => 1, buy() { REMEMBRANCE.buySingle(5); } },
            6: { cost: () => 50000, effect: () => 1, buy() { REMEMBRANCE.buySingle(6); } },
            7: { cost: () => 100000, effect: () => 1, buy() { REMEMBRANCE.buySingle(7); } },
            8: { cost: () => 500000, effect: () => 1, buy() { REMEMBRANCE.buySingle(8); } },
            9: { cost: () => 1e6, effect: () => 1, buy() { REMEMBRANCE.buySingle(9); } },
            10: { cost: () => 1e7, effect: () => 1, buy() { REMEMBRANCE.buySingle(10); } }
        }
    },

    buyBuyable(id) {
        const r = player.event.remembrance;
        const price = this.upgrades.buyables[id].cost();
        const view = document.getElementById('remembranceView');
        const gainText = view?.querySelector('.rem-coin-gain');
        const coinText = view?.querySelector('.rem-coin-text');

        if (r.currency < price) {
            const currency = r.levels.coinAmount >= 2 ? 'coins' : 'dollars';
            const msg = `Not enough ${currency}! You need ${price}!`;
            if (gainText && gainText.style.display !== 'none') {
                gainText.textContent = msg;
            } else if (coinText) {
                coinText.textContent = msg;
            }
            return;
        }

        r.currency -= price;
        r.buyables[id]++;

        this.updateCoinDisplay();
        this.updateBuyableButtons();
        this.updateSingleButtons();
        this.updateBuyableDisabled();
        this.updateQuestButtons();
    },

    buySingle(id) {
        const r = player.event.remembrance;
        const price = this.upgrades.singles[id].cost();
        if (r.singles.includes(id) || r.currency < price) return;

        r.currency -= price;
        r.singles.push(id);

        this.updateSingleButtons();
        this.updateCoinDisplay();
        this.updateQuestButtons();
    },

    applyVisuals() {
        const view = document.getElementById('remembranceView');
        if (!view) return;
        const r = player.event.remembrance;

        view.className = 'remembranceVersion';
        view.dataset.stage = r.stage;

        for (const [key, lvl] of Object.entries(r.levels)) {
            if (lvl > 0) view.classList.add(`rem-${key}-lvl-${lvl}`);
        }
        this.updateBuyableButtons();
        this.updateSingleButtons();
        this.updateBuyableDisabled();
        this.updateSettingsButtons();
        this.syncLayout();
        this.updateCoinDisplay();
    },

    updateBuyableButtons() {
        const btns = document.getElementsByClassName('remembranceBuyableUpgrade');
        const r = player.event.remembrance;
        if (!btns.length) return;

        const u1 = this.upgrades.buyables[1];
        const u2 = this.upgrades.buyables[2];
        const u3 = this.upgrades.buyables[3];

        const useDetailed = r.completedQuests.includes(29) || r.stage >= 4;
        const useMid = r.completedQuests.includes(15) || r.stage >= 2;

        if (useDetailed) {
            const s3 = r.singles.includes(3) ? this.upgrades.singles[3].effect() : 1;
            const firstBonus = (r.buyables[1] || 0) * u2.effect();

            if (btns[0]) {
                btns[0].innerHTML = `<b>Small Investment</b><br>Increases coins gain per click.<br>Cost: ${u1.cost()} coins.<br>Currently: +${firstBonus.toFixed(1)}`;
            }
            if (btns[1]) {
                btns[1].innerHTML = `<b>Productivity</b><br>Increases Small Investment bonus.<br>Cost: ${u2.cost()} coins.<br>Currently: +${((r.buyables[2] || 0) * 10 * s3).toFixed(0)}%`;
            }
            if (btns[2]) {
                btns[2].innerHTML = `<b>Golden Pouch</b><br>Multiplies coins gain by 1.05.<br>Cost: ${u3.cost()} coins.<br>Currently: x${u3.effect().toFixed(2)}`;
            }
        } else if (useMid) {
            if (btns[0]) {
                btns[0].textContent = `Upgrade gives +${(u1.effect() * u2.effect()).toFixed(1)} coins per click. You need for next upgrade ${u1.cost()} coins.`;
            }
            if (btns[1]) {
                btns[1].textContent = `Upgrade increases first upgrade bonus by +${(r.buyables[2] || 0) * 10}%. You need for next upgrade ${u2.cost()} coins.`;
            }
            if (btns[2]) {
                btns[2].textContent = `Upgrade increases coin gain by +${Math.round((u3.effect() - 1) * 100)}%. You need for next upgrade ${u3.cost()} coins.`;
            }
        } else {
            if (btns[0]) btns[0].textContent = 'Increase amount of dollars per click';
            if (btns[1]) btns[1].textContent = 'Increase bonus of first upgrade by 10%';
            if (btns[2]) btns[2].textContent = 'Upgrade increases coin gain';
        }
    },
    updateSingleButtons() {
        const btns = document.getElementsByClassName('remembranceSingleUpgrade');
        const r = player.event.remembrance;
        for (let i = 0; i < btns.length; i++) {
            const id = Number(btns[i].dataset.single) || (i + 1);
            const cfg = this.upgrades.singles[id];
            if (!cfg) continue;

            const bought = r.singles.includes(id);
            const price = cfg.cost();

            btns[i].classList.toggle('is-bought', bought);
            btns[i].disabled = bought || r.currency < price;

            if (bought) {
                const fx = cfg.effect().toFixed(2);
                if (r.levels.language >= 2) {
                    const enDesc = {
                        1: 'Increases coin gain based on total coins',
                        2: 'Doubles your coin gain per click',
                        3: 'Increases second upgrade bonus based on amount of first upgrades'
                    }[id] || 'Bought';
                    btns[i].textContent = `${enDesc} (x${fx})`;
                } else {
                    btns[i].textContent = `Bought (x${fx})`;
                }
            } else if (btns[i].dataset.defaultText) {
                btns[i].textContent = btns[i].dataset.defaultText;
            }
        }
    },

    updateBuyableDisabled() {
        const r = player.event.remembrance;
        if (r.levels.disabledHover == 0) return 
        const btns = document.getElementsByClassName('remembranceBuyableUpgrade');
        for (let i = 0; i < btns.length; i++) {
            const cfg = this.upgrades.buyables[i + 1];
            if (!cfg) continue;
            btns[i].disabled = r.currency < cfg.cost();
        }
    },

    updateSettingsButtons() {
        const r = player.event.remembrance;
        if ((r.levels.language || 0) < 2) return;

        const saveBtn = document.getElementsByClassName('rem-btn-save')[0];
        const loadBtn = document.getElementsByClassName('rem-btn-load')[0];
        const autosaveBtn = document.getElementsByClassName('rem-btn-autosave')[0];
        const changelogBtn = document.getElementsByClassName('rem-btn-changelog')[0];

        if (saveBtn) saveBtn.textContent = 'Save the game';
        if (loadBtn) loadBtn.textContent = 'Load the game';
        if (autosaveBtn) autosaveBtn.textContent = 'Auto-save: off';
        if (changelogBtn) changelogBtn.textContent = 'Changelog';
    },

    updateCoinDisplay(lastGain = null) {
        const r = player.event.remembrance;
        const view = document.getElementById('remembranceView');
        if (!view) return;

        const coinText = view.querySelector('.rem-coin-text');
        const gainText = view.querySelector('.rem-coin-gain');
        const totalText = view.querySelector('.rem-total-coins');

        const isCoinMode = (r.levels.coinAmount || 0) >= 2;
        const hasGainLine = (r.levels.coinAmount || 0) >= 4 || r.completedQuests.includes(32);

        if (coinText) {
            if (hasGainLine) {
                // Упрощённый счётчик (как на скриншоте 0.5)[cite: 18, 20]
                coinText.textContent = isCoinMode
                    ? `${Math.floor(r.currency)} coins`
                    : `${Math.floor(r.currency)} dollars`;
            } else {
                const gainVal = lastGain !== null ? lastGain : this.gain();
                coinText.textContent = isCoinMode
                    ? `${Math.floor(r.currency)} coins. You've earned for a click ${gainVal.toFixed(0)} coins`
                    : `Dollars: ${Math.floor(r.currency)} (+${gainVal})`;
            }
        }

        if (gainText) {
            if (hasGainLine) {
                const gainVal = lastGain !== null ? lastGain : this.gain();
                gainText.style.display = '';
                gainText.textContent = `You've earned from a click ${gainVal.toFixed(0)} coins`;
            } else {
                gainText.style.display = 'none';
                gainText.textContent = '';
            }
        }

        if (totalText) {
            totalText.textContent = `Total you collected: ${Math.floor(r.total_currency)} coins`;
        }
    },

    syncLayout() {
        const r = player.event.remembrance;
        const view = document.getElementById('remembranceView');
        if (!view) return;

        const totalEl = view.querySelector('.rem-total-coins');
        const settingsEl = view.querySelector('.rem-settings-row');
        const mainSlot = view.querySelector('[data-slot="main-bottom"]');
        const statsPanel = view.querySelector('[data-rem-panel="stats"]');
        const settingsPanel = view.querySelector('[data-rem-panel="settings"]');

        const hasTabs = (r.levels.tabButtons || 0) >= 1 || r.completedQuests.includes(34);
        const activeTab = hasTabs ? (r.activeTab || 'main') : 'main';

        view.querySelectorAll('.rem-tabs button[data-rem-tab]').forEach(btn => {
            btn.classList.toggle('is-active', btn.dataset.remTab === activeTab);
        });

        if (!hasTabs) {
            if (totalEl && mainSlot && totalEl.parentElement !== mainSlot) {
                mainSlot.prepend(totalEl);
            }
            if (settingsEl && mainSlot && settingsEl.parentElement !== mainSlot) {
                mainSlot.append(settingsEl);
            }
            view.querySelectorAll('[data-rem-panel]').forEach(panel => {
                panel.style.display = panel.dataset.remPanel === 'main' ? '' : 'none';
            });
            return;
        }

        if (totalEl && statsPanel && totalEl.parentElement !== statsPanel) {
            statsPanel.prepend(totalEl);
        }
        if (settingsEl && settingsPanel && settingsEl.parentElement !== settingsPanel) {
            settingsPanel.append(settingsEl);
        }

        view.querySelectorAll('[data-rem-panel]').forEach(panel => {
            panel.style.display = panel.dataset.remPanel === activeTab ? '' : 'none';
        });
    },

    gain() {
        const r = player.event.remembrance;
        const s = this.upgrades.singles;
        const db = this.upgrades.buyables[1].effect();
        const mb = this.upgrades.buyables[2].effect();
        const fb = this.upgrades.buyables[3].effect();

        if (r.completedQuests.includes(29)) {
            const s3 = r.stage >= 2 ? 1 : s[3].effect()
            return 1 * (db * mb * s3 * fb * s[1].effect() * s[2].effect()) + 1;
        }
        if (r.stage >= 3) {
            return 1 + fb * (db * mb * s[3].effect()) * s[1].effect() * s[2].effect();
        }
        if (r.stage >= 2) {
            return 1 + fb * (db * mb);
        }
        return 1 + db * mb;
    },

    get_dollar() {
        const inc = this.gain();
        const r = player.event.remembrance;
        r.currency += inc;
        r.total_currency += inc;

        this.updateCoinDisplay(inc);
        this.updateQuestButtons();
        this.applyVisuals();
    }
}

const clickerBtn = document.getElementsByClassName('remembranceClicker')[0];
clickerBtn.addEventListener('click', () => REMEMBRANCE.get_dollar());
clickerBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        alert('You can\'t press Enter!');
    }
});

const buyableBtns = document.getElementsByClassName('remembranceBuyableUpgrade');
for (let i = 0; i < buyableBtns.length; i++) {
    const id = i + 1;
    buyableBtns[i].addEventListener('click', () => REMEMBRANCE.upgrades.buyables[id].buy());
}

const singleBtns = document.getElementsByClassName('remembranceSingleUpgrade');
for (let i = 0; i < singleBtns.length; i++) {
    if (!singleBtns[i].dataset.defaultText) singleBtns[i].dataset.defaultText = singleBtns[i].textContent;
    const id = Number(singleBtns[i].dataset.single) || (i + 1);
    singleBtns[i].addEventListener('click', () => REMEMBRANCE.upgrades.singles[id].buy());
}

const questBtns = document.getElementsByClassName('remembranceUpgrade');
for (let i = 0; i < questBtns.length; i++) {
    questBtns[i].addEventListener('click', () => REMEMBRANCE.buyQuest(i));
}

const tabBtns = document.querySelectorAll('#remembranceView .rem-tabs button[data-rem-tab]');
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        player.event.remembrance.activeTab = btn.dataset.remTab;
        REMEMBRANCE.syncLayout();
        REMEMBRANCE.updateCoinDisplay();
    });
});