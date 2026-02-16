// Stopwatch state
let startTime = 0;
let elapsedTime = 0;
let timerInterval = null;
let isRunning = false;
let lapCounter = 0;
let laps = [];
let lastLapTime = 0;
let soundEnabled = true;

// DOM Elements
const timeDisplay = document.getElementById('timeDisplay');
const startBtn = document.getElementById('startBtn');
const lapBtn = document.getElementById('lapBtn');
const resetBtn = document.getElementById('resetBtn');
const lapsContainer = document.getElementById('lapsContainer');
const noLapsDiv = document.getElementById('noLaps');
const totalLapsSpan = document.getElementById('totalLaps');
const fastestLapSpan = document.getElementById('fastestLap');
const slowestLapSpan = document.getElementById('slowestLap');
const averageLapSpan = document.getElementById('averageLap');
const soundIcon = document.getElementById('soundIcon');
const themeIcon = document.getElementById('themeIcon');

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadTheme();
    loadSoundPreference();
    console.log('⏱️ Stopwatch initialized and ready!');
});

// Start/Stop functionality
function startStop() {
    if (!isRunning) {
        // Start the stopwatch
        startTime = Date.now() - elapsedTime;
        timerInterval = setInterval(updateTime, 10);
        isRunning = true;
        
        // Update UI
        startBtn.innerHTML = '<span class="btn-icon">⏸</span><span class="btn-text">Pause</span>';
        startBtn.classList.add('running');
        lapBtn.disabled = false;
        document.querySelector('.stopwatch-card').classList.add('running');
        
        playSound('start');
    } else {
        // Pause the stopwatch
        clearInterval(timerInterval);
        isRunning = false;
        
        // Update UI
        startBtn.innerHTML = '<span class="btn-icon">▶</span><span class="btn-text">Resume</span>';
        startBtn.classList.remove('running');
        
        playSound('pause');
    }
}

// Update time display
function updateTime() {
    elapsedTime = Date.now() - startTime;
    displayTime(elapsedTime);
}

// Display formatted time
function displayTime(time) {
    const milliseconds = Math.floor((time % 1000) / 10);
    const seconds = Math.floor((time / 1000) % 60);
    const minutes = Math.floor((time / (1000 * 60)) % 60);
    const hours = Math.floor(time / (1000 * 60 * 60));
    
    const hoursElement = document.querySelector('.hours');
    const minutesElement = document.querySelector('.minutes');
    const secondsElement = document.querySelector('.seconds');
    const millisecondsElement = document.querySelector('.milliseconds');
    
    hoursElement.textContent = pad(hours);
    minutesElement.textContent = pad(minutes);
    secondsElement.textContent = pad(seconds);
    millisecondsElement.textContent = pad(milliseconds);
}

// Pad numbers with leading zeros
function pad(number) {
    return number.toString().padStart(2, '0');
}

// Format time for display
function formatTime(time) {
    const milliseconds = Math.floor((time % 1000) / 10);
    const seconds = Math.floor((time / 1000) % 60);
    const minutes = Math.floor((time / (1000 * 60)) % 60);
    const hours = Math.floor(time / (1000 * 60 * 60));
    
    if (hours > 0) {
        return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(milliseconds)}`;
    } else {
        return `${pad(minutes)}:${pad(seconds)}.${pad(milliseconds)}`;
    }
}

// Record lap time
function recordLap() {
    if (!isRunning) return;
    
    lapCounter++;
    const currentTime = elapsedTime;
    const lapTime = currentTime - lastLapTime;
    
    const lap = {
        number: lapCounter,
        time: lapTime,
        totalTime: currentTime
    };
    
    laps.push(lap);
    lastLapTime = currentTime;
    
    // Hide "no laps" message
    if (noLapsDiv) {
        noLapsDiv.style.display = 'none';
    }
    
    // Display lap
    displayLap(lap);
    
    // Update statistics
    updateStatistics();
    
    playSound('lap');
}

// Display lap in the list
function displayLap(lap) {
    const lapItem = document.createElement('div');
    lapItem.className = 'lap-item';
    lapItem.style.animation = 'slideIn 0.4s ease';
    
    const lapNumber = document.createElement('div');
    lapNumber.className = 'lap-number';
    lapNumber.textContent = `Lap ${lap.number}`;
    
    const lapTime = document.createElement('div');
    lapTime.className = 'lap-time';
    lapTime.textContent = formatTime(lap.time);
    
    const lapDiff = document.createElement('div');
    lapDiff.className = 'lap-diff';
    
    // Calculate difference from previous lap
    if (lap.number > 1) {
        const prevLap = laps[lap.number - 2];
        const diff = lap.time - prevLap.time;
        if (diff > 0) {
            lapDiff.textContent = `+${formatTime(Math.abs(diff))}`;
            lapDiff.classList.add('slower');
        } else if (diff < 0) {
            lapDiff.textContent = `-${formatTime(Math.abs(diff))}`;
            lapDiff.classList.add('faster');
        } else {
            lapDiff.textContent = '—';
        }
    } else {
        lapDiff.textContent = '—';
    }
    
    lapItem.appendChild(lapNumber);
    lapItem.appendChild(lapTime);
    lapItem.appendChild(lapDiff);
    
    // Insert at the beginning (most recent first)
    lapsContainer.insertBefore(lapItem, lapsContainer.firstChild);
    
    // Update fastest/slowest highlighting after a brief delay
    setTimeout(highlightFastestSlowest, 100);
}

// Highlight fastest and slowest laps
function highlightFastestSlowest() {
    if (laps.length < 2) return;
    
    // Remove existing highlights
    document.querySelectorAll('.lap-item').forEach(item => {
        item.classList.remove('fastest', 'slowest');
        const badge = item.querySelector('.lap-badge');
        if (badge) badge.remove();
    });
    
    // Find fastest and slowest
    let fastest = laps[0];
    let slowest = laps[0];
    
    laps.forEach(lap => {
        if (lap.time < fastest.time) fastest = lap;
        if (lap.time > slowest.time) slowest = lap;
    });
    
    // Highlight in DOM (reverse order since we insert at beginning)
    const lapItems = document.querySelectorAll('.lap-item');
    lapItems.forEach(item => {
        const lapNum = parseInt(item.querySelector('.lap-number').textContent.replace('Lap ', ''));
        
        if (lapNum === fastest.number) {
            item.classList.add('fastest');
            const badge = document.createElement('span');
            badge.className = 'lap-badge fastest';
            badge.textContent = '⚡ Fastest';
            item.appendChild(badge);
        }
        
        if (lapNum === slowest.number && fastest.number !== slowest.number) {
            item.classList.add('slowest');
            const badge = document.createElement('span');
            badge.className = 'lap-badge slowest';
            badge.textContent = '🐌 Slowest';
            item.appendChild(badge);
        }
    });
}

// Update statistics
function updateStatistics() {
    totalLapsSpan.textContent = laps.length;
    
    if (laps.length === 0) {
        fastestLapSpan.textContent = '--:--:--';
        slowestLapSpan.textContent = '--:--:--';
        averageLapSpan.textContent = '--:--:--';
        return;
    }
    
    // Find fastest and slowest
    let fastest = laps[0].time;
    let slowest = laps[0].time;
    let total = 0;
    
    laps.forEach(lap => {
        if (lap.time < fastest) fastest = lap.time;
        if (lap.time > slowest) slowest = lap.time;
        total += lap.time;
    });
    
    const average = total / laps.length;
    
    fastestLapSpan.textContent = formatTime(fastest);
    slowestLapSpan.textContent = formatTime(slowest);
    averageLapSpan.textContent = formatTime(average);
}

// Reset stopwatch
function reset() {
    // Stop timer
    clearInterval(timerInterval);
    isRunning = false;
    
    // Reset variables
    startTime = 0;
    elapsedTime = 0;
    lapCounter = 0;
    laps = [];
    lastLapTime = 0;
    
    // Reset display
    displayTime(0);
    
    // Reset UI
    startBtn.innerHTML = '<span class="btn-icon">▶</span><span class="btn-text">Start</span>';
    startBtn.classList.remove('running');
    lapBtn.disabled = true;
    document.querySelector('.stopwatch-card').classList.remove('running');
    
    // Clear laps
    clearLaps();
    
    // Reset statistics
    updateStatistics();
    
    playSound('reset');
}

// Clear all laps
function clearLaps() {
    laps = [];
    lapCounter = 0;
    lastLapTime = 0;
    
    // Clear lap items
    const lapItems = lapsContainer.querySelectorAll('.lap-item');
    lapItems.forEach(item => item.remove());
    
    // Show "no laps" message
    if (noLapsDiv) {
        noLapsDiv.style.display = 'block';
    }
    
    // Reset statistics
    updateStatistics();
}

// Sound effects (using Web Audio API)
function playSound(type) {
    if (!soundEnabled) return;
    
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Different sounds for different actions
        switch(type) {
            case 'start':
                oscillator.frequency.value = 800;
                gainNode.gain.value = 0.1;
                oscillator.start();
                oscillator.stop(audioContext.currentTime + 0.1);
                break;
            case 'pause':
                oscillator.frequency.value = 600;
                gainNode.gain.value = 0.1;
                oscillator.start();
                oscillator.stop(audioContext.currentTime + 0.1);
                break;
            case 'lap':
                oscillator.frequency.value = 1000;
                gainNode.gain.value = 0.08;
                oscillator.start();
                oscillator.stop(audioContext.currentTime + 0.05);
                break;
            case 'reset':
                oscillator.frequency.value = 400;
                gainNode.gain.value = 0.1;
                oscillator.start();
                oscillator.stop(audioContext.currentTime + 0.15);
                break;
        }
    } catch (error) {
        console.log('Audio not supported');
    }
}

// Toggle sound
function toggleSound() {
    soundEnabled = !soundEnabled;
    soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
    localStorage.setItem('stopwatchSound', soundEnabled);
    
    // Play a test sound when enabling
    if (soundEnabled) {
        playSound('start');
    }
}

// Load sound preference
function loadSoundPreference() {
    const saved = localStorage.getItem('stopwatchSound');
    if (saved !== null) {
        soundEnabled = saved === 'true';
        soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
    }
}

// Toggle theme
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
    
    localStorage.setItem('stopwatchTheme', newTheme);
    playSound('start');
}

// Load theme preference
function loadTheme() {
    const savedTheme = localStorage.getItem('stopwatchTheme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
}

// Keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Space bar - Start/Stop
    if (event.code === 'Space') {
        event.preventDefault();
        startStop();
    }
    
    // 'L' key - Record lap
    if (event.code === 'KeyL' && isRunning) {
        event.preventDefault();
        recordLap();
    }
    
    // 'R' key - Reset
    if (event.code === 'KeyR') {
        event.preventDefault();
        if (!isRunning) {
            reset();
        }
    }
    
    // 'S' key - Toggle sound
    if (event.code === 'KeyS') {
        event.preventDefault();
        toggleSound();
    }
    
    // 'T' key - Toggle theme
    if (event.code === 'KeyT') {
        event.preventDefault();
        toggleTheme();
    }
});

// Export data function (for future enhancement)
function exportLaps() {
    if (laps.length === 0) {
        alert('No laps to export!');
        return;
    }
    
    let csvContent = "Lap,Time,Total Time\n";
    laps.forEach(lap => {
        csvContent += `${lap.number},${formatTime(lap.time)},${formatTime(lap.totalTime)}\n`;
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stopwatch-laps-${Date.now()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
}

// Log keyboard shortcuts info
console.log(`
⌨️ Keyboard Shortcuts:
━━━━━━━━━━━━━━━━━━━━
Space    - Start/Pause
L        - Record Lap
R        - Reset
S        - Toggle Sound
T        - Toggle Theme
━━━━━━━━━━━━━━━━━━━━
`);