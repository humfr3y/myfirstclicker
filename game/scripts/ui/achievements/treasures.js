const TREASURES = {
    global: {},
    event: {
        digitalization: {
            1: {
                permanent: {
                    base: 0.01,
                    effect(x=player.treasure.digitalization[1].amount) {
                        return 1+this.base*x
                    }
                },
                temporary: {
                    base: 0.1,
                    effect(x=player.treasure.digitalization[1].amount) {
                        if (!player.event.digitalization.activated) return 1
                        return 1+this.base*x
                    }
                }
            },
            2: {//perm - coin, temp - supercoin chance
                permanent: {
                    base: 0.01,
                    effect(x=player.treasure.digitalization[2].amount) {
                        return 1+this.base*x
                    }
                },
                temporary: {
                    base: 0.05,
                    effect(x=player.treasure.digitalization[2].amount) {
                        if (!player.event.digitalization.activated) return 1
                        return 1+this.base*x
                    }
                }
            },
            3: { //perm - multi, temp - addi to supercoin chance
                permanent: {
                    base: 0.01,
                    effect(x=player.treasure.digitalization[3].amount) {
                        return 1+this.base*x
                    }
                },
                temporary: {
                    base: 0.1,
                    effect(x=player.treasure.digitalization[3].amount) {
                        if (!player.event.digitalization.activated) return 0
                        return this.base*x
                    }
                }
            },
            4: { //crystals
                permanent: {
                    base: 0.01,
                    effect(x=player.treasure.digitalization[4].amount) {
                        return 1+this.base*x
                    }
                },
                temporary: {
                    base: 0.1,
                    effect(x=player.treasure.digitalization[4].amount) {
                        if (!player.event.digitalization.activated) return 1
                        return 1+this.base*x
                    }
                }
            },
            5: { //coin, crystal, shards, bits
                permanent: {
                    base: 0.01,
                    effect(x=player.treasure.digitalization[5].amount) {
                        return 1+this.base*x
                    }
                },
                temporary: {
                    base: 0.05,
                    effect(x=player.treasure.digitalization[5].amount) {
                        if (!player.event.digitalization.activated) return 1
                        return 1+this.base*x
                    }
                }
            },
        },
        remembrance: {
            1: { 
                permanent: {
                    base: 0.005,
                    effect(x = player.treasure.remembrance[1].amount) {
                        return 1 + this.base * x;
                    }
                },
                temporary: {
                    base: 0.005,
                    effect(x = player.treasure.remembrance[1].amount) {
                        if (!player.event.remembrance.activated) return 1;
                        return 1 + this.base * x;
                    }
                }
            },
            2: {
                permanent: {
                    base: 0.005,
                    effect(x = player.treasure.remembrance[2].amount) {
                        return 1 + this.base * x;
                    }
                },
                temporary: {
                    base: 0.05,
                    effect(x = player.treasure.remembrance[2].amount) {
                        if (!player.event.remembrance.activated) return 1;
                        return 1 + this.base * x;
                    }
                }
            },
            3: { 
                permanent: {
                    base: 1,
                    effect(x = player.treasure.remembrance[3].amount) {
                        return this.base * x;
                    }
                },
                temporary: {
                    base: 1,
                    effect(x = player.treasure.remembrance[3].amount) {
                        if (!player.event.remembrance.activated) return 1;
                        return this.base * x;
                    }
                }
            },
            4: { 
                permanent: {
                    base: 5,
                    effect(x = player.treasure.remembrance[4].amount) {
                        return this.base * x;
                    }
                },
                temporary: {
                    base: 0.2,
                    effect(x = player.treasure.remembrance[4].amount) {
                        if (!player.event.remembrance.activated) return 1;
                        return 1 + this.base * x;
                    }
                }
            },
            5: { 
                permanent: {
                    base: 0.01,
                    effect(x = player.treasure.remembrance[5].amount) {
                        return 1 + this.base * x;
                    }
                },
                temporary: {
                    base: 0.025,
                    effect(x = player.treasure.remembrance[5].amount) {
                        if (!player.event.remembrance.activated) return 1;
                        return 1 + this.base * x;
                    }
                }
            },
        },
        array: document.getElementsByClassName('temporaryTreasure'),
        checkDisable() {
            Array.from(this.array).forEach(element => {
                const eventName = element.dataset.event;
                const isActive = player.event[eventName]?.activated;
                element.classList.toggle('disabled', !isActive);
            });
        }
    }
}

function initEventTreasures() {
    const container = document.getElementById('eventTreasuresDiv');
    container.innerHTML = '';

    const events = [
        { key: 'digitalization', count: 5, offset: 0 },
        { key: 'remembrance', count: 5, offset: 5 }
    ];

    events.forEach(ev => {
        const treasureGroup = player.treasure[ev.key];
        if (!treasureGroup) return;

        for (let i = 1; i <= ev.count; i++) {
            if (treasureGroup[i]?.amount != 0) {
                const globalId = ev.offset + i; // digitalization: 1-5, remembrance: 6-10
                const html = `
                  <div class="eventTreasureContainer" onclick="openWindow('treasureDetails', true, ${globalId})">
                    <div id="eventTreasure${globalId}" class="treasure eventTreasure"></div>
                    <div class="containerTitle text average">
                      <span class="eventTreasureName" data-i18n="eventTreasure.${globalId}.name"></span>
                    </div>
                  </div>
                  <div id="tooltip-eventTreasure${globalId}" class="tooltip" role="tooltip">
                    <ut data-i18n="eventTreasure.${globalId}.name"></ut><br>
                    <span data-i18n="eventTreasure.${globalId}.effect.permanent">Currently:</span><br>
                    <div class="temporaryTreasure" data-event="${ev.key}">
                        <span data-i18n="eventTreasure.${globalId}.effect.temporary">Currently:</span><br>
                    </div>
                    <div class="arrow" data-popper-arrow></div>
                  </div>
                `;
                container.insertAdjacentHTML('beforeend', html);
                document.getElementById(`eventTreasure${globalId}`).style.backgroundImage =
                    `url("./assets/images/icons/treasure/event_treasure_${globalId}.png")`;
            }
        }
    });
    TREASURES.event.checkDisable()
}