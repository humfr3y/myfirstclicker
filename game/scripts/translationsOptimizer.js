const TabManager = { //selectTab
    currentMainTab: 'mainTab',
    currentSubTab: 'coinsTab',

    lastSubTabs: {
        mainTab: 'coinsTab',
        prestigeTab: 'upgradesTab',
        infoTab: 'statisticsTab',
        settingsTab: 'settingsSaveTab',
        achTab: 'achsTab',
        challengeTab: 'challengeCoinTab',
        shopTab: 'supershopTab',
        eventTab: null,
        reflashTab: 'reflashUpgradesTab'
    },

    subTabsMap: {
        mainTab: ['coinsTab', 'overdriveTab'],
        prestigeTab: ['upgradesTab', 'milestonesTab', 'automationTab', 'shardsTab', 'superCrystalsTab', 'mineralsTab', 'breakPrestigeTab', 'fortuneTab', 'balanceTab'],
        infoTab: ['aboutGameTab', 'statisticsTab', 'multipliersTab', 'challengesTimeTab', 'recentPrestigesTab', 'softcapsTab'],
        settingsTab: ['settingsSaveTab', 'settingsGraphicTab', 'settingsOtherTab', 'settingsCosmeticsTab'],
        achTab: ['achsTab', 'shardAchsTab', 'treasureTab'],
        challengeTab: ['challengeCoinTab', 'challengePrestigeTab'],
        shopTab: ['digitalshopTab', 'supershopTab', 'hypershopTab'],
        eventTab: [],
        reflashTab: ['reflashUpgradesTab', 'acceleratorTab', 'algorithmTab', 'computerTab', 'autoMechanismsTab', 'consoleTab'],
    },

    cache: {
        mainElements: {},
        subElements: {},
        sidePanels: {
            main: null,
            break: null,
            shards: null,
            balance: null
        }
    },

    init() {
        const settings = document.getElementsByClassName('mainSettings');
        if (settings.length >= 4) {
            this.cache.sidePanels.main = settings[0];
            this.cache.sidePanels.break = settings[1];
            this.cache.sidePanels.shards = settings[2];
            this.cache.sidePanels.balance = settings[3];
        }

        Object.keys(this.subTabsMap).forEach(id => {
            const el = document.getElementById(id);
            if (el) this.cache.mainElements[id] = el;
        });

        Object.values(this.subTabsMap).flat().forEach(id => {
            const el = document.getElementById(id);
            if (el) this.cache.subElements[id] = el;
        });
    },

    selectMainTab(targetId, isFlex = false) {
        if (!targetId || targetId === this.currentMainTab) return;

        const prevEl = this.cache.mainElements[this.currentMainTab];
        const nextEl = this.cache.mainElements[targetId] || document.getElementById(targetId);

        if (prevEl) prevEl.style.display = 'none';
        if (nextEl) nextEl.style.display = isFlex ? 'flex' : 'block';

        this.currentMainTab = targetId;

        const rememberedSubId = this.lastSubTabs[targetId] || (this.subTabsMap[targetId]?.[0] ?? null);

        if (rememberedSubId) {
            if (this.currentSubTab && this.currentSubTab !== rememberedSubId) {
                const prevSubEl = this.cache.subElements[this.currentSubTab];
                if (prevSubEl) prevSubEl.style.display = 'none';
            }

            const nextSubEl = this.cache.subElements[rememberedSubId] || document.getElementById(rememberedSubId);
            if (nextSubEl) nextSubEl.style.display = 'flex'; //

            this.currentSubTab = rememberedSubId;
        } else {
            if (this.currentSubTab) {
                const prevSubEl = this.cache.subElements[this.currentSubTab];
                if (prevSubEl) prevSubEl.style.display = 'none';
            }
            this.currentSubTab = null;
        }

        this.updateSidePanels();

        window.dispatchEvent(new CustomEvent('game:tab-change', {
            detail: { mainTab: this.currentMainTab, subTab: this.currentSubTab }
        }));
    },

    selectSubTab(targetId, isFlex = false) {
        if (!targetId || targetId === this.currentSubTab) return;

        const prevEl = this.cache.subElements[this.currentSubTab];
        const nextEl = this.cache.subElements[targetId] || document.getElementById(targetId);

        if (prevEl) prevEl.style.display = 'none';
        if (nextEl) nextEl.style.display = isFlex ? 'flex' : 'block';

        this.currentSubTab = targetId;

        if (this.currentMainTab) {
            this.lastSubTabs[this.currentMainTab] = targetId;
        }

        if (targetId === 'reflashTreeTab' || targetId === 'acceleratorTab') {
            requestAnimationFrame(() => {
                if (typeof drawTreeLines === 'function') drawTreeLines();
            });
        }

        this.updateSidePanels();

        window.dispatchEvent(new CustomEvent('game:tab-change', {
            detail: { mainTab: this.currentMainTab, subTab: this.currentSubTab }
        }));
    },

    updateSidePanels() {
        const { sidePanels } = this.cache;
        const main = this.currentMainTab;
        const sub = this.currentSubTab;

        if (sidePanels.main) {
            sidePanels.main.style.display = (main === 'mainTab' || sub === 'coinsTab') ? 'flex' : 'none';
        }
        if (sidePanels.break) {
            sidePanels.break.style.display = (main === 'prestigeTab' && sub === 'breakPrestigeTab') ? 'flex' : 'none';
        }
        if (sidePanels.shards) {
            sidePanels.shards.style.display = (main === 'prestigeTab' && sub === 'shardsTab') ? 'flex' : 'none';
        }
        if (sidePanels.balance) {
            sidePanels.balance.style.display = (main === 'prestigeTab' && sub === 'balanceTab') ? 'flex' : 'none';
        }
    },

    isTabActive(tabId) {
        return this.currentMainTab === tabId || this.currentSubTab === tabId;
    }
};