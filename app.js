// DOM Elements
const generateButton = document.getElementById('generate-button');
const resetButton = document.getElementById('reset-button');
const resetConfirm = document.getElementById('reset-confirm');
const confirmResetYes = document.getElementById('confirm-reset-yes');
const confirmResetNo = document.getElementById('confirm-reset-no');
const currentNumberDisplay = document.getElementById('current-number');
const ornamentBauble = document.getElementById('ornament-bauble');
const statusBanner = document.getElementById('status-banner');
const calledCountEl = document.getElementById('called-count');
const remainingCountEl = document.getElementById('remaining-count');
const recentNumbersEl = document.getElementById('recent-numbers');
const calledNumbersContainer = document.getElementById('called-numbers');
const housieBoardEl = document.getElementById('housie-board');
const soundToggleBtn = document.getElementById('sound-toggle');
const tabBoardBtn = document.getElementById('tab-board');
const tabHistoryBtn = document.getElementById('tab-history');
const panelBoard = document.getElementById('panel-board');
const panelHistory = document.getElementById('panel-history');

const MAX_NUMBER = 90;
let calledNumbers = [];
let soundEnabled = true;
let audioCtx = null;

function formatNumber(num) {
    return num.toString().padStart(2, '0');
}

function buildMasterBoard() {
    const fragment = document.createDocumentFragment();
    for (let i = 1; i <= MAX_NUMBER; i++) {
        const cell = document.createElement('div');
        cell.className = 'board-cell';
        cell.dataset.number = String(i);
        cell.textContent = formatNumber(i);
        fragment.appendChild(cell);
    }
    housieBoardEl.appendChild(fragment);
}

function playFestiveChime() {
    if (!soundEnabled) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
        audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const notes = [659.25, 880]; // E5 -> A5 gentle bell chime
    notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0.001, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.36);
    });
}

function updateStats() {
    calledCountEl.textContent = String(calledNumbers.length);
    remainingCountEl.textContent = String(MAX_NUMBER - calledNumbers.length);
}

function updateRecentStrip() {
    const recent = calledNumbers.slice(-5).reverse();
    recentNumbersEl.innerHTML = '';

    if (recent.length === 0) {
        const hint = document.createElement('span');
        hint.className = 'empty-hint';
        hint.textContent = 'Draw a number to begin';
        recentNumbersEl.appendChild(hint);
        return;
    }

    recent.forEach((num, idx) => {
        const chip = document.createElement('span');
        chip.className = idx === 0 ? 'recent-chip latest' : 'recent-chip';
        chip.textContent = formatNumber(num);
        recentNumbersEl.appendChild(chip);
    });
}

function updateBoardHighlight(latestNumber) {
    const prevLatest = housieBoardEl.querySelector('.board-cell.latest');
    if (prevLatest) {
        prevLatest.classList.remove('latest');
    }
    const targetCell = housieBoardEl.querySelector(`.board-cell[data-number="${latestNumber}"]`);
    if (targetCell) {
        targetCell.classList.add('called', 'latest');
    }
}

function triggerBaubleAnimation() {
    ornamentBauble.classList.remove('pop');
    void ornamentBauble.offsetWidth;
    ornamentBauble.classList.add('pop');
}

function generateRandomNumber() {
    if (calledNumbers.length >= MAX_NUMBER) {
        return;
    }

    hideResetConfirm();

    let randomNumber;
    do {
        randomNumber = Math.floor(Math.random() * MAX_NUMBER) + 1;
    } while (calledNumbers.includes(randomNumber));

    calledNumbers.push(randomNumber);
    const formatted = formatNumber(randomNumber);

    currentNumberDisplay.textContent = formatted;
    triggerBaubleAnimation();
    playFestiveChime();
    updateStats();
    updateBoardHighlight(randomNumber);
    updateRecentStrip();

    if (calledNumbers.length === 1) {
        calledNumbersContainer.innerHTML = '';
    }
    const historyChip = document.createElement('span');
    historyChip.className = 'history-chip';
    historyChip.textContent = formatted;
    calledNumbersContainer.insertBefore(historyChip, calledNumbersContainer.firstChild);

    if (calledNumbers.length === MAX_NUMBER) {
        statusBanner.classList.remove('hidden');
        generateButton.disabled = true;
    }
}

function showResetConfirm() {
    if (calledNumbers.length === 0) return;
    resetButton.classList.add('hidden');
    resetConfirm.classList.remove('hidden');
}

function hideResetConfirm() {
    resetConfirm.classList.add('hidden');
    resetButton.classList.remove('hidden');
}

function resetGame() {
    calledNumbers = [];
    currentNumberDisplay.textContent = '--';
    statusBanner.classList.add('hidden');
    generateButton.disabled = false;
    hideResetConfirm();
    updateStats();
    updateRecentStrip();

    housieBoardEl.querySelectorAll('.board-cell').forEach((cell) => {
        cell.classList.remove('called', 'latest');
    });

    calledNumbersContainer.innerHTML = '<p class="empty-hint">No numbers called yet.</p>';
}

function switchTab(activeTab) {
    const isBoard = activeTab === 'board';
    tabBoardBtn.classList.toggle('active', isBoard);
    tabBoardBtn.setAttribute('aria-selected', String(isBoard));
    tabHistoryBtn.classList.toggle('active', !isBoard);
    tabHistoryBtn.setAttribute('aria-selected', String(!isBoard));

    panelBoard.classList.toggle('hidden', !isBoard);
    panelBoard.classList.toggle('active', isBoard);
    panelHistory.classList.toggle('hidden', isBoard);
    panelHistory.classList.toggle('active', !isBoard);
}

function initSnowfall() {
    const canvas = document.getElementById('snow-canvas');
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const flakeCount = Math.min(70, Math.floor(width / 20));
    const flakes = Array.from({ length: flakeCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.2 + 0.8,
        speedY: Math.random() * 0.7 + 0.35,
        speedX: Math.random() * 0.4 - 0.2,
        opacity: Math.random() * 0.55 + 0.25,
    }));

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    function draw() {
        ctx.clearRect(0, 0, width, height);
        for (const flake of flakes) {
            flake.y += flake.speedY;
            flake.x += flake.speedX;
            if (flake.y > height) {
                flake.y = -5;
                flake.x = Math.random() * width;
            }
            if (flake.x > width) flake.x = 0;
            if (flake.x < 0) flake.x = width;

            ctx.beginPath();
            ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
            ctx.fill();
        }
        requestAnimationFrame(draw);
    }

    draw();
}

// Event Listeners
generateButton.addEventListener('click', generateRandomNumber);
resetButton.addEventListener('click', showResetConfirm);
confirmResetYes.addEventListener('click', resetGame);
confirmResetNo.addEventListener('click', hideResetConfirm);

soundToggleBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggleBtn.setAttribute('aria-pressed', String(soundEnabled));
});

tabBoardBtn.addEventListener('click', () => switchTab('board'));
tabHistoryBtn.addEventListener('click', () => switchTab('history'));

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.repeat) {
        const tag = document.activeElement?.tagName;
        if (tag !== 'BUTTON' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
            e.preventDefault();
            generateRandomNumber();
        }
    }
});

// Initialize
buildMasterBoard();
updateStats();
initSnowfall();
