const consoleInput = document.getElementById('consoleInput')

const COMMANDS = ["help", "get", "get-list", "launch", "list", "clear"]
const SECRET_CODES = ["root", "administrator", "sudo rm -rf", "windows", "linux", "templeos", "digitalization", "digital god", "supercoins", "hypercoins", "break_eternity.js", "sudo pacman -syu", "player", "ssh player@Digital-World-42"]
const SECRET_CODES_REWARDS = [10, 15, 25, 10, 15, 30, 15, 15, 10, 10, 30, 35, 10, 50]

/**
 * Записывает текст в консоль.
 * @param {String} text - Команда.
 */
function submitConsole(text) {
    addToConsole(text)
    consoleInput.value = ''
    const consoleResults = document.getElementById('consoleResults');
    consoleResults.scrollTop = consoleResults.scrollHeight;
}

/**
 * Обрабатывает команду введённую в консоль.
 * @param {String} text - Команда.
 * @returns 
 */
function addToConsole(text) {
    const parent = document.getElementById('consoleResults')
    const username = "player@Digital-World-42:~$ "

    const span = document.createElement("span")
    span.innerHTML = `<span style='color: lime'>${username}</span>${text}`
    parent.appendChild(span)

    const success = checkCommand(text).successfulCommand, command = checkCommand(text).command, secretCode = checkCommand(text).secretCode

    const span2 = document.createElement("span")
    let commandText = 'error'
    if (success) {
        if (command === "clear") {
            parent.innerHTML = ''
            return 0
        }
        commandText = i18next.t(`console.commands.${command}`)
    }
    else if (secretCode) {
        if (!player.secretCode.activated.includes(text)) {
            const index = SECRET_CODES.indexOf(text)
            commandText = i18next.t(`console.secretCodes.success`, {command: text, coins: SECRET_CODES_REWARDS[index]})
        }
        else commandText = i18next.t(`console.secretCodes.again`, {command: text})
    }
    else {
        commandText = i18next.t(`console.notFound`, {command: text})
    }
    span2.innerHTML = commandText
    parent.appendChild(span2)
}

/**
 * Проверяет действительно ли введённый текст является командой
 * @param {String} text - Команда
 * @returns 
 */
function checkCommand(text) {
    let successfulCommand = false, command = '', secretCode = false
    if (COMMANDS.includes(text)) {
        successfulCommand = true
        command = text
    }
    if (SECRET_CODES.includes(text)) {
        secretCode = true
        command = text
    }
    return { successfulCommand, command, secretCode }
}

function focusConsoleInput() {
  document.getElementById('consoleInput').focus();
}

consoleInput.addEventListener("keydown", function(event) {
    if (event.key == "Enter" && consoleInput.value != null) submitConsole(consoleInput.value);
});
