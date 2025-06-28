const audioContext = new (window.AudioContext || window.webkitAudioContext)();
const audioBuffers = new Map();

// Function to load and decode audio data
async function loadSound(soundUrl) {
    if (audioBuffers.has(soundUrl)) {
        return audioBuffers.get(soundUrl);
    }
    try {
        const response = await fetch(soundUrl);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        audioBuffers.set(soundUrl, audioBuffer);
        return audioBuffer;
    } catch (error) {
        console.error(`Error loading sound: ${soundUrl}`, error);
        return null;
    }
}

// Function to play a sound
async function playSound(soundUrl) {
    // Resume AudioContext on user interaction
    if (audioContext.state === 'suspended') {
        await audioContext.resume();
    }

    const audioBuffer = await loadSound(soundUrl);

    if (audioBuffer) {
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        source.start(0);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const soundButtons = document.querySelectorAll('.sound-btn');
    const soundsToPreload = [];

    soundButtons.forEach(button => {
        const sound = button.dataset.sound;
        if (sound) {
            soundsToPreload.push(sound);
            button.addEventListener('click', () => {
                playSound(sound);
            });
        }
    });

    // Preload all sounds
    Promise.all(soundsToPreload.map(loadSound)).then(() => {
        console.log('All cat sounds preloaded and ready to play!');
    });
});

