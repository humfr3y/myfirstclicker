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
    }
}

function initEventTreasures() {
    const container = document.getElementById('eventTreasuresDiv'); 
    container.innerHTML = '';

    for (let i = 1; i <= 5; i++) {
        if (player.treasure.digitalization[i].amount != 0) {
            const html = `
              <div class="eventTreasureContainer" onclick="openWindow('treasureDetails', true, ${i})">
                <div id="eventTreasure${i}" class="treasure eventTreasure"></div>
                <div class="containerTitle text average">
                  <span class="eventTreasureName" data-i18n="eventTreasure.${i}.name">Прыжок веры</span>
                </div>
              </div>
              <div id="tooltip-eventTreasure${i}" class="tooltip" role="tooltip">
                <ut data-i18n="eventTreasure.${i}.name">Activity 2.0</ut><br>
                <span data-i18n="eventTreasure.${i}.effect.permanent">Currently:</span><br>
                <div class="temporaryTreasure">
                  <span data-i18n="eventTreasure.${i}.effect.temporary">Currently:</span><br>
                </div>
                <div class="arrow" data-popper-arrow></div>
              </div>
            `;
            container.insertAdjacentHTML('beforeend', html);
            document.getElementById(`eventTreasure${i}`).style.backgroundImage = `url("/game/assets/images/icons/treasure/event_treasure_${i}.png")`
        }
    }
}