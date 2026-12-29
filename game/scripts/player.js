let player = {
    saveName: 'Save',
    clicks: { real: 0, simulated: 0, critical: 0, prestige: 0, supercritical: 0 },
    achievements: [], achievement_rows: [], shard_achievements: [], progressBarGoals: [0], 
    umultipliers: 0, upowers: 0, uadders: 0, ureducers: 0,
    digital: {
        currency: 0, total_currency: 0, spent_currency: 0,
        upgrades: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }
    },
    coin: {
        upgrades: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        singleUpgrades: [], superUpgrades: [],
        currency: new Decimal(0), total_currency: new Decimal(0), this_reflash_currency: new Decimal(0)
    },
    supercoin: { currency: 0, total_currency: 0, spent_currency: 0, this_reflash_currency: 0 },
    hypercoin: { currency: 0, total_currency: 0, spent_currency: 0, converted_currency: 0 },
    prestige: {
        upgrades: { 1: 0 },
        singleUpgrades: [],
        break: { buyables: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, singles: [] },
        milestones: [],
        currency: 0, total_currency: 0, broken_currency: 0, resets: 0, this_reflash_currency: 0,
        prestigeTable: getPrestigeTable(),
        table_resets: 1,
        challenge: { completed: [], activated: 0, time: getChallengeTime() },
        true_resets: 0
    },
    shard: {
        upgrades: { 1: 0, 2: 0, 3: 0 }, singleUpgrades: [], currency: 0, unlockables: [],
        consumed: { click: 0, second: 0, buyables: 0, singles: 0 },
        achievements: generateEmptyObj(10, false) // 1-10 ключи со значением 0 (JS инициализирует пустые строки как 0 при мат. операциях, но лучше задать явно:
    },
    shop: {
        upgrades: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0, 13: 0, 14: 0, 15: 0, 16: 0, 17: 0, 18: 0, 19: 0 },
        hypercharges: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0, 13: 0, 14: 0, 15: 0, 16: 0, 17: 0, 18: 0, 19: 0 },
        permanentUpgrades: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0 },
        special: [],
        items: getShopItems(),
    },
    supercrystal: { upgrades: [], currency: 0, total_currency: 0, spent_currency_on_fortune_upgrades: 0, consumedShards: 0 },
    rune: { currency: 0, total_currency: 0 },
    minerals: { 1: 0, 2: 0, 3: 0, 4: 0 },
    fortune: {
        tokens: 0, total_tokens: 0, spent_tokens: 0, daily_resets: 10,
        converted: { coins: 0, crystals: 0 },
        upgrades: { buyables: { 1: 0, 2: 0, 3: 0 }, singles: [] },
        activatedBoosts: getFortuneBoosts()
    },
    balance: {
        coins: { plus: 0, minus: 0 }, total_coins: { plus: 0, minus: 0 },
        neutral: 0, scales_of_balance: 0,
        upgrades: { buyables: { 1: 0, 2: 0, 3: 0 }, singles: [] }
    },
    reflash: {
        currency: 0, total_currency: 0, resets: 0, table_resets: 0, spent_currency_on_algo: 0,
        resetTable: getReflashTable(),
        upgrades: {1: 0},
        acceleratorUpgrades: {1: 0, 2: 0, 3: 0, 4: 0, 5: 0},
        singleUpgrades: [],
        seed: 0,
        algo: [],
        presets: { 1: {ids: [], name: '1',}, 2: {ids: [], name: '2',}, 3: {ids: [], name: '3',}, 4: {ids: [], name: '4',}, 5: {ids: [], name: '5',}, 6: {ids: [], name: '6',}},
        selectedPreset: 0,
        respecTree: false,
        computer: {
            1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0
        },
        console: {
            activation: {
                break_infinity: false,
                hypercoins: false
            },
            downloaded: []
        } 
    },
    virus: {
        current: 0,
        goal: 0,
        type: 0,
        time: 0,
        level: 0,
        activated: false,
        effect: {
            multiplier: 0,
            type: 0,
            time: 0,
            status: ''
        },
        times_completed: 0
    },
    time: {
        savedTime: Date.now(), currentTime: 0,
        game: {
            total: getZeroTime(), prestige: getZeroTime(), fastestPrestige: { ...getZeroTime(), timer: 1e69 }, average: getEmptyTime(), reflash: getZeroTime(), fastestReflash: { ...getZeroTime(), timer: 1e69 },
        },
        real: {
            total: getZeroTime(), prestige: getZeroTime(), fastestPrestige: { ...getZeroTime(), timer: 1e69 }, daily: getZeroTime(), average: getEmptyTime(), reflash: getZeroTime(), fastestReflash: { ...getZeroTime(), timer: 1e69 },
        },
        next_daily: 0, umultiplier: 0, upower: 0, uadder: 0, ureducer: 0,
    },
    challenge: { completed: [], activated: 0, time: getChallengeTime() },
    tabs: { main: [], settings_sub: [], clicker_sub: [], info_sub: [], prestige_sub: [], multi_breakdown_sub: [] },
    settings: {
        currentLanguage: 'en', auto_save: true, mutedAudio: false, shake: true, shop_bulkbuy: 1, minerals_bulkbuy: 1,
        notation: 'option1',
        buy_max_activate: false, shard_buy_max_activate: false, breakprestige_buy_max_activate: false, balance_buy_max_activate: false, 
        modernization_activated: false, hypercharge_activated: false,
        loreBoolean: [], 
        dialogueBoolean: {
            2: [], 3: []
        }, 
        event: { spiritual: false, triplePower: false },
        whichPrestigeMode: 'time', autosave_interval: 30000, offline: true,
        confirmations: {
            reflash: true
        },
        version: 1201,
        musicVolume: 0.5,
        sfxVolume: 0.5
    },
    automation: {
        checkbox: { single: false, buyable: false, umultiplier: false, upower: false, prestige: false },
        setIntervals: { single: '', buyable: '', umultiplier: '', upower: '', prestige: '' },
        upgrades: { single: 0, buyable: 0, umultiplier: 0, upower: 0, prestige: 0, uadder: 0, ureducer: 0 },
        conditions: { umultiplier: 0, upower: { time: 0, x_of_umulti: 0 }, prestige: { time: 3600, coins: 1e15, prestige: 10000, crystals: 1e50 }, uadder: { time: 0, x_of_upower: 0 }, ureducer: {time: 0, x_of_uadder: 0} },
        small: {
            prestige: false
        },
        mechanism: getAutoMechanisms(),
        mechanism_conditions: {
            12: {
                preset: 1,
                presets: {
                    1: [null, null],
                    2: [null, null],
                    3: [null, null]
                },
                change_preset_per_x_prestiges: null,
                cppxp_diff: null,
            },
            13: {
                tokens: null
            },
            14: {
                preset: 1,
                presets: {
                    1: {
                        order: [],
                        amount_to_buy: {
                            1: null,
                            2: null,
                            3: null,
                            4: null
                        },
                    },
                    2: {
                        order: [],
                        amount_to_buy: {
                            1: null,
                            2: null,
                            3: null,
                            4: null
                        },
                    },
                    3: {
                        order: [],
                        amount_to_buy: {
                            1: null,
                            2: null,
                            3: null,
                            4: null
                        },
                    },
                },
                change_preset_per_x_prestiges: null,
                cppxp_diff: null,
            },
            15: {
                preset: 1,
                presets: {
                    1: {
                        order: [],
                        amount_to_buy: {
                            1: null,
                            2: null,
                            3: null,
                            4: null,
                            5: null,
                            6: null
                        },
                    },
                    2: {
                        order: [],
                        amount_to_buy: {
                            1: null,
                            2: null,
                            3: null,
                            4: null,
                            5: null,
                            6: null
                        },
                    },
                    3: {
                        order: [],
                        amount_to_buy: {
                            1: null,
                            2: null,
                            3: null,
                            4: null,
                            5: null,
                            6: null
                        },
                    },
                },
                change_preset_per_x_prestiges: null,
                cppxp_diff: null,
                respec_after_changing_preset: false,
            }
        }
    },
    achievement_conditions: {
        69: true,
        70: true,
    },
    got_daily_reward: false,
    got_export_reward: false,
    checked: {
        lore: false,
        h2p: false
    },
    secret: {
        activated_codes: [],
        activated_commands: []
    },
    overdrive: { consumed: { type1: new Decimal(0), type2: new Decimal(0), type3: 0 } },
    offline_gain: { time: '', coin: new Decimal(0), supercoin: '', crystal: '', prestige: '', shard: '', neutral: '', sob: '' },
    event: {
        digitalization: {
            activated: false,
            quests: {
                daily: {
                    progress: Array(4).fill(0),
                    completed: [],
                },
                weekly: {
                    progress: Array(5).fill(0),
                    completed: [],
                }
            },
            pass_level: 0,
            pass_points: 0,
            taken_rewards: [],
            time: {
                next_daily: 0,
                next_weekly: 0
            }
        },
        remembrance: {
            activated: false,
            stage: 0, // просто номер текущей версии (0..17) для проверки stage_req
            currency: 0,
            total_currency: 0,
            crystals: 0,
            autoEnabled: 0,
            buyables: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
            singles: [],
            activeQuests: [1, 2, 3],
            completedQuests: [],
            taken_rewards: [],
            levels: {
                coinAmount: 0,
                warningText: 0,
                upgradeButtons: 0,
                clickerButton: 0,
                settingsButtons: 0,
                language: 0,
                background: 0,
                tabButtons: 0,
                statsTab: 0,
                loadingScreen: 0,
                prestige: 0,
                supershop: 0,
                achievements: 0,
                overdrive: 0,
                saveBtn: 0,
                loadBtn: 0,
                changelogBtn: 0,
                newUpgrade3: 0,
                font: 0,
                autosaveBtn: 0,
                singleUpgrades3: 0,
                disabledHover: 0,
                hardResetBtn: 0,
                automation: 0,
                fortune: 0,
                buyMax: 0,
                buyablesRev: 0,
                singlesRev: 0,
                utils: 0
            }
        }
    },
    treasure: {
        digitalization: {
            1: {
                amount: 0,
                date: ''
            },
            2: {
                amount: 0,
                date: ''
            },
            3: {
                amount: 0,
                date: ''
            },
            4: {
                amount: 0,
                date: ''
            },
            5: {
                amount: 0,
                date: ''
            },
        },
        remembrance: {
            1: { amount: 0, date: '' },
            2: { amount: 0, date: '' },
            3: { amount: 0, date: '' },
            4: { amount: 0, date: '' },
            5: { amount: 0, date: '' },
            6: { amount: 0, date: '' },
            7: { amount: 0, date: '' },
            8: { amount: 0, date: '' },
            9: { amount: 0, date: '' },
            10: { amount: 0, date: '' }
        }
    },
    cosmetics: {
        fonts: {
            styles: ['option1', 'option2', 'option3', 'option4', 'option5', 'option6', 'option7', 'option8', 'option9', 'option10', 'option11', 'option12', 'option13'],
            current: 'option1'
        },
        progressBars: {
            styles: ['option1', 'option2', 'option3', 'option4', 'option5', 'option6'],
            current: 'option1'
        },
        themes: {
            styles: ['option1'],
            current: 'option1'
        },
        coins: {
            styles: ['option1'],
            current: 'option1'
        },
        backgrounds: {
            styles: ['option1'],
            current: 'option1'
        },
    }
};

for (let i = 1; i <= 10; i++) player.shard.achievements[i] = 0;