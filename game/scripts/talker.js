const DialogueSystem = {
  timer: null,
  isTyping: false,
  isLast: false,
  activeChar: null,
  activeStage: null,

  typeEffect(element, fullText, speed = 18) {
    if (this.timer) clearTimeout(this.timer);

    element.textContent = "";
    this.isTyping = true;
    let i = 0;

    const tick = () => {
      if (i < fullText.length) {
        element.textContent += fullText.charAt(i);
        i++;
        this.timer = setTimeout(tick, speed);
      } else {
        this.isTyping = false;
        this.timer = null;
      }
    };
    tick();
  },

  getTalk(charName, stageId = null) {
    const char = text.talk?.[charName];
    if (!char) return { text: "...", isLast: true };

    if (stageId === null) {
      const allAvailable = [];
      Object.entries(char.stages || {}).forEach(([_, stage]) => {
        if (!stage.condition || stage.condition()) {
          allAvailable.push(...stage.replies);
        }
      });
      const line = allAvailable.length > 0 
        ? allAvailable[Math.floor(Math.random() * allAvailable.length)] 
        : "...";
      return { text: line, isLast: true };
    }

    const stage = char.stages?.[stageId];
    if (!stage || (stage.condition && !stage.condition())) {
      return { text: "...", isLast: true };
    }

    if (!char.progress) char.progress = {};
    if (char.progress[stageId] === undefined) char.progress[stageId] = 0;

    const line = stage.replies[char.progress[stageId]];
    const nextIndex = (char.progress[stageId] + 1) % stage.replies.length;
    const isLast = (nextIndex === 0);

    char.progress[stageId] = nextIndex;
    return { text: line, isLast };
  },

  next() {
    const displayElement = document.getElementById('dialogueTextSpan');
    if (!displayElement) return;

    // 1. Если текст еще печатается — сразу выводим целиком
    if (this.isTyping) {
      if (this.timer) clearTimeout(this.timer);
      displayElement.textContent = displayElement.dataset.fullText || "";
      this.isTyping = false;
      return;
    }

    // 2. Если это была последняя реплика — закрываем окно
    if (this.isLast) {
      hideDialogueWindow();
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
  }
};

// Точка входа вызова диалога
function openDialogueWindow(character, stage = null, mainImageId = null) {
  const win = document.getElementById('dialogueWindow');
  const backdrop = document.getElementById('dialogueBackdrop');
  const nameEl = document.getElementById('dialogueNameSpan');

  if (!win) return;

  DialogueSystem.activeChar = character;
  DialogueSystem.activeStage = stage;

  if (nameEl && text.talk?.[character]) {
    nameEl.textContent = text.talk[character].name;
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