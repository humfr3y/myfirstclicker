const MILESTONES = {
    reqs: [0, 1, 2, 3, 4, 5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100, 1000, 100000, 1e6, 1e9, 1e15],
    milestones: 20,
    
    has(id) { return player.prestige.milestones.includes(id); },
    unl(id) { if (!this.has(id)) player.prestige.milestones.push(id); },
    
    checkMilestones() {
        for (let m = 1; m <= this.milestones; m++) {
            if (player.prestige.resets >= this.reqs[m]) this.unl(m);
            
            let element = document.getElementById(`pMilestone${m}`);
            if (element) {
                element.classList.toggle('completed', this.has(m));
            }
        }
    }
};