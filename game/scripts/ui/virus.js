const VIRUS = {
    check() {
        if (player.virus.activated) return 0

        let chance = 24000*SHOP_PERMANENT_UPGRADES[7].effect()/SHOP_BUYABLE_UPGRADES[15].effect()
        let maxChance = Math.round(chance)
        let randomNum = randomNumber(0, maxChance)

        if (randomNum == maxChance) this.activate()
    },
    activate() {
        document.getElementById('additionalVirusWindow').style.display = 'block'
        document.getElementById('virusWindow').style.display = 'block'

        player.virus.type = this.current_type()
        player.virus.level = this[player.virus.type].current_level.req()
        player.virus.goal = this[player.virus.type].req(player.virus.level) / SHOP_PERMANENT_UPGRADES[7].effect()
        player.virus.time = 60
        player.virus.activated = true
    },
    check_goal() {
        if (!player.virus.activated) return 0
        if (player.virus.current >= player.virus.goal) {
            this.win()
            this.finish()
        }
        else if (player.virus.time < 0) {
            this.lose()
            this.finish()
        }
    },
    finish() {
        document.getElementById('additionalVirusWindow').style.display = 'none'
        document.getElementById('virusWindow').style.display = 'none'

        player.virus.effect.multiplier = this.multiplier_calc()
        player.virus.effect.type = player.virus.type
        player.virus.effect.time = 300

        player.virus.activated = false
        player.virus.current = 0
        player.virus.time = 0
        player.virus.goal = 0
        player.virus.level = 0
        player.virus.type = 0
    },
    win() {
        player.virus.effect.status = 'buff'
        player.virus.times_completed++
        if (player.virus.times_completed >= 10 && !ACHS.has(62)) {
            ACHS.unl(62)
            player.cosmetics.progressBars.styles.push('option8')
        }
    },
    lose() {
        player.virus.effect.status = 'debuff'
    },
    multiplier_calc(x=player.virus.type, y=player.virus.level) {
        let effect = 0
        switch (x) {
            case 1: //монеты в секунду и нажатия вне софткапа
                effect = Math.pow(15, y) * SHOP_BUYABLE_UPGRADES[15].hyper_effect()
                break;
            case 2: //кристаллы за сброс вне софткапа
                effect = Math.pow(4, y) * SHOP_BUYABLE_UPGRADES[15].hyper_effect()
                break;
            case 3: //доход осколков
                effect = Math.pow(5, y) * SHOP_BUYABLE_UPGRADES[15].hyper_effect()
                break;
            case 4: //шанс супермонет
                effect = 1+0.2*y * SHOP_BUYABLE_UPGRADES[15].hyper_effect()
                break;
            case 5: //увеличивает эффект всех достижений осколков
                effect = 1+0.15*y * SHOP_BUYABLE_UPGRADES[15].hyper_effect()
                break;
            case 6: //доход нейтрали
                effect = Math.pow(1.35, y) * SHOP_BUYABLE_UPGRADES[15].hyper_effect()
                break;
            case 7:
                effect = Math.pow(10, y) * SHOP_BUYABLE_UPGRADES[15].hyper_effect()
                break;
            default:
                break;
        }
        return effect
    },
    current_type() {
        let type_array = []
        for (let i = 1; i <= 7; i++) {
            if (this[i].current_level.req() != 0) {
                type_array.push(i)
            }
        }
        const randomIndex = Math.floor(Math.random() * type_array.length);
        return type_array[randomIndex];
    },
    update() {
        if (!player.virus.activated) return 0
        
        let current = player.virus.current;
        let required = player.virus.goal;
        
        let width = 0;
        let ratio = 0;
        
        width = (current / required) * 100;
        ratio = width;

        width = Math.min(Math.max(width, 0), 100);
        ratio = Math.min(Math.max(ratio, 0), 100);
        
        document.getElementById('virus-progressbar').style.width = width + "%";
    },
    ratio() {
        if (!player.virus.activated) return 0

        let current = player.virus.current;
        let required = player.virus.goal;

        return (current / required) * 100;
    },
    1: { //coin clicks
        req(x=this.current_level.req()) {
            let base = 100, multiplier = 1+0.5*(x-1)
            return base*multiplier
        },
        current_level: {
            req(x=player.coin.this_reflash_currency){
                let level_array = []
                    switch (true) {
                        case x > 1e200:
                            level_array.push(5);
                        case x > 1e150:
                            level_array.push(4);
                        case x > 1e100:
                            level_array.push(3);
                        case x > 1e50:
                            level_array.push(2);
                        case x > 0:
                            level_array.push(1);
                            break;
                    }
                    const randomIndex = Math.floor(Math.random() * level_array.length);
                    return level_array[randomIndex];
                }

        },
    },
    2: { //prestige resets
        req(x=this.current_level.req()) {
            let base = 100, multiplier = 1+0.75*(x-1)
            return base*multiplier
        },
        current_level: {
            req(x=player.prestige.this_reflash_currency){
                let level_array = []
                    switch (true) {
                        case x.gt(1e50):
                            level_array.push(4);
                        case x.gt(1e30):
                            level_array.push(3);
                        case x.gt(1e15):
                            level_array.push(2);
                        case x.gt(1e6):
                            level_array.push(1);
                            break;
                    }
                    const randomIndex = Math.floor(Math.random() * level_array.length);
                    return level_array == false ? 0 : level_array[randomIndex];
                }

        },
    },
    3: { //crystal breaks
        req(x=this.current_level.req()) {
            let base = 10, multiplier = 1+0.75*(x-1)
            return base*multiplier
        },
        current_level: {
            req(x=player.shard.currency){
                let level_array = []
                    switch (true) {
                        case x > 1e100:
                            level_array.push(3);
                        case x > 1e50:
                            level_array.push(2);
                        case x > 1e15:
                            level_array.push(1);
                            break;
                    }
                    const randomIndex = Math.floor(Math.random() * level_array.length);
                    return level_array == false ? 0 : level_array[randomIndex];
                }

        },
    },
    4: { //spent supercoins
        req(x=this.current_level.req()) {
            let base = 1000, multiplier = x
            return base*multiplier
        },
        current_level: {
            req(x=player.supercoin.this_reflash_currency){
                let level_array = []
                    switch (true) {
                        case x > 100000:
                            level_array.push(3);
                        case x > 50000:
                            level_array.push(2);
                        case x > 10000:
                            level_array.push(1);
                            break;
                    }
                    const randomIndex = Math.floor(Math.random() * level_array.length);
                    return level_array == false ? 0 : level_array[randomIndex];
                }

        },
    },
    5: { //spent supercrystals
        req(x=this.current_level.req()) {
            let base = 30, multiplier = x
            return base*multiplier
        },
        current_level: {
            req(x=player.supercrystal.total_currency){
                let level_array = []
                    switch (true) {
                        case x > 50:
                            level_array.push(3);
                        case x > 25:
                            level_array.push(2);
                        case x > 10:
                            level_array.push(1);
                            break;
                    }
                    const randomIndex = Math.floor(Math.random() * level_array.length);
                    return level_array == false ? 0 : level_array[randomIndex];
                }

        },
    },
    6: { //spent fortune tokens
        req(x=this.current_level.req()) {
            let base = 25, multiplier = x
            return base*multiplier
        },
        current_level: {
            req(x=player.fortune.total_tokens){
                let level_array = []
                    switch (true) {
                        case x > 10:
                            level_array.push(2);
                        case x > 5:
                            level_array.push(1);
                            break;
                    }
                    const randomIndex = Math.floor(Math.random() * level_array.length);
                    return level_array == false ? 0 : level_array[randomIndex];
                }

        },
    },
    7: { //completed challenges
        req(x=this.current_level.req()) {
            let base = 50, multiplier = x
            return base*multiplier
        },
        current_level: {
            req(x=player.coin.this_reflash_currency){
                let level_array = []
                    switch (true) {
                        case x > 1e220:
                            level_array.push(2);
                        case x > 1e150:
                            level_array.push(1);
                            break;
                    }
                    const randomIndex = Math.floor(Math.random() * level_array.length);
                    return level_array == false ? 0 : level_array[randomIndex];
                }

        },
    },
}

/**
 * Функция проверяет активен ли вирус и является ли вирус N порядка
 * @param {Number} number - Номер порядка вируса.
 * @returns Активен ли вирус данного порядка или нет.
 */
function checkActiveVirus(number) {
    return player.virus.activated && player.virus.type === number
}

/**
 * Проверяет активный ли буст вируса данного порядка
 * @param {Number} number - Номер порядка вируса.
 * @returns Активен ли бонус вируса данного порядка или нет.
 */
function checkVirusBoost(number) {
    const v = player.virus.effect
    return v.type === number && v.time > 0
}

/**
 * Возвращает множитель вируса данного порядка если он активен.
 * @param {Number} number - Номер порядка вируса.
 * @returns Если статус эффекта - бафф, то умножает доход, иначе - снижает (если что n * 1/10 == n/10)
 */
function virusBoost(number) {
    if (!checkVirusBoost(number)) return 1;
    const v = player.virus.effect
    return v.status === 'buff' ? v.multiplier : 1 / v.multiplier
}