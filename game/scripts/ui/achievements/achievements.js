const ACHS = {
    cols: 10,
    rows: 7, // Увеличили до 6, так как у тебя уже есть ачивки из серии 50+ (51, 52 и т.д.)
    
    names() {
        return new Array(cols * rows)
    },

    has(id) { return player.achievements.includes(id); },

    unl(id) {
        if (!this.has(id)) {
            player.achievements.push(id);
            // Защита от undefined, если имя еще не вписано
            let achName = this.names[id - 11] || `Ачивка ${id}`; 
            notify(text.notification.achievement + achName, 'yellow', '350px');
            
            // Красим ачивку ОДИН раз при получении, а не каждый тик!
            let element = document.getElementsByClassName("ach")[id - 11];
            if (element) element.classList.add("completed", "completedBorder");
        }
    },

    checkRows() {
        for (let r = 1; r <= this.rows; r++) {
            if (player.achievement_rows.includes(r)) continue; // Если ряд уже собран - пропускаем

            let isRowComplete = true;
            for (let c = 1; c <= this.cols; c++) {
                if (!this.has(r * 10 + c)) {
                    isRowComplete = false;
                    break; // Если хотя бы одной нет - прерываем цикл, ряд не собран
                }
            }

            if (isRowComplete) {
                player.achievement_rows.push(r);
                // Красим ряд тоже ОДИН раз
                let element2 = document.getElementsByClassName("achRow")[r - 1];
                if (element2) element2.classList.add("completed");
            }
        }
    },

    checkAchievements() {
        // Оставили здесь ТОЛЬКО проверку условий, никакой работы с HTML и CSS!
        for (let r = 1; r <= this.rows; r++) {
            for (let c = 1; c <= this.cols; c++) {
                let id = r * 10 + c;
                if (!this.has(id) && this.conditions[id] && this.conditions[id]()) {
                    this.unl(id);
                }
            }
        }
    },

    conditions: {
        11() { return GAIN_COIN_SECOND.effect() >= 1 },
        12() { return player.coin.currency.gte(1000) },
        13() { return GAIN_COIN_CLICK.effect().gte((GAIN_COIN_SECOND.effect()).mul(2.01)) && GAIN_COIN_SECOND.effect().gt(0) },
        14() { return player.umultipliers >= 1 },
        15() { return player.clicks.real >= 1000 },
        16() { return COIN_BUYABLE_UPGRADES[2].effect() >= 6.66 },
        17() { return player.time.game.total.timer >= 1000 },
        18() { return player.upowers >= 1 },
        19() { return COIN_BUYABLE_UPGRADES[3].effect() >= 1e6},
        20() { return COIN_SINGLE_UPGRADES.checkAmount(25)},

        22() { return player.time.game.total.days >= 1 },
        23() { return player.prestige.broken_currency.gte(100) },
        25() { return player.umultipliers >= 10 },
        26() { return SHARD_UNLOCKABLES.checkUnlockable(1) && SHARD_UNLOCKABLES.checkUnlockable(2) },
        27() { return player.time.real.fastestPrestige.timer <= 10 },
        28() { return player.prestige.singleUpgrades.length == 16 },
        29() { return OVERDRIVE.percent('type1') >= 25 },
        30() { return player.prestige.milestones.length >= 16 },

        32() { return player.supercrystal.total_currency >= 1 },
        33() { return player.minerals[1] && player.minerals[2] && player.minerals[3] },
        34() { return player.challenge.time[1].timer + player.challenge.time[2].timer + player.challenge.time[3].timer + player.challenge.time[4].timer + player.challenge.time[5].timer + player.challenge.time[6].timer + player.challenge.time[7].timer + player.challenge.time[8].timer + player.challenge.time[9].timer + player.challenge.time[10].timer + player.challenge.time[11].timer <= 60},
        35() { return player.coin.superUpgrades.length == 1 },
        36() { return player.challenge.time[12].timer <= 60}, 
        39() { return GAIN_COIN_CLICK.effect() >= 4.20e69},
        40() { return OVERDRIVE.percent('type1') >= 100},

        41() { return BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(25)},
        42() { return player.uadders >= 1 && player.ureducers >= 1 && player.umultipliers >= 1 && player.upowers >= 1},
        43() { return SHARD_ACHIEVEMENTS[10].current() >= 10 && SHARD_ACHIEVEMENTS.checkUnlocked(5)},
        44() { return player.coin.superUpgrades.length == 15},
        45() { return player.supercoin.total_currency >= 10000},
        46() { return checkChallenge_Specific([8]) && player.time.game.prestige.timer >= 7200},
        48() { return player.shard.currency >= 1e100},
        49() { return player.prestige.resets >= 1e8},
        50() { return totalUtilsAmount() >= 100},

        51() { return player.fortune.tokens >= 1},
        52() { return player.coin.total_currency >= 1e100},
        53() { return BALANCE.scales_of_balance() >= 1},
        54() { return player.fortune.activatedBoosts[10].activated || player.fortune.activatedBoosts[11].activated || player.fortune.activatedBoosts[12].activated},
        55() { return OVERDRIVE.percent('type2') >= 100},
        56() { return player.fortune.activatedBoosts.list.length == 12},
        57() { return player.prestige.challenge.completed.length >= 1},
        58() { return player.challenge.time[12].timer < 10},
        59() { return player.prestige.challenge.completed.length >= 8 },
        60() { return player.coin.currency.gte(1.79e308)},
        
        63() { return ACCELERATOR[5].effect() >= 3},
        64() { return player.reflash.currency >= 8 },

        66() { return player.time.real.fastestReflash.timer <= 3600 },

        68() { return MINERALS.sum_of_minerals() >= 100 },

        71() { return player.reflash.computer[1] > 0 && player.reflash.computer[2] > 0 && player.reflash.computer[3] > 0 && player.reflash.computer[4] > 0 && player.reflash.computer[5] },
        72() { return BALANCE_BUYABLE_UPGRADES[2].effect() >= 2},
        73() { return player.supercoin.this_reflash_currency >= 1e6 },
        74() { return player.prestige.challenge.time[1].timer <= 0.05 && player.prestige.challenge.time[2].timer <= 0.05 && player.prestige.challenge.time[3].timer <= 0.05 && player.prestige.challenge.time[4].timer <= 0.05 && player.prestige.challenge.time[5].timer <= 0.05 && player.prestige.challenge.time[6].timer <= 0.05 && player.prestige.challenge.time[7].timer <= 0.05 && player.prestige.challenge.time[8].timer <= 0.05 },
        75() { return player.time.real.fastestReflash.timer <= 300 },
        76() { return player.supercrystal.total_currency >= 100 },
        77() { return player.reflash.computer[3] >= 3 },
        78() { return player.reflash.console.activation.break_infinity },
        79() { return GAIN_SUPERCOIN.chance() >= 100 },
        80() { return Object.values(player.shop.hypercharges || {}).reduce((sum, val) => sum + (Number(val) || 0), 0); },
    },

    // --- УНИВЕРСАЛЬНАЯ ФУНКЦИЯ ДЛЯ ЭФФЕКТОВ АЧИВОК ---
    getBoost(baseAchRew, baseRowRew, fortuneAchRew, fortuneRowRew) {
        let eff = 1;
        let achRew = FORTUNE_SINGLE_UPGRADES.checkAmount(11) ? fortuneAchRew : baseAchRew;
        let rowRew = FORTUNE_SINGLE_UPGRADES.checkAmount(11) ? fortuneRowRew : baseRowRew;
        
        eff += player.achievements.length * achRew + player.achievement_rows.length * rowRew;
        
        if (COIN_SINGLE_UPGRADES.checkAmount(25)) eff = Math.pow(eff, COIN_SINGLE_UPGRADES[25].effect());
        if (BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(22)) eff *= BREAKPRESTIGE_SINGLE_UPGRADES[22].effect();
        if (player.shard.achievements[5]) eff *= SHARD_ACHIEVEMENTS[5].effect();
        eff = Math.pow(eff, ALGORITHM_TREE.effect(131))
        if (checkChallenge_Specific(null, [8])) eff = Math.pow(eff, 0.1);
        
        return eff;
    },

    effect: {
        coin() {
            return ACHS.getBoost(0.15, 3.3, 0.25, 5.5);
        },
        crystal() {
            if (!player.coin.superUpgrades.includes(35)) return 1;
            return ACHS.getBoost(0.02, 0.3, 0.03, 0.5);
        },
        shard() {
            if (!player.coin.superUpgrades.includes(35)) return 1;
            return ACHS.getBoost(0.05, 0.6, 0.075, 1);
        },
        prestige() {
            if (!ALGORITHM_TREE.effect(132)) return 1;
            return ACHS.getBoost(0.0175, 0.25, 0.0175, 0.35);
        },
        neutral() {
            if (!ALGORITHM_TREE.effect(132)) return 1;
            return ACHS.getBoost(0.01, 0.15, 0.005, 0.15);
        }
    },
};


