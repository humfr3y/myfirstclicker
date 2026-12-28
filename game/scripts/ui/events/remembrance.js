const REMEMBRANCE = {
    start: new Date("2026-12-30T00:00:00Z").getTime(),
    end: new Date("2027-01-24T23:59:00Z").getTime(),

    rewardData: {
        5:  { type: 'treasure', id: 1 }, // Remembrance
        20: { type: 'cosmetic', category: 'coins',        value: 'option3'  }, // Old coin
        28: { type: 'cosmetic', category: 'progressBars', value: 'option10' }, // Fancy settings colors
        37: { type: 'cosmetic', category: 'progressBars', value: 'option11' }, // Neon
        42: { type: 'cosmetic', category: 'progressBars', value: 'option12' }, // Shard
        45: { type: 'treasure', id: 2 }, // Digital God
        50: { type: 'cosmetic', category: 'fonts',        value: 'option15' },
        57: { type: 'treasure', id: 3 }, // Revolution
        60: { type: 'treasure', id: 4 }, // JavaScript first code
        68: { type: 'cosmetic', category: 'backgrounds',  value: 'option2' }, 
        70: { type: 'treasure', id: 5 }  // Digital World Member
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
    getEventTime() {
        return Math.max(0, (Date.now() - this.start) / 1000);
    },
    versionDayOffset: {
        11: 1, // 0.2 - 31 дек
        20: 2, // 0.3 - 1 янв
        28: 3, // 0.4 - 2 янв
        37: 4, // 0.5 - 3 янв
        45: 5, // 0.6 - 4 янв
        50: 6, // 0.7 - 5 янв
        57: 7  // 0.8 - 6 янв
    },

    getVersionUnlockTime(id) {
        const days = this.versionDayOffset[id];
        if (!days) return 0;
        return this.start + days * 86_400_000;
    },

    quests: {
        1: { stage_req: 0, cost: 1000, title: 'Upgrade coin amount text', reward: '1 digital coin', level: 'coinAmount' },
        2: { stage_req: 0, cost: 2500, title: 'Upgrade warning text', reward: '1 digital coins', level: 'warningText' },
        3: { stage_req: 0, cost: 5000, title: 'Upgrade upgrades buttons', reward: '1 digital coin', level: 'upgradeButtons' },
        4: { stage_req: 0, cost: 10000, title: 'Upgrade coin clicker button', reward: '1 digital coins', level: 'clickerButton' },
        5: { stage_req: 0, cost: 15000, title: 'Upgrade version to 0.1', reward: 'Remembrance (Treasure)', isVersion: true },
        6: { stage_req: 1, cost: 40000, title: 'Add strange language select', reward: '2 digital coins', level: 'language' },
        7: { stage_req: 1, cost: 50000, title: 'Add colorful save game button', reward: '2 digital coins', level: 'saveBtn' },
        8: { stage_req: 1, cost: 60000, title: 'Add colorful load game button', reward: '2 digital coins', level: 'loadBtn' },
        9: { stage_req: 1, cost: 70000, title: 'Add colorful changelog button', reward: '2 digital coins', level: 'changelogBtn' },
        10: { stage_req: 1, cost: 85000, title: 'Upgrade upgrades buttons', reward: '2 digital coins', level: 'upgradeButtons' },
        11: { stage_req: 1, cost: 120000, title: 'Upgrade version to 0.2', reward: '50 digital coins', isVersion: true },
        12: { stage_req: 2, cost: 125000, title: 'Add new upgrade', reward: '2 digital coins', level: 'newUpgrade3' },
        13: { stage_req: 2, cost: 250000, title: 'Upgrade font', reward: '2 digital coins', level: 'font' },
        14: { stage_req: 2, cost: 300000, title: 'Add total coin amount text', reward: '2 digital coins', level: 'coinAmount' },
        15: { stage_req: 2, cost: 350000, title: 'Upgrade upgrades buttons', reward: '2 digital coins', level: 'upgradeButtons' },
        16: { stage_req: 2, cost: 400000, title: 'Make all settings buttons same color', reward: '2 digital coins', level: 'settingsButtons' },
        17: { stage_req: 2, cost: 500000, title: 'Add background', reward: '2 digital coins', level: 'background' },
        18: { stage_req: 2, cost: 420000, title: 'Add autosave button', reward: '2 digital coins', level: 'autosaveBtn' },
        19: { stage_req: 2, cost: 500000, title: 'Upgrade coin clicker button', reward: '2 digital coins', level: 'clickerButton' },
        20: { stage_req: 2, cost: 1_000_000, title: 'Upgrade version to 0.3', reward: 'Old coin (Coin icon cosmetics)', isVersion: true },
        21: { stage_req: 3, cost: 500000, title: 'Add new 3 single upgrades', reward: '3 digital coins', level: 'singleUpgrades3' },
        22: { stage_req: 3, cost: 50_000_000, title: 'Add disabled upgrade hover', reward: '3 digital coins', level: 'disabledHover' },
        23: { stage_req: 3, cost: 100_000_000, title: 'Upgrade coin amount text', reward: '3 digital coins', level: 'coinAmount' },
        24: { stage_req: 3, cost: 150_000_000, title: 'Upgrade coin clicker button', reward: '3 digital coins', level: 'clickerButton' },
        25: { stage_req: 3, cost: 200_000_000, title: 'Upgrade language', reward: '3 digital coins', level: 'language' },
        26: { stage_req: 3, cost: 220_000_000, title: 'Upgrade settings buttons', reward: '3 digital coins', level: 'settingsButtons' },
        27: { stage_req: 3, cost: 250_000_000, title: 'Add new hard reset button', reward: '3 digital coins', level: 'hardResetBtn' },
        28: { stage_req: 3, cost: 1_000_000_000, title: 'Upgrade version to 0.4', reward: 'Fancy settings colors (progress bar cosmetics)', isVersion: true },
        29: { stage_req: 4, cost: 500_000_000, title: 'Upgrade all upgrades formulas and reset game', reward: '3 digital coins' },
        30: { stage_req: 4, cost: 2000, title: 'Remove background (make it black)', reward: '3 digital coins', level: 'background' },
        31: { stage_req: 4, cost: 4000, title: 'Upgrade coin clicker button', reward: '3 digital coins', level: 'clickerButton' },
        32: { stage_req: 4, cost: 6600, title: 'Upgrade coin amount text', reward: '3 digital coins', level: 'coinAmount' },
        33: { stage_req: 4, cost: 10000, title: 'Upgrade upgrade buttons', reward: '3 digital coins', level: 'upgradeButtons' },
        34: { stage_req: 4, cost: 20000, title: 'Make tab buttons', reward: '3 digital coins', level: 'tabButtons' },
        35: { stage_req: 4, cost: 25000, title: 'Upgrade font', reward: '3 digital coins', level: 'font' },
        36: { stage_req: 4, cost: 40000, title: 'Make stats tab', reward: '3 digital coins', level: 'statsTab' },
        37: { stage_req: 4, cost: 100000, title: 'Upgrade version to 0.5', reward: 'Neon (progress bar cosmetics)', isVersion: true },
        38: { stage_req: 5, cost: 320_000_000, title: 'Upgrade tab buttons', reward: '3 digital coins', level: 'tabButtons' },
        39: { stage_req: 5, cost: 340_000_000, title: 'Upgrade settings buttons', reward: '3 digital coins', level: 'settingsButtons' },
        40: { stage_req: 5, cost: 360_000_000, title: 'Upgrade upgrades buttons', reward: '3 digital coins', level: 'upgradeButtons' },
        41: { stage_req: 5, cost: 380_000_000, title: 'Upgrade clicker screen', reward: '3 digital coins', level: 'clickerButton' },
        42: { stage_req: 5, cost: 500_000_000, title: 'Add Prestige', reward: 'Shard (progress bar cosmetics)', level: 'prestige' },
        43: { stage_req: 5, cost: 1e15, title: 'Add Automation tab', reward: '4 digital coins', level: 'automation' },
        44: { stage_req: 5, cost: 1e80, title: 'Add Fortune tab button', reward: '4 digital coins', level: 'fortune' },
        45: { stage_req: 5, cost: 1e85, title: 'Upgrade version to 0.6', reward: 'Digital God (Treasure)', isVersion: true },
        46: { stage_req: 6, cost: 5e82, title: 'Add Super Prestige', reward: '4 digital coins', level: 'prestige' },
        47: { stage_req: 6, cost: 1e108, title: 'Upgrade settings buttons', reward: '4 digital coins', level: 'settingsButtons' },
        48: { stage_req: 6, cost: 1e110, title: 'Add Buy Max button', reward: '4 digital coins', level: 'buyMax' },
        49: { stage_req: 6, cost: 1e112, title: 'Upgrade statistics tab', reward: '4 digital coins', level: 'statsTab' },
        50: { stage_req: 6, cost: 1e115, title: 'Upgrade version to 0.7 and lose all coins', reward: 'Pirate (font cosmetics)', isVersion: true },
        51: { stage_req: 7, cost: 20, title: 'Revolute buyable upgrades', reward: '5 digital coins', level: 'buyablesRev' },
        52: { stage_req: 7, cost: 50000, title: 'Revolute single upgrades', reward: '5 digital coins', level: 'singlesRev' },
        53: { stage_req: 7, cost: 1e15, title: 'Add U-tils', reward: '5 digital coins', level: 'utils' },
        54: { stage_req: 7, cost: 1e18, title: 'Revolute settings', reward: '5 digital coins', level: 'settingsButtons' },
        55: { stage_req: 7, cost: 1e20, title: 'Add achievements', reward: '5 digital coins', level: 'achievements' },
        56: { stage_req: 7, cost: 1e22, title: 'Revolute statistics', reward: '5 digital coins', level: 'statsTab' },
        57: { stage_req: 7, cost: 1e25, title: 'Upgrade version to 0.8', reward: 'Revolution (Treasure)', isVersion: true },
        58: { stage_req: 8, cost: 1e24, title: 'See the birth of...', reward: '10 digital coins'},
        59: { stage_req: 8, cost: 1e28, title: 'My1stClicker...', reward: '10 digital coins'},
        60: { stage_req: 8, cost: 1e32, title: 'It\'s started as javascript practice...', reward: 'JavaScript first code (Treasure)'},
        61: { stage_req: 8, cost: 1e36, title: 'Then trying new styles...', reward: '10 digital coins'},
        62: { stage_req: 8, cost: 1e40, title: 'Balancing, changing, rewriting...', reward: '10 digital coins'},
        63: { stage_req: 8, cost: 1e44, title: '0.5 became a first started point to choose the way...', reward: '10 digital coins'},
        64: { stage_req: 8, cost: 1e48, title: '0.6 became a first point to become DIGITAL GOD...', reward: '10 digital coins'},
        65: { stage_req: 8, cost: 1e52, title: '0.7 became a first point to automate gameplay...', reward: '10 digital coins'},
        66: { stage_req: 8, cost: 1e56, title: '0.8 became a first point of all story which was continued in 0.9, 0.10, 0.11 and so on...', reward: '10 digital coins'},
        67: { stage_req: 8, cost: 1e60, title: 'Digital World finally became more stable... although many adventures were still ahead...', reward: '10 digital coins'},
        68: { stage_req: 8, cost: 1e64, title: 'However, I\'ll tell you about that later...', reward: 'Old background (Background cosmetics)'},
        69: { stage_req: 8, cost: 1e68, title: 'This is end of event.', reward: '250 digital coins' },
        70: { stage_req: 8, cost: 1e72, title: 'Take this reward, as honorary member of this Digital World.', reward: 'Digital World Member (Treasure)'},

    },
    isVersionQuest(id) {
        return this.quests[id].title.toLowerCase().includes('upgrade version to');
    },

    canBuyQuest(id) {
        const q = this.quests[id];
        const r = player.event.remembrance;
        const unlockTime = this.getVersionUnlockTime(id);
        if (unlockTime && Date.now() < unlockTime) return false;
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
            updateFontSelector();
            updateProgressBarSelector();
            updateThemeSelector();
            updateCoinSelector();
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

        if (id === 57) {
            r.activeQuests = [null, 58, null];
            this.updateQuestButtons();
            this.applyVisuals();
            return;
        }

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

        if (id === 50) {
            r.currency = 0;
            r.total_currency = 0;
            r.crystals = 0;
            r.autoEnabled = false;
            const autoCb = document.getElementById('remAutoEnabled');
            if (autoCb) autoCb.checked = false;
            r.buyables = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
            r.singles = [];
            if (r.activeTab === 'goal' || r.activeTab === 'automation' || r.activeTab === 'fortune') {
                r.activeTab = 'main';
            }
            this.updatePrestigeDisplay();
            this.updateSingleButtons();
            this.updateCoinDisplay();
        }

        const nextId = Object.keys(this.quests).map(Number).find(
            k => !r.completedQuests.includes(k) && !r.activeQuests.includes(k)
        );
        r.activeQuests[slotIndex] = nextId || null;

        this.updateQuestButtons();
        this.applyVisuals()
    },

    updateQuestButtons() {
        const r = player.event.remembrance;
        const after08 = r.completedQuests.includes(57) || r.stage >= 8;
        const btns = document.getElementsByClassName('remembranceUpgrade');
        const active = r.activeQuests;

        for (let i = 0; i < btns.length; i++) {
            if (after08 && i !== 1) {
                btns[i].style.display = 'none';
                continue;
            } else {
                btns[i].style.display = '';
            }
            const id = active[i];
            if (!id || !this.quests[id]) {
                btns[i].disabled = true;
                btns[i].innerHTML = 'No more quests!';
                continue;
            }
            const q = this.quests[id];
            btns[i].disabled = !this.canBuyQuest(id);

            const unlockTime = this.getVersionUnlockTime(id);

            if (r.stage < q.stage_req) {
                const reqVer = q.stage_req <= 15 ? `0.${q.stage_req}` : `1.${q.stage_req - 16}`;
                btns[i].innerHTML = `#${id}: ${q.title}<br><span style="color: #ff6b6b;">Requires version ${reqVer}</span>`;
            } else if (id >= 30 && !r.completedQuests.includes(29)) {
                btns[i].innerHTML = `#${id}: ${q.title}<br><span style="color: #ff6b6b;">Requires quest #29</span>`;
            } else if (unlockTime && Date.now() < unlockTime) {
                const t = convert_time_temp(Math.max(0, (unlockTime - Date.now()) / 1000));
                const tStr = `${Math.floor(t.days)}d ${Math.floor(t.hours)}h ${Math.floor(t.minutes)}m ${Math.floor(t.seconds)}s`;
                btns[i].innerHTML = `#${id}: ${q.title}<br><span style="color: #ffd166;">Unlocks in: ${tStr}</span>`;
            } else {
                const currency = player.event.remembrance.levels.coinAmount >= 2 ? 'coins' : 'dollars';
                btns[i].innerHTML = `#${id}: ${q.title}<br>Cost: ${formatNumber(q.cost)} ${currency} <br> Reward: ${q.reward}`;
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
                },
                4: {
                    cost: () => Math.round(500 * Math.pow(20, player.event.remembrance.buyables[4] || 0)),
                    effect: () => Math.pow(2, player.event.remembrance.buyables[4] || 0),
                    buy() { REMEMBRANCE.buyBuyable(4); }
                },
                5: {
                    cost: () => Math.round(5000 * Math.pow(10, player.event.remembrance.buyables[5] || 0)),
                    effect: () => Math.pow(1.5, player.event.remembrance.buyables[5] || 0),
                    buy() { REMEMBRANCE.buyBuyable(5); }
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
            4: { 
                cost: () => 1e20, 
                effect: () => {
                    const r = player.event.remembrance;
                    if (!r.singles.includes(4)) return 1;
                    return Math.max(1, 500)
                }, 
                buy() { REMEMBRANCE.buySingle(4); } 
            },
            5: { 
                cost: () => 1e25, 
                effect: () => {
                    const r = player.event.remembrance;
                    if (!r.singles.includes(5)) return 1;
                    return Math.max(1, 500)
                }, 
                buy() { REMEMBRANCE.buySingle(5); }  
            },
            6: { 
                cost: () => 1e34, 
                effect: () => {
                    const r = player.event.remembrance;
                    if (!r.singles.includes(6)) return 1;
                    return Math.max(1, 500)
                }, 
                buy() { REMEMBRANCE.buySingle(6); } 
            },
            7: { 
                cost: () => 1e43, 
                effect: () => {
                    const r = player.event.remembrance;
                    if (!r.singles.includes(7)) return 1;
                    return Math.max(1, 500)
                }, 
                buy() { REMEMBRANCE.buySingle(7); } 
             },
            8: { 
                cost: () => 1e52, 
                effect: () => {
                    const r = player.event.remembrance;
                    if (!r.singles.includes(8)) return 1;
                    return Math.max(1, 500)
                }, 
                buy() { REMEMBRANCE.buySingle(8); } 
             },
            9: { 
                cost: () => 1e60, 
                effect: () => {
                    const r = player.event.remembrance;
                    if (!r.singles.includes(9)) return 1;
                    return Math.max(1, 500)
                }, 
                buy() { REMEMBRANCE.buySingle(9); } 
             },
            10: { 
                cost: () => 1e67, 
                effect: () => {
                    const r = player.event.remembrance;
                    if (!r.singles.includes(10)) return 1;
                    return Math.max(1, 500)
                }, 
                buy() { REMEMBRANCE.buySingle(10); } 
             }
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
        this.updatePrestigeDisplay()
        this.updateStatsDisplay()
        this.updateUtilsAndAch()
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
                btns[0].innerHTML = `<b>Small Investment</b><br>Increases coins gain per click.<br>Cost: ${formatNumber(u1.cost())} coins.<br>Currently: +${formatNumber(firstBonus)}`;
            }
            if (btns[1]) {
                btns[1].innerHTML = `<b>Productivity</b><br>Increases Small Investment bonus.<br>Cost: ${formatNumber(u2.cost())} coins.<br>Currently: +${formatNumber((r.buyables[2] || 0) * 10 * s3)}%`;
            }
            if (btns[2]) {
                btns[2].innerHTML = `<b>Golden Pouch</b><br>Multiplies coins gain by 1.05.<br>Cost: ${formatNumber(u3.cost())} coins.<br>Currently: x${formatNumber(u3.effect())}`;
            }
            if (btns[3]) {
                const u4 = this.upgrades.buyables[4];
                btns[3].innerHTML = `<b>Doubler</b><br>Multiplies coin gain.<br>Cost: ${formatNumber(u4.cost())} coins.<br>Currently: x${formatNumber(u4.effect())}`;
            }
            if (btns[4]) {
                const u5 = this.upgrades.buyables[5];
                btns[4].innerHTML = `<b>Alpha-Particle</b><br>Boosts coin gain.<br>Cost: ${formatNumber(u5.cost())} coins.<br>Currently: x${formatNumber(u5.effect())}`;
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
        const isEn = (r.levels.language || 0) >= 2;

        const info = {
            1: { name: 'Rich Fame', desc: 'Boosts coins based on total coins' },
            2: { name: 'Midas Cursor', desc: 'Doubles your coin gain per click' },
            3: { name: 'Doubler+', desc: 'Boosts Productivity from Small Investment' },
            4: { name: 'Super-Productivity', desc: 'Boosts Productivity effect' },
            5: { name: 'Super-Multiplier', desc: 'Amount of multipliers boosts them' },
            6: { name: 'Negative Alpha', desc: 'Boosts coins based on gain per click' },
            7: { name: 'Cashback', desc: 'All upgrades boost coin gain' },
            8: { name: 'Reward for Feats', desc: 'Achievements boost coin gain' },
            9: { name: 'Activity 1.0', desc: 'Boosts Rich Fame over time' },
            10: { name: 'Blessing', desc: 'Makes achievement bonus stronger' }
        };

        for (let i = 0; i < btns.length; i++) {
            const id = Number(btns[i].dataset.single) || (i + 1);
            const cfg = this.upgrades.singles[id];
            if (!cfg) continue;

            const bought = r.singles.includes(id);
            const price = cfg.cost();
            const meta = info[id] || { name: `Single ${id}`, desc: '' };

            btns[i].classList.toggle('is-bought', bought);
            btns[i].disabled = bought || r.currency < price;

            const fx = cfg.effect().toFixed(2);
            if (bought) {
                if (isEn) {
                    btns[i].innerHTML = `<b>${meta.name}</b><br>${meta.desc}<br>(x${fx})`;
                } else {
                    btns[i].textContent = `Bought (x${fx})`;
                }
            } else if (isEn) {
                btns[i].innerHTML = `<b>${meta.name}</b><br>${meta.desc}<br>Cost: ${formatNumber(price)} coins`;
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
                coinText.textContent = isCoinMode
                    ? `${formatNumber(r.currency)} coins`
                    : `${Math.floor(r.currency)} dollars`;
            } else {
                const gainVal = lastGain !== null ? lastGain : this.gain();
                coinText.textContent = isCoinMode
                    ? `${formatNumber(r.currency)} coins. You've earned for a click ${formatNumber(gainVal)} coins`
                    : `Dollars: ${Math.floor(r.currency)} (+${gainVal})`;
            }
        }

        if (gainText) {
            if (hasGainLine) {
                const gainVal = lastGain !== null ? lastGain : this.gain();
                gainText.style.display = '';
                gainText.textContent = `You've earned from a click ${formatNumber(gainVal)} coins`;
            } else {
                gainText.style.display = 'none';
                gainText.textContent = '';
            }
        }

        if (totalText) {
            totalText.textContent = `Total you collected: ${formatNumber(r.total_currency)} coins`;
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

        const hasPrestige = (r.levels.prestige || 0) >= 1 || r.completedQuests.includes(42);
        const goalBtn = view.querySelector('.rem-tabs button[data-rem-tab="goal"]');
        if (goalBtn) goalBtn.textContent = hasPrestige ? 'Prestige' : '???????';

        const goalLocked = view.querySelector('.rem-goal-locked');
        const goalPrestige = view.querySelector('.rem-goal-prestige');
        if (goalLocked) goalLocked.style.display = hasPrestige ? 'none' : '';
        if (goalPrestige) goalPrestige.style.display = hasPrestige ? '' : 'none';

        const autoBtn = view.querySelector('.rem-tabs button[data-rem-tab="automation"]');
        const fortBtn = view.querySelector('.rem-tabs button[data-rem-tab="fortune"]');
        if (autoBtn) autoBtn.style.display = ((r.levels.automation || 0) >= 1 || r.completedQuests.includes(43)) ? '' : 'none';
        if (fortBtn) fortBtn.style.display = ((r.levels.fortune || 0) >= 1 || r.completedQuests.includes(44)) ? '' : 'none';

        const afterRev = r.completedQuests.includes(50) || r.stage >= 7;
        const achBtn  = view.querySelector('.rem-tabs button[data-rem-tab="achievements"]');

        if (goalBtn) goalBtn.style.display = afterRev ? 'none' : '';
        if (autoBtn) autoBtn.style.display = (!afterRev && ((r.levels.automation || 0) >= 1 || r.completedQuests.includes(43))) ? '' : 'none';
        if (fortBtn) fortBtn.style.display = (!afterRev && ((r.levels.fortune || 0) >= 1 || r.completedQuests.includes(44))) ? '' : 'none';
        if (achBtn)  achBtn.style.display  = ((r.levels.achievements || 0) >= 1 || r.completedQuests.includes(55)) ? '' : 'none';

        view.querySelectorAll('[data-rem-panel]').forEach(panel => {
            panel.style.display = panel.dataset.remPanel === activeTab ? '' : 'none';
        });
    },

    gain() {
        const r = player.event.remembrance;
        const s = this.upgrades.singles;
        const b = this.upgrades.buyables;
        const db = this.upgrades.buyables[1].effect();
        const mb = this.upgrades.buyables[2].effect();
        const fb = this.upgrades.buyables[3].effect();
        const cMult = ((r.levels.prestige || 0) >= 1 || r.completedQuests.includes(42))
            ? this.crystalMultiplier()
            : 1;

        if (r.completedQuests.includes(51) || r.completedQuests.includes(52)) {
            const db = b[1].effect();
            const mb = b[2].effect();
            let total = 1 + db * mb;

            for (let i = 3; i <= 5; i++) {
                if (b[i]) total *= b[i].effect();
            }

            for (let i = 1; i <= 10; i++) {
                if (r.singles.includes(i) && s[i]) {
                    total *= s[i].effect();
                }
            }

            if (r.completedQuests.includes(53) || (r.levels.utils || 0) >= 1) {
                total *= this.utilsMultiplier();
            }
            if (r.completedQuests.includes(55) || (r.levels.achievements || 0) >= 1) {
                total *= this.achMultiplier();
            }

            return total;
        }
        if (r.completedQuests.includes(29)) {
            const s3 = r.stage >= 2 ? 1 : s[3].effect()
            return 1 * (db * mb * s3 * fb * s[1].effect() * s[2].effect() * cMult) + 1;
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
    },

    calcCrystals() {
        const total = player.event.remembrance.total_currency || 0;
        if (total < 1e9) return 0;
        return Math.pow(150, ((Math.log10(total) / 9) - 0.9))*Math.log10(total);
    },

    crystalMultiplier() {
        const r = player.event.remembrance;
        const c = r.crystals || 0;
        if ((r.levels.prestige || 0) >= 2 || r.completedQuests.includes(46)) {
            return Math.max(1, Math.pow(c, 3.1));
        }
        return Math.max(1, Math.pow(c, 3));
    },

    updatePrestigeDisplay() {
        const r = player.event.remembrance;
        if ((r.levels.prestige || 0) < 1 && !r.completedQuests.includes(42)) return;

        r.crystals = this.calcCrystals();

        const cEl = document.getElementById('remCrystals');
        const gEl = document.getElementById('remCrystalGain');
        const mEl = document.getElementById('remCrystalMulti');

        if (cEl) cEl.textContent = formatNumber(r.crystals);
        if (gEl) gEl.textContent = formatNumber(r.crystals);
        if (mEl) mEl.textContent = formatNumber(this.crystalMultiplier())
    },

    updateStatsDisplay() {
        const r = player.event.remembrance;
        if ((r.levels.statsTab || 0) < 2 && !r.completedQuests.includes(49)) return;

        const tEl = document.querySelector('.rem-stats-time');
        const cEl = document.querySelector('.rem-stats-crystals');
        const vEl = document.querySelector('.rem-about-text');

        if (tEl) tEl.textContent = `Time played: ${formatNumber(Math.floor(this.getEventTime()))}s`;
        if (cEl) cEl.textContent = `Crystals: ${formatNumber(r.crystals || 0)}`;
        if (vEl) {
            switch (r.stage) {
                case 6:
                    vEl.textContent = `My 1st Clicker 0.6 — Main goal: 1e80 α-coins`;
                    break;
                case 7:
                    vEl.textContent = `My 1st Clicker 0.7 — Main goal: 1e120 α-coins`;
                    break;
                default:
                    vEl.textContent = `My 1st Clicker 0.5 — Main goal: 1,000,000,000 α-coins`;
                    break;
            }
        }
    },

    autoTick() {
        const r = player.event.remembrance;
        if (!r.autoEnabled) return;

        const passive = this.gain() / 100;
        r.currency += passive;
        r.total_currency += passive;

        for (let id = 1; id <= 3; id++) {
            const cost = this.upgrades.buyables[id].cost();
            if (r.currency >= cost) {
                r.currency -= cost;
                r.buyables[id]++;
            }
        }

        for (let id = 1; id <= 3; id++) {
            if (r.singles.includes(id)) continue;
            const cost = this.upgrades.singles[id].cost();
            if (r.currency >= cost) {
                r.currency -= cost;
                r.singles.push(id);
            }
        }

        this.applyVisuals()
    },

    buyMax() {
        const r = player.event.remembrance;
        const maxBuyable = (r.levels.buyablesRev >= 1 || r.completedQuests.includes(51)) ? 5 : 3;
        const maxSingle  = (r.levels.singlesRev >= 1  || r.completedQuests.includes(52)) ? 10 : 3;

        for (let id = 1; id <= maxBuyable; id++) {
            let safety = 0;
            while (r.currency >= this.upgrades.buyables[id].cost() && safety < 500) {
                r.currency -= this.upgrades.buyables[id].cost();
                r.buyables[id]++;
                safety++;
            }
        }
        for (let id = 1; id <= maxSingle; id++) {
            if (r.singles.includes(id)) continue;
            const cost = this.upgrades.singles[id].cost();
            if (r.currency >= cost) {
                r.currency -= cost;
                r.singles.push(id);
            }
        }
        this.updateCoinDisplay();
        this.updateBuyableButtons();
        this.updateSingleButtons();
        this.updateBuyableDisabled();
        this.updateQuestButtons();
    },

    utilsMultiplier() {
        const r = player.event.remembrance;
        if ((r.levels.utils || 0) < 1 && !r.completedQuests.includes(53)) return 1;
        const b1 = r.buyables[1] || 0;
        return 1 + b1 * 0.2;
    },

    achMultiplier() {
        const r = player.event.remembrance;
        if ((r.levels.achievements || 0) < 1 && !r.completedQuests.includes(55)) return 1;
        const t = this.getEventTime();
        return 1 + Math.log2(t + 1) * 0.55;
    },

    updateUtilsAndAch() {
        const uEl = document.getElementById('remUtilsMult');
        if (uEl) uEl.textContent = `x${this.utilsMultiplier().toFixed(2)}`;

        const tEl = document.getElementById('remAchTime');
        const mEl = document.getElementById('remAchMult');
        if (tEl) tEl.textContent = formatNumber(Math.floor(this.getEventTime()));
        if (mEl) mEl.textContent = `x${this.achMultiplier().toFixed(2)}`;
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

const remAutoCb = document.getElementById('remAutoEnabled');
if (remAutoCb) {
    remAutoCb.checked = Boolean(player.event.remembrance.autoEnabled);
    remAutoCb.addEventListener('change', (e) => {
        player.event.remembrance.autoEnabled = e.target.checked;
    });
}

document.querySelector('.rem-btn-buymax')?.addEventListener('click', () => REMEMBRANCE.buyMax());