// Открытие внешних окон (Журнал изменений, Лор, Помощь)
function changelog() {
  const win = document.getElementById('changelogWindow');
  const backdrop = document.getElementById('myPopupBackdrop') || document.getElementById('myPopupBackdrop1');
  if (win) win.style.display = 'grid';
  if (backdrop) backdrop.style.display = 'flex';
}

function gameLoreOpen() {
  const win = document.getElementById('bookWindow');
  const backdrop = document.getElementById('myPopupBackdrop') || document.getElementById('myPopupBackdrop1');
  if (win) win.style.display = 'flex';
  if (backdrop) backdrop.style.display = 'flex';
  if (typeof toggleBadges === 'function') {
    toggleBadges(['badge-settings-2', 'badge-misc-2', 'badge-lore'], false);
  }
}

function howToPlayOpen() {
  const win = document.getElementById('gameHelpWindow');
  const backdrop = document.getElementById('myPopupBackdrop') || document.getElementById('myPopupBackdrop1');
  if (win) win.style.display = 'grid';
  if (backdrop) backdrop.style.display = 'flex';
  if (typeof toggleBadges === 'function') {
    toggleBadges(['badge-settings-1', 'badge-misc-1', 'badge-h2p'], false);
  }
}

// Главная функция открытия окон
function openWindow(name, isFlex = false, number = 0) {
  // Закрываем всё открытое перед показом нового
  hidePopup();

  const backdrop = document.getElementById('myPopupBackdrop') || document.getElementById('myPopupBackdrop1');
  if (backdrop) backdrop.style.display = 'flex';

  switch (name) {
    case 'hardReset':
      setupConfirmDialog(text?.window?.hard || '', 'calc(24px * var(--font-scale))', true, false);
      break;

    case 'gotNaNed':
      setupConfirmDialog(text?.window?.NaN || '', 'calc(14px * var(--font-scale))', false, true);
      break;

    case 'chooseSave':
      if (typeof changeSaveSlotsText === 'function') changeSaveSlotsText();
      showModal('modalChooseSave');
      break;

    case 'break':
      showModal('modalBreakCrystal', isFlex);
      break;

    case 'reflashConfirm':
      showModal('modalReflashConfirmation');
      break;

    case 'presetEditor':
      player.reflash.selectedPreset = number;
      const preset = player.reflash?.presets?.[number];
      if (preset) {
        document.getElementById('presetName').innerText = preset.name;
        document.getElementById('nodeOrderInput').value = preset.ids.join(', ');
      }
      showModal('modalPresetEditor', isFlex);
      break;

    case 'mineralsAutomationEditor':
      showModal('mineralsAutomationEditor', isFlex);
      break;

    case 'itemsAutomationEditor':
      showModal('itemsAutomationEditor', isFlex);
      break;

    case 'treasureDetails': {
      const i = number;
      const eventName = i <= 5 ? 'digitalization' : 'remembrance';

      const icon = document.getElementById('treasureIconBig');
      if (icon) {
        icon.style.backgroundImage = `url("./assets/images/icons/treasure/event_treasure_${i}.png")`;
      }
      document.getElementById('treasureDetailsName').textContent = i18next.t(`eventTreasure.${i}.name`);
      document.getElementById('treasureDetailsPermEffect').textContent = i18next.t(`eventTreasure.${i}.effect.permanent`, { ref_cur: i18next.t(getBitOrByteKey(player.reflash.total_currency))});
      document.getElementById('treasureDetailsTempEffect').textContent = i18next.t(`eventTreasure.${i}.effect.temporary`, { ref_cur: i18next.t(getBitOrByteKey(player.reflash.total_currency))});
      document.getElementById('treasureDescriptionText').textContent = i18next.t(`eventTreasure.${i}.desc`);

      const date = i <= 5
        ? player.treasure?.digitalization?.[i]?.date
        : player.treasure?.remembrance?.[i - 5]?.date;

      document.getElementById('treasureDescriptionDate').textContent =
        i18next.t('eventTreasure.date') + (date ?? '');

      document.querySelectorAll('#treasureDetails .temporaryTreasure').forEach(el => {
        el.dataset.event = eventName;
      });
      TREASURES.event.checkDisable();

      showModal('modalTreasureDetails');
      break;
    }

    case 'code':
    case 'daily':
    case 'submit':
    case 'falseSubmit':
    case 'welcome':
      showSimpleTextDialog(name);
      break;
  }
}

// Показ модалки по её реальному ID
function showModal(id, isFlex = false) {
  const win = document.getElementById(id);
  if (win) win.style.display = isFlex ? 'flex' : 'block';
}

// Настройка окна подтверждения (Hard Reset / NaN)
function setupConfirmDialog(titleText, fontSize, showYesHR, showYesRP) {
  const win = document.getElementById('windowGame') || document.getElementById('modalConfirmation');
  const title = document.getElementById('windowTitle2');
  const buttons = document.getElementById('confirmationButtons');
  const yesHR = document.getElementById('yesHR');
  const yesRP = document.getElementById('yesRP');

  if (title) {
    title.innerHTML = titleText;
    title.style.fontSize = fontSize;
  }
  if (buttons) buttons.style.display = 'flex';
  if (yesHR) yesHR.style.display = showYesHR ? 'flex' : 'none';
  if (yesRP) yesRP.style.display = showYesRP ? 'flex' : 'none';
  if (win) win.style.display = 'flex';
}

// Показ простых плашек (код, ежедневная награда и т.д.)
function showSimpleTextDialog(name) {
  const win = document.getElementById('windowGame');
  const map = {
    code: 'whichCode',
    daily: 'dailyDesc',
    submit: 'brokeCrystals',
    falseSubmit: 'falseBrokeCrystals',
    welcome: 'welcomeToDigitalGod'
  };

  // Прячем всё текстовое внутри windowGame
  ['windowTitleDiv', 'confirmationButtons', 'whichCode', 'dailyDesc', 'brokeCrystals', 'falseBrokeCrystals', 'welcomeToDigitalGod'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });

  const target = document.getElementById(map[name]);
  if (target) target.style.display = 'flex';
  if (win) win.style.display = 'flex';
}

// Закрытие основных окон
function hidePopup() {
  document.querySelectorAll('.modalWindow').forEach(w => w.style.display = 'none');

  const b1 = document.getElementById('myPopupBackdrop') || document.getElementById('myPopupBackdrop1');
  const b2 = document.getElementById('myPopupBackdrop2');
  if (b1) b1.style.display = 'none';
  if (b2) b2.style.display = 'none';

  if (typeof showChangelog === 'function' && window.text?.changelog?.start) {
    showChangelog(text.changelog.start);
  }
  if (typeof showHelpPage === 'function' && window.text?.help?.start) {
    showHelpPage(text.help.start, text.empty);
  }
}

// Закрытие вложенных окон (второго уровня поверх основного окна)
function hidePopupSub() {
  ['paperWindow', 'myPopupBackdropSub'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
}

// Окно оффлайн прогресса
function showOfflineGain() {
  const win = document.getElementById('offlineGainWindow');
  const backdrop = document.getElementById('myPopupBackdrop') || document.getElementById('myPopupBackdrop1') || document.getElementById('myPopupBackdrop2');
  if (win) win.style.display = 'block';
  if (backdrop) backdrop.style.display = 'flex';
}

// Тач-скролл для версий
const versionDiv = document.getElementById('versionDiv');
if (versionDiv) {
  let startY, startScrollTop;
  versionDiv.addEventListener('touchstart', (e) => {
    startY = e.touches[0].clientY;
    startScrollTop = versionDiv.scrollTop;
  }, { passive: true });

  versionDiv.addEventListener('touchmove', (e) => {
    versionDiv.scrollTop = startScrollTop - (e.touches[0].clientY - startY);
    e.preventDefault();
  });
}

// Привязка закрытия по клику на фон
(document.getElementById('myPopupBackdrop') || document.getElementById('myPopupBackdrop1'))?.addEventListener('click', hidePopup);
document.getElementById('myPopupBackdrop2')?.addEventListener('click', hidePopup);
document.getElementById('myPopupBackdropSub')?.addEventListener('click', hidePopupSub);