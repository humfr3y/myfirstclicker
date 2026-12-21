
const TALK_CLASSES = {
  3: 'evil',
  4: 'fortune_text',
  5: 'fortune_text'
};

const TALK_CONDITIONS = {
  1: { 
    2: () => player.prestige.resets >= 1 || player.reflash.resets >= 1,
    3: () => BREAKPRESTIGE_SINGLE_UPGRADES.checkAmount(25) || player.reflash.resets >= 1,
    4: () => player.fortune.total_tokens >= 1 || player.reflash.resets >= 1,
    5: () => player.reflash.resets >= 1
  }
};

const DialogueSystem = {
  timer: null,
  isTyping: false,
  isLast: false,
  activeChar: null,
  activeStage: null,

  typeEffect(element, fullText, speed = 18) {
    if (this.timer) clearTimeout(this.timer);

    element.innerHTML = "";
    this.isTyping = true;
    let i = 0;

    const tick = () => {
      if (i < fullText.length) {
        element.innerHTML += fullText.charAt(i);
        i++;
        this.timer = setTimeout(tick, speed);
      } else {
        this.isTyping = false;
        this.timer = null;
      }
    };
    tick();
  },

  progress: {}, // вместо text.talk[char].progress

  getTalk(charId, stageId = null) {
    const charData = i18next.t(`talk.${charId}`, { returnObjects: true });
    if (!charData || typeof charData !== 'object') return { text: "...", isLast: true };

    const displayElement = document.getElementById('dialogueTextSpan');
    displayElement.classList.remove(...Object.values(TALK_CLASSES));
    if (TALK_CLASSES[charId]) {
      displayElement.classList.add(TALK_CLASSES[charId]);
    }

    // Режим случайной реплики (как при клике по Mr. Super)
    if (stageId === null) {
      const allAvailable = [];
      for (const [key, replies] of Object.entries(charData)) {
        if (key === 'name' || !Array.isArray(replies)) continue; // Пропускаем поле "name"
        const cond = TALK_CONDITIONS[charId]?.[key];
        if (!cond || cond()) {
          allAvailable.push(...replies);
        }
      }
      const line = allAvailable.length > 0
        ? allAvailable[Math.floor(Math.random() * allAvailable.length)]
        : "...";
      return { text: line, isLast: true };
    }

    // Режим конкретной сюжетной ветки по порядку (читаем напрямую charData[stageId])
    const replies = charData[stageId];
    const cond = TALK_CONDITIONS[charId]?.[stageId];
    if (!Array.isArray(replies) || replies.length === 0 || (cond && !cond())) {
      return { text: "...", isLast: true };
    }

    const key = `${charId}_${stageId}`;
    const currentIdx = this.progress[key] || 0;
    const line = replies[currentIdx];
    const nextIdx = (currentIdx + 1) % replies.length;

    this.progress[key] = nextIdx;
    return { text: line, isLast: nextIdx === 0 };
  },

  next() {
    const displayElement = document.getElementById('dialogueTextSpan');
    if (!displayElement) return;

    // 1. Если текст еще печатается — сразу выводим целиком
    if (this.isTyping) {
      if (this.timer) clearTimeout(this.timer);
      displayElement.innerHTML = displayElement.dataset.fullText || "";
      this.isTyping = false;
      return;
    }

    // 2. Если это была последняя реплика — закрываем окно
    if (this.isLast) {
      hideDialogueWindow();
      DIALOGUES.checkAdditional()
      return;
    }

    // 3. Иначе запускаем следующую реплику
    this.step();
  },

  step() {
    const displayElement = document.getElementById('dialogueTextSpan');
    const result = this.getTalk(this.activeChar, this.activeStage);

    this.isLast = result.isLast;
    displayElement.dataset.fullText = result.text;
    this.typeEffect(displayElement, result.text);
  },

  skip() {
    // 1. Останавливаем анимацию печати
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.isTyping = false;
    this.isLast = true;

    // 2. Сбрасываем прогресс текущего стейджа в начало
    if (this.activeChar !== null && this.activeStage !== null) {
      this.progress[`${this.activeChar}_${this.activeStage}`] = 0;
    }

    // 3. Закрываем окно и запускаем цепочку следующих диалогов, если она есть
    hideDialogueWindow();
    DIALOGUES.checkAdditional();
  },
};

/**
 * Функция вывода окна диалога
 * @param {number} character - идентификатор персонажа (на этом базируются все реплики)
 * @param {number} stage - состояние, если null то будут показывается вообще все реплики character, иначе лишь определенный массив от и до по порядку. Массив хранится в text.talk[character].stages[stage]
 * @param {string} mainImageId - картинка персонажа, пока всё затемняется, светлой остаётся только она
 * @returns 
 */
function openDialogueWindow(character, stage = null, mainImageId = null) {
  const win = document.getElementById('dialogueWindow');
  const backdrop = document.getElementById('dialogueBackdrop');
  const nameEl = document.getElementById('dialogueNameSpan');

  if (!win) return;

  DialogueSystem.activeChar = character;
  DialogueSystem.activeStage = stage;

  if (nameEl) {
    nameEl.textContent = i18next.t(`talk.${character}.name`);
  }

  // Показываем картинку собеседника (если передана)
  if (mainImageId) {
    const characterImage = document.getElementById(mainImageId);
    if (characterImage) characterImage.style.display = "flex";
  }

  win.style.display = "flex";
  if (backdrop) backdrop.style.display = "flex";

  DialogueSystem.step();
}

// Закрытие окна диалога
function hideDialogueWindow() {
  const win = document.getElementById('dialogueWindow');
  const backdrop = document.getElementById('dialogueBackdrop');

  if (win) win.style.display = "none";
  if (backdrop) backdrop.style.display = "none";

  // Скрываем видимых персонажей
  document.querySelectorAll('.toHide').forEach(el => el.style.display = 'none');
}

// Клик по фону или по окну продвигает диалог вперед
document.getElementById('dialogueBackdrop')?.addEventListener('click', () => DialogueSystem.next());
document.getElementById('dialogueWindow')?.addEventListener('click', () => DialogueSystem.next());

document.getElementById('skipDialogueBtn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  DialogueSystem.skip();
});