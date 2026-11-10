function checkTriplePowerEvent() {
    if (limits(dayOfMonth, 8, 23) && (currentMonth == 3)) {
        isTriplePowerEvent = true
    }
    else isTriplePowerEvent = false
    if (isTriplePowerEvent) {
    triplePowerEvent.style.display = 'flex'
    noEvent.style.display = 'none'
    }
    else {
    triplePowerEvent.style.display = 'none'
    noEvent.style.display = 'block'
    } 
}
