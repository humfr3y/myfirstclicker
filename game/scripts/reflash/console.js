const consoleInput = document.getElementById('consoleInput')

const COMMANDS = ["help", "get", "get-list", "launch", "list", "clear"]

const FILES = {
    get fileList() {
        const filesObj = i18next.t('console.files', { returnObjects: true });
        const filesList = Object.values(filesObj);
        return filesList
    },
    get name() {
        // массив с текущими доступными файлами, добавляем имена аля Hello World.
        // в данную функцию нужно ввести именно точное имя (Hello World)
        let files_array = []
        for (let i = 0; i < this.fileList.length; i++) {
            // достаём имя файла из объекта к примеру helloWorld
            const fileArrayName = this.fileList[i].name
            // отрезаем у него <ut> чтобы вышло только имя
            const cleanArrayName = fileArrayName.slice(4, fileArrayName.length-5)
            // пушим в массив
            files_array.push(cleanArrayName)
        }
        return files_array
    },
    cost: [8, 128, 256],
    get key() {
        let keys_array = []
        for (let i = 0; i < this.name.length; i++) {
            // достаём имя файла из объекта к примеру helloWorld
            const fileArrayName = this.name[i]
            const cleanArrayName = fileArrayName.includes('.js') ? fileArrayName.slice(0, fileArrayName.length-3) : fileArrayName
            // пушим в массив
            keys_array.push(cleanArrayName)
        }
        return keys_array
    },
    action: {
        0() {
            textGen(FILES.fileList[0].action)
        },
        1() {
            if (player.reflash.console.activation.break_infinity) {
                textGen('console.launch.getAgain')
                return
            }
            textGen(FILES.fileList[1].action)
            player.reflash.console.activation.break_infinity = true
        },
        2() {
            if (player.reflash.console.activation.hypercoins) {
                textGen('console.launch.getAgain')
                return
            }
            textGen(FILES.fileList[2].action)
            player.reflash.console.activation.hypercoins = true
        }
    }
}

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

    if (consoleRestriction) return
    if (!waitForConfirmation && !waitForActivation) {
        const success = checkCommand(text).successfulCommand, command = checkCommand(text).command, secretCode = checkCommand(text).secretCode
    
        const span2 = document.createElement("span")
        let commandText = 'error'
        if (success) {
            if (command === "clear") {
                parent.innerHTML = ''
                return 0
            }
            doConsoleCommand(text)
            return
        }
        else if (secretCode) {
            if (!player.secret.activated_commands.includes(text)) {
                const obj = _X84HTR34U98.commands
                const index = obj.values.indexOf(text)
                commandText = i18next.t(`console.secretCodes.success`, {command: text, coins: obj.rewards[index]})
                obj.give_reward(text)
            }
            else commandText = i18next.t(`console.secretCodes.again`, {command: text})
        }
        else {
            commandText = i18next.t(`console.notFound`, {command: text})
        }
        span2.innerHTML = commandText
        parent.appendChild(span2)
    }
    else if (waitForConfirmation) {
        if (getConsoleConfirm(text)) getConsoleFile(supposedFile)
        else {
            textGen('console.get.confirmError')
        }
        waitForConfirmation = false
    }
    else if (waitForActivation) {
        if (getConsoleConfirm(text)) activateFile(supposedFile)
        else {
            textGen('console.get.confirmError')
        }
        waitForActivation = false
    }
}

/**
 * Проверяет действительно ли введённый текст является командой
 * @param {String} text - Команда
 * @returns 
 */
function checkCommand(text) {
    let successfulCommand = false, command = '', secretCode = false
    const obj = _X84HTR34U98.commands
    if (COMMANDS.includes(text.split(' ')[0])) {
        successfulCommand = true
        command = text
    }
    if (obj.values.includes(text)) {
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

function textGen(key, arg=null) {
    const parent = document.getElementById('consoleResults')
    const span = document.createElement("span")
    span.innerHTML = i18next.t(key, arg)
    parent.appendChild(span)
}

function doConsoleCommand(text) {
    switch (text) {
        case 'start':
            textGen('console.start')
            break;
        case 'help':
            textGen('console.help')
            const commandsObj = i18next.t('console.commands', { returnObjects: true });
            const commandsList = Object.values(commandsObj);
            for (let i = 0; i < commandsList.length; i++) {
                textGen(`${commandsList[i]}`)
            }
            break;
        case 'get-list': 
            textGen('console.commands.get-list')
            const filesObj = i18next.t('console.files', { returnObjects: true });
            const filesList = Object.values(filesObj);
            for (let i = 0; i < filesList.length; i++) {
                textGen('<br>')
                textGen(`${filesList[i].name}`)
                textGen(`${filesList[i].desc}`)
                textGen(`${filesList[i].cost}`)
            }
            break;
        case 'get':
            textGen('console.get.start', {ref_cur: i18next.t(getBitOrByteKey(player.reflash.currency))})
            break;
        case 'list':
            textGen('console.commands.list')
            const filesObj2 = i18next.t('console.files', { returnObjects: true });
            const filesList2 = Object.values(filesObj2);
            const dwnFilesList = player.reflash.console.downloaded
            for (let i = 0; i < filesList2.length; i++) {
                if (dwnFilesList.includes(FILES.name[i])) {
                    textGen('<br>')
                    textGen(`${filesList2[i].name}`)
                    textGen(`${filesList2[i].desc}`)
                }
            }
            break;
        case 'launch':
            textGen('console.launch.start', {ref_cur: i18next.t(getBitOrByteKey(player.reflash.currency))})
            break;
        default:
            break;
    }

    if (text.includes('get ')) checkConsoleFile(text)
    if (text.includes('launch ')) checkConsoleFileToLaunch(text)
}

let waitForConfirmation = false, supposedFile = ''
function checkConsoleFile(text) {
    // Отделяем 'get ' и оставляем только имя файла
    const suggestedName = text.slice(4)

    // проверяем есть ли текст игрока в массиве, если нет то ошибка
    if (!FILES.name.includes(suggestedName)) {
        textGen('console.get.error')
        return
    }

    if (player.reflash.console.downloaded.includes(suggestedName)) {
        textGen('console.get.getAgain')
        return
    }

    let fileIndex = FILES.name.indexOf(suggestedName)

    textGen('console.get.confirm', {file: suggestedName, reflashCost: formatNumber(FILES.cost[fileIndex], 'number', null, true), ref_cur: i18next.t(getBitOrByteKey(player.reflash.currency))})
    waitForConfirmation = true
    supposedFile = suggestedName
}

function getConsoleConfirm(text) {
    return text == "Y" || text == "Д" || text == "y" || text == "д"
}

function getConsoleFile(supposedFile) {
    let fileIndex = FILES.name.indexOf(supposedFile)

    if (player.reflash.currency < FILES.cost[fileIndex]) {
        textGen('console.get.getError', {ref_cur: i18next.t(getBitOrByteKey(player.reflash.currency))})
        return
    }

    player.reflash.currency -= FILES.cost[fileIndex]
    textGen('console.get.getSuccess')
    consoleRestriction = true
    getFileProcess(supposedFile, FILES.cost[fileIndex])
}

let consoleRestriction = false
function getFileProcess(supposedFile, cost) {
    let seconds = 10;

    let fileDownload = setInterval(() => {
        const filled = 10 - seconds;
        const bar = '▓'.repeat(filled) + '▒'.repeat(seconds);
        const size = (cost / 10) * filled
        textGen(`${bar} ${filled * 10}% ${formatNumber(size, 'boost', null, true)} ${i18next.t(getBitOrByteKey(size))}`);

        if (seconds <= 0) {
            clearInterval(fileDownload);
            fileDownload = null;
            consoleRestriction = false;
            textGen('console.get.getSuccessEnd', {file: supposedFile})
            player.reflash.console.downloaded.push(supposedFile)
            return;
        }

        seconds -= 1;
    }, 1000);
}

let waitForActivation = false
function checkConsoleFileToLaunch(text) {
    // Отделяем 'get ' и оставляем только имя файла
    const suggestedName = text.slice(7)

    // проверяем есть ли текст игрока в массиве, если нет то ошибка
    if (!FILES.name.includes(suggestedName) || !player.reflash.console.downloaded.includes(suggestedName)) {
        textGen('console.launch.error')
        return
    }

    let fileIndex = FILES.name.indexOf(suggestedName)

    textGen('console.launch.confirm', {file: suggestedName, reflashCost: formatNumber(FILES.cost[fileIndex], 'number', null, true), ref_cur: i18next.t(getBitOrByteKey(player.reflash.currency))})
    waitForActivation = true
    supposedFile = suggestedName
}

function activateFile(file) {
    if (!player.reflash.console.downloaded.includes(file)) return 0
    let fileIndex = FILES.name.indexOf(file)
    let fileName = FILES.key[fileIndex]
    if (player.reflash.console.activation[fileName]) {
        textGen('console.launch.getAgain')
        return
    }
    let oneActivationArray = Object.keys(player.reflash.console.activation)

    if (!oneActivationArray.includes(fileName) && player.reflash.console.activation[fileName] !== undefined) player.reflash.console.activation[fileName] = true
    textGen('console.launch.getSuccess', {file: file})
    FILES.action[fileIndex]()
}

