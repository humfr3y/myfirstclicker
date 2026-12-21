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
            // array: document.getElementsByClassName('temporaryTreasure'),
            // checkDisable() { 
            //     Array.from(this.array).forEach(element => {
            //         element.classList.add('disabled');
            //     }); 
            // }
        },
        remembrance: {
            1: { // Remembrance (Q37)
                permanent: {
                    base: 0.01,
                    effect(x = player.treasure.remembrance[1].amount) {
                        return 1 + this.base * x;
                    }
                },
                temporary: {
                    base: 0.1,
                    effect(x = player.treasure.remembrance[1].amount) {
                        if (!player.event.remembrance.activated) return 1;
                        return 1 + this.base * x;
                    }
                }
            },
            2: { // Digital God (Q45)
                permanent: {
                    base: 0.01,
                    effect(x = player.treasure.remembrance[2].amount) {
                        return 1 + this.base * x;
                    }
                },
                temporary: {
                    base: 0.1,
                    effect(x = player.treasure.remembrance[2].amount) {
                        if (!player.event.remembrance.activated) return 1;
                        return 1 + this.base * x;
                    }
                }
            },
            3: { // Revolution (Q50)
                permanent: {
                    base: 0.01,
                    effect(x = player.treasure.remembrance[3].amount) {
                        return 1 + this.base * x;
                    }
                },
                temporary: {
                    base: 0.1,
                    effect(x = player.treasure.remembrance[3].amount) {
                        if (!player.event.remembrance.activated) return 1;
                        return 1 + this.base * x;
                    }
                }
            },
            4: { // Speedometer of Past (Q66)
                permanent: {
                    base: 0.01,
                    effect(x = player.treasure.remembrance[4].amount) {
                        return 1 + this.base * x;
                    }
                },
                temporary: {
                    base: 0.1,
                    effect(x = player.treasure.remembrance[4].amount) {
                        if (!player.event.remembrance.activated) return 1;
                        return 1 + this.base * x;
                    }
                }
            },
            5: { // Soul of Snow Fox (Q70)
                permanent: {
                    base: 0.01,
                    effect(x = player.treasure.remembrance[5].amount) {
                        return 1 + this.base * x;
                    }
                },
                temporary: {
                    base: 0.1,
                    effect(x = player.treasure.remembrance[5].amount) {
                        if (!player.event.remembrance.activated) return 1;
                        return 1 + this.base * x;
                    }
                }
            },
            6: { // Orbs of Power (Q80)
                permanent: {
                    base: 0.01,
                    effect(x = player.treasure.remembrance[6].amount) {
                        return 1 + this.base * x;
                    }
                },
                temporary: {
                    base: 0.1,
                    effect(x = player.treasure.remembrance[6].amount) {
                        if (!player.event.remembrance.activated) return 1;
                        return 1 + this.base * x;
                    }
                }
            },
            7: { // Shard Trophy (Q97)
                permanent: {
                    base: 0.01,
                    effect(x = player.treasure.remembrance[7].amount) {
                        return 1 + this.base * x;
                    }
                },
                temporary: {
                    base: 0.1,
                    effect(x = player.treasure.remembrance[7].amount) {
                        if (!player.event.remembrance.activated) return 1;
                        return 1 + this.base * x;
                    }
                }
            },
            8: { // The Infinity (Q109)
                permanent: {
                    base: 0.01,
                    effect(x = player.treasure.remembrance[8].amount) {
                        return 1 + this.base * x;
                    }
                },
                temporary: {
                    base: 0.1,
                    effect(x = player.treasure.remembrance[8].amount) {
                        if (!player.event.remembrance.activated) return 1;
                        return 1 + this.base * x;
                    }
                }
            },
            9: { // The Core (Q119)
                permanent: {
                    base: 0.01,
                    effect(x = player.treasure.remembrance[9].amount) {
                        return 1 + this.base * x;
                    }
                },
                temporary: {
                    base: 0.1,
                    effect(x = player.treasure.remembrance[9].amount) {
                        if (!player.event.remembrance.activated) return 1;
                        return 1 + this.base * x;
                    }
                }
            },
            10: { // Amulet of Travel (Q130)
                permanent: {
                    base: 0.01,
                    effect(x = player.treasure.remembrance[10].amount) {
                        return 1 + this.base * x;
                    }
                },
                temporary: {
                    base: 0.1,
                    effect(x = player.treasure.remembrance[10].amount) {
                        if (!player.event.remembrance.activated) return 1;
                        return 1 + this.base * x;
                    }
                }
            }
        }
    }
}

function initEventTreasures() {
    const container = document.getElementById('eventTreasuresDiv');
    container.innerHTML = '';

    const events = [
        { key: 'digitalization', count: 5, offset: 0 },
        { key: 'remembrance', count: 10, offset: 5 }
    ];

    events.forEach(ev => {
        const treasureGroup = player.treasure[ev.key];
        if (!treasureGroup) return;

        for (let i = 1; i <= ev.count; i++) {
            if (treasureGroup[i]?.amount != 0) {
                const globalId = ev.offset + i; // digitalization: 1-5, remembrance: 6-15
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
                    <div class="temporaryTreasure">
                      <span data-i18n="eventTreasure.${globalId}.effect.temporary">Currently:</span><br>
                    </div>
                    <div class="arrow" data-popper-arrow></div>
                  </div>
                `;
                container.insertAdjacentHTML('beforeend', html);
                document.getElementById(`eventTreasure${globalId}`).style.backgroundImage =
                    `url("/game/assets/images/icons/treasure/event_treasure_${globalId}.png")`;
            }
        }
    });
}