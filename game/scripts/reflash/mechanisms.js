//AUTOMECHANISMS
const AUTOMECHANISMS = {
    start(x) {
        this.stop(x); // На всякий случай очищаем старый интервал
        ELS.auto_mechanisms.interval[x] = setInterval(() => this[x].work(), 50);
        player.automation.mechanism.checked[x] = true;
    },

    stop(x) {
        if (ELS.auto_mechanisms.interval[x]) {
            clearInterval(ELS.auto_mechanisms.interval[x]);
            ELS.auto_mechanisms.interval[x] = '';
        }
        player.automation.mechanism.checked[x] = false;
        if (this[x].after_work != undefined) this[x].after_work()
    },

    run(x) {
        let mechanism = this[x].activated()
        if (mechanism && ELS.auto_mechanisms.interval[x] == '') {
            this.start(x);
        }
        else this.stop(x);
    },

    run_all() {
        for (let i = 1; i <= 16; i++) {
            if (player.automation.mechanism.checked[i] && document.getElementsByClassName('automechanismCheckbox')[i-1]) {
                document.getElementsByClassName('automechanismCheckbox')[i-1].checked = true
                this.run(i)
            }
        }
    },

    updateStates() {
        if (!player.reflash.resets) return;
        
        let maxMechs = COMPUTER.sum_mechanisms();
        let activated = 0
        let reachedMechLimit = false 
        for (let i = 1; i <= 16; i++) {
            if (AUTOMECHANISMS[i].activated()) activated++
        }
        for (let i = 1; i <= 16; i++) {
            reachedMechLimit = activated >= maxMechs;
            let ghost = document.getElementsByClassName('automechanismGhost')[i-1];
            let div = document.getElementsByClassName('automechanismContainer')[i-1];
            
            // let isActivated = player.automation.mechanism.checked[i]
            let reqMet = COMPUTER[2].effect() >= sumWatt() + this[i].consumation
            let romLocked = this[i].rom_req > player.reflash.computer[5]

            ghost.classList.remove('locked')
            switch (true) {
                case romLocked:
                    ghost.classList.add('locked')
                    break;
                case reachedMechLimit:
                    ghost.classList.add('locked')
                    ghost.textContent = i18next.t('maxActivatedMechs')
                    break;
                case !reqMet:
                    ghost.classList.add('locked')
                    ghost.textContent = i18next.t('notEnoughWatt')
                    break;
                default:
                    ghost.classList.remove('locked')
                    break;
            }
            if (AUTOMECHANISMS[i].activated()) ghost.classList.remove('locked')
        }
    },

    sum_watt() {
        let total = 0
        for (let i = 1; i <= 16; i++) {
            if (AUTOMECHANISMS[i].activated()) total += this[i].consumation;
        }
        return total;
    },

    sum_used_mechanisms() {
        let total = 0
        for (let i = 1; i <= 16; i++) {
            if (player.automation.mechanism.checked[i]) total++
        }
        return total
    },

    1: { //auto shard achs
        id: 1,
        consumation: 2, 
        rom_req: 0,
        activated() { return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked },
        finished_work() { return player.shard_achievements.length == 5},
        work() { 
            if (this.finished_work()) return 0;
            for (let i = 1; i <= 5; i++) {
                unlockShardAch(i)
            }  
        }
    },
    2: { //auto fortune tokens
        id: 2,
        consumation: 4, 
        rom_req: 0,
        activated() { return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked },
        finished_work() { return player.prestige.currency.lt(FORTUNE_CONVERT_COST.crystal()) && player.coin.currency.lt(FORTUNE_CONVERT_COST.coin())},
        work() { 
            if (this.finished_work()) return 0;
            convertToFortuneTokens('coin')
            convertToFortuneTokens('crystal')
        }
    },
    3: { //auto supercrystal upgrades
        id: 3,
        consumation: 2, 
        rom_req: 0,
        activated() { return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked },
        finished_work() { return SUPERCRYSTAL_UPGRADES.totalAmount() == 9 },
        work() { 
            if (this.finished_work()) return 0;
            let ids = [11,12,13,21,22,23,31,32,33]
            ids.forEach(id => {
                SUPERCRYSTAL_UPGRADES.buy(id)
            })
        }
    },
    4: { //auto runes
        id: 4,
        consumation: 4, 
        rom_req: 0,
        activated() { return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked },
        finished_work() { return player.prestige.currency.lt(RUNES.cost()) },
        work() { 
            if (this.finished_work()) return 0;
            generateRune(999)
        }
    },
    5: { //auto modernization
        id: 5,
        consumation: 5, 
        rom_req: 0,
        activated() { return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked },
        finished_work() { return player.coin.superUpgrades.length == 15 },
        work() { 
            if (this.finished_work()) return 0;
            for (let i = 1; i <= 5; i++) {
                COIN_BUYABLE_UPGRADES.buy_super(i)
            }
            let ids = [11,12,13,14,15,21,22,23,24,25]
            ids.forEach(id => {
                COIN_SINGLE_UPGRADES.buy_super(id)
            })
        }
    },
    6: { //auto shard upgs
        id: 6,
        consumation: 5, 
        rom_req: 1,
        activated() { return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked },
        finished_work() { return false },
        work() { 
            if (this.finished_work()) return 0;
            for (let i = 1; i <= 3; i++) {
                SHARD_BUYABLE_UPGRADES.buyMax()
            }
        }
    },
    7: { //auto break prestige upgs
        id: 7,
        consumation: 6, 
        rom_req: 1,
        activated() { return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked },
        finished_work() { return false },
        work() { 
            for (let i = 1; i <= 5; i++) {
                BREAKPRESTIGE_BUYABLE_UPGRADES.buyMax()
            }
            let ids = [11,12,13,14,15,21,22,23,24,25]
            ids.forEach(id => {
                BREAKPRESTIGE_SINGLE_UPGRADES.buy(id)
            })
        }
    },
    8: { //auto fortune upgs
        id: 8,
        consumation: 4, 
        rom_req: 1,
        activated() { return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked },
        finished_work() { return false },
        work() { 
            if (this.finished_work()) return 0;
            let ids = [11,12,13,21,22,23,31,32,33]
            ids.forEach(id => {
                FORTUNE_SINGLE_UPGRADES.buy(id)
            })
            while (player.supercrystal.currency >= FORTUNE_BUYABLE_UPGRADES[2].cost()) {
                FORTUNE_BUYABLE_UPGRADES.buy(2)
            }
            while (player.supercrystal.currency >= FORTUNE_BUYABLE_UPGRADES[3].cost()) {
                FORTUNE_BUYABLE_UPGRADES.buy(3)
            }
            while (player.supercrystal.currency >= FORTUNE_BUYABLE_UPGRADES[1].cost()) {
                FORTUNE_BUYABLE_UPGRADES.buy(1)
            }
        }
    },
    9: { //auto overdrive
        id: 9,
        consumation: 4, 
        rom_req: 1,
        activated() { return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked },
        after_work() { 
            for (let i = 1; i <= 3; i++) {
                const t = `type${i}`;
                if (player.overdrive.active?.[t]) {
                    OVERDRIVE.toggle(t);
                }
            }
        },
        finished_work() { 
            return Object.keys(OVERDRIVE.types).every(t => {
                const isUnlocked = OVERDRIVE.types[t].unl();
                return !isUnlocked || player.overdrive.active?.[t];
            }); },
        work() { 
            if (this.finished_work()) return;

            // Включаем каждый разблокированный тип, если он еще выключен
            for (let i = 1; i <= 3; i++) {
                const t = `type${i}`;
                if (OVERDRIVE.types[t].unl() && !player.overdrive.active?.[t]) {
                    OVERDRIVE.toggle(t);
                }
            }
        }
    },
    10: { //auto supercrystal gen
        id: 10,
        consumation: 6, 
        rom_req: 1,
        activated() { 
            return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked;
        },
        after_work() { 
            SUPERCRYSTAL_BAR.stop();
        },
        finished_work() { 
            return false; 
        },
        work() { 
            SUPERCRYSTAL_BAR.start(); 
        }
    },
    11: { //auto balance upgs
        id: 11,
        consumation: 6, 
        rom_req: 2,
        activated() { return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked },
        finished_work() { return false },
        work() { 
            if (this.finished_work()) return 0;
            let ids = [11,12,13,21,22,23,31,32,33]
            ids.forEach(id => {
                BALANCE_SINGLE_UPGRADES.buy(id)
            })
            BALANCE_BUYABLE_UPGRADES.buyMax()
        }
    },
    12: { //auto balance upgs
        id: 12,
        consumation: 7, 
        rom_req: 2,
        activated() { return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked },
        finished_work(x = player.balance.coins.plus, y = player.balance.coins.minus, p = player.automation.mechanism_conditions[12].preset) { 
            let array = this.current_preset()
            return x >= array[0] && y >= array[1]
            },
        work() { 
            if (this.finished_work()) return 0;

            //buy plus coins
            for (let i = player.balance.coins.plus; i < this.current_preset()[0]; i++) {
                exchangeFortuneTokensToBalance('plus')
            }
            //buy minus coins
            for (let i = player.balance.coins.minus; i < this.current_preset()[1]; i++) {
                exchangeFortuneTokensToBalance('minus')
            }
        },
        switch() {
            let preset = player.automation.mechanism_conditions[12].preset 
            player.automation.mechanism_conditions[12].preset = preset % 3 + 1
            preset = player.automation.mechanism_conditions[12].preset 

            document.getElementById('autoBPCInput').value = this.current_preset()[0]
            document.getElementById('autoBMCInput').value = this.current_preset()[1]
            player.automation.mechanism_conditions[12].cppxp_diff = player.automation.mechanism_conditions[12].change_preset_per_x_prestiges
        },
        current_preset() {
            let preset = player.automation.mechanism_conditions[12].preset 
            return player.automation.mechanism_conditions[12].presets[preset]
        }
    },
    13: { //auto balance upgs
        id: 13,
        consumation: 6, 
        rom_req: 2,
        activated() { return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked },
        finished_work(x = player.fortune.spent_tokens, p = player.automation.mechanism_conditions[13].tokens) { 
            return x >= p
            },
        work(x = player.fortune.spent_tokens, p = player.automation.mechanism_conditions[13].tokens) { 
            if (this.finished_work()) return 0;

            //buy plus coins
            for (let i = x; i < p; i++) {
                FORTUNE_BOOSTS.activateTheBoost()
            }
        },
    },
    14: { //auto minerals
        id: 14,
        consumation: 8, 
        rom_req: 3,
        activated() { return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked },
        finished_work(x = player.minerals) { 
            //массив с количеством требуемых попыток
            let buy_array = this.current_preset().amount_to_buy
            //массив с порядком и указанными только теми минералами КОТОРЫЕ НАДО КУПИТЬ. А также пустой массив с минералами которые мы уже купили полностью
            let order_array = this.current_preset().order, completed_array = []
            //цикл в котором мы сравниваем купили ли больше или равно от того сколько нужно
            //если да то пушим айди минерала в пустой массив
            order_array.forEach(mineral => {
                if (x[order_array] >= buy_array[order_array]) completed_array.push(order_array)
            });
            //сравниваем массивы (функция такая), если ВЫПОЛНЕННЫЙ порядок совпадает с ТРЕБУЕМЫМ то возвращаем тру (однако могут возникнуть трудности так как порядок разным может быть, стоит учесть, но вроде как всё нормально должно быть)
            return isEqualArray(completed_array, order_array) 
            },
        work() { 
            if (this.finished_work()) return 0;

            //массив с количеством требуемых попыток покупки, короче говоря СКОЛЬКО НАМ НУЖНО КУПИТЬ
            let buy_array = this.current_preset().amount_to_buy
            //такие же массивы и действия чтобы скипать отдельные минерады которые нам больше не нужно покупать
            let order_array = this.current_preset().order, completed_array = []
            //главный цикл, вообще имбулечка, выбираем только те минералы которые указали в порядке И ПОКУПАЕМ ИХ В ТОМ ЖЕ ПОРЯДКЕ.
            order_array.forEach(mineral => {
                //под-цикл, тут мы начинаем ОТ ТЕКУЩЕГО КОЛИЧЕСТВО и идём ДО НЕОБХОДИМОГО ДЛЯ ПОКУПКИ. По идее если количество будет равно или больше то покупать не будет, хз
                for (let j = player.minerals[mineral]; j < buy_array[mineral]; j++) {
                    //функция единичной покупки минерала ПОД ВИДОМ <mineral>, это не количество а вид минерала (1 - Опал, 2 - Топаз, ...)
                    MINERALS.buy(mineral)
                }
            });
        },
        switch() {
            let preset = player.automation.mechanism_conditions[14].preset 
            player.automation.mechanism_conditions[14].preset = preset % 3 + 1
            preset = player.automation.mechanism_conditions[14].preset 

            document.getElementById('mineralInput1').value = this.current_preset().amount_to_buy[1]
            document.getElementById('mineralInput2').value = this.current_preset().amount_to_buy[2]
            document.getElementById('mineralInput3').value = this.current_preset().amount_to_buy[3]
            document.getElementById('mineralInput4').value = this.current_preset().amount_to_buy[4]

            loadMineralOrder()

            player.automation.mechanism_conditions[14].cppxp_diff = player.automation.mechanism_conditions[14].change_preset_per_x_prestiges
        },
        current_preset() {
            let preset = player.automation.mechanism_conditions[14].preset 
            return player.automation.mechanism_conditions[14].presets[preset]
        }
    },
    15: { //auto items
        id: 15,
        consumation: 8, 
        rom_req: 3,
        activated() { return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked },
        finished_work(x = player.shop.items.amount, y = SHOP_ITEMS.items_limit()) { 
            let buy_array = this.current_preset().amount_to_buy
            let order_array = this.current_preset().order, completed_array = []
            order_array.forEach(item => {
                if (x[order_array] >= buy_array[order_array]) completed_array.push(order_array)
            });
            return isEqualArray(completed_array, order_array) || y
            },
        work() { 
            if (this.finished_work()) return 0;

            let buy_array = this.current_preset().amount_to_buy

            let order_array = this.current_preset().order, completed_array = []
            order_array.forEach(item => {
                if (SHOP_ITEMS.items_limit()) return 0
                for (let j = player.shop.items.amount[item]; j < buy_array[item]; j++) {
                    SHOP_ITEMS.buy(item)
                }
                for (let j = player.shop.items.used[item]; j < buy_array[item]; j++) {
                    SHOP_ITEMS[item].useItem(true)
                }
            });
        },
        switch() {
            let preset = player.automation.mechanism_conditions[15].preset 
            player.automation.mechanism_conditions[15].preset = preset % 3 + 1
            preset = player.automation.mechanism_conditions[15].preset 

            document.getElementById('itemInput1').value = this.current_preset().amount_to_buy[1]
            document.getElementById('itemInput2').value = this.current_preset().amount_to_buy[2]
            document.getElementById('itemInput3').value = this.current_preset().amount_to_buy[3]
            document.getElementById('itemInput4').value = this.current_preset().amount_to_buy[4]
            document.getElementById('itemInput5').value = this.current_preset().amount_to_buy[5]
            document.getElementById('itemInput6').value = this.current_preset().amount_to_buy[6]

            loadMineralOrder()

            player.automation.mechanism_conditions[15].cppxp_diff = player.automation.mechanism_conditions[15].change_preset_per_x_prestiges
        },
        current_preset() {
            let preset = player.automation.mechanism_conditions[15].preset 
            return player.automation.mechanism_conditions[15].presets[preset]
        }
    },
    16: { //auto PCs
        id: 16,
        consumation: 10, 
        rom_req: 3,
        activated() { return document.getElementsByClassName('automechanismCheckbox')[this.id-1].checked },
        finished_work(x = player.prestige.challenge.completed.length) { 
            return x == 8
            },
        work(x = player.coin.this_reflash_currency, y = player.prestige.challenge.completed.length) { 
            if (this.finished_work()) return 0;

            cost = 1e200 * Math.pow(1e10, y)
            //buy plus coins
            if (x.gte(cost) && y != 8) {
                player.prestige.challenge.completed.push(y+1)
                updateTimeObject(player.prestige.challenge.time[y+1], 0.05)
            }
            return cost
        },
    },
};



