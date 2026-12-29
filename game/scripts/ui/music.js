const SOUNDS = [
    { selector: '.coinUpgradeButton', src: 'assets/sound/sfx/coin upgrade.wav' },
    { selector: '.prestigeUpgradeButton', src: 'assets/sound/sfx/prestige upgrade.wav' },
    { selector: '.reflashUpgradeButton', src: 'assets/sound/sfx/reflash upgrade.wav' },
    { selector: '.shardUpgradeButton', src: 'assets/sound/sfx/shard upgrade.flac' },
    { selector: '.fortuneUpgradeButton', src: 'assets/sound/sfx/fortune upgrade.wav' },
    { selector: '#submitBreak', src: 'assets/sound/sfx/break crystal.mp3' },
    { selector: '#doPrestige', src: 'assets/sound/sfx/prestige reset.wav' },
    { selector: 'button, a, input, [onclick], label', src: 'assets/sound/sfx/mouse click.wav' }
];

document.getElementById('sfxVolumeSlider').oninput = function() {
    player.settings.sfxVolume = this.value / 100;
};

document.getElementById('musicVolumeSlider').oninput = function() {
    player.settings.musicVolume = this.value / 100;
    bgMusic.volume = player.settings.musicVolume;
};

const bgMusic = new Audio('assets/sound/music/background.ogg');
bgMusic.loop = true;

function startMusic() {
    bgMusic.volume = player.settings.musicVolume ?? 0.5;
    bgMusic.play().catch(() => {});
}

function playSound(src, volumeScale = 1) {
    const vol = (player.settings.sfxVolume ?? 0.5) * volumeScale;
    if (vol <= 0) return;

    const sfx = new Audio(src);
    sfx.volume = Math.min(1, vol);
    sfx.play().catch(() => {});
}

document.addEventListener('pointerdown', (e) => {
    const match = SOUNDS.find(rule => e.target.closest(rule.selector));
    if (match) {
        playSound(match.src);
    }
});
