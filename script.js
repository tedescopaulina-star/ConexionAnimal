const screens = {
    welcome: document.getElementById("welcome-screen"),
    game: document.getElementById("game-screen"),
    result: document.getElementById("result-screen"),
};

const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");
const boardElement = document.getElementById("game-board");
const attemptCounter = document.getElementById("attempt-counter");
const timeCounter = document.getElementById("time-counter");
const finalTime = document.getElementById("final-time");
const finalAttempts = document.getElementById("final-attempts");

const animals = ["🐶", "🐱", "🦊", "🐸", "🦁", "🐼", "🐨", "🦉"];

let deck = [];
let flippedCards = [];
let attempts = 0;
let matchedPairs = 0;
let boardLocked = false;
let timerInterval = null;
let startTime = null;

startBtn.addEventListener("click", () => {
    showScreen("game");
    startGame();
});

restartBtn.addEventListener("click", () => {
    resetGame();
    showScreen("welcome");
});

function showScreen(target) {
    Object.values(screens).forEach((screen) => screen.classList.remove("active"));
    screens[target].classList.add("active");
}

function startGame() {
    attempts = 0;
    matchedPairs = 0;
    flippedCards = [];
    boardLocked = false;
    attemptCounter.textContent = attempts;
    timeCounter.textContent = "00:00";
    generateDeck();
    renderBoard();
    startTimer();
}

function resetGame() {
    clearInterval(timerInterval);
    boardElement.innerHTML = "";
    timeCounter.textContent = "00:00";
    attemptCounter.textContent = "0";
    finalTime.textContent = "Tiempo: 00:00";
    finalAttempts.textContent = "Intentos: 0";
}

function generateDeck() {
    deck = shuffle([...animals, ...animals]).map((emoji, index) => ({
        id: index,
        emoji,
        matched: false,
    }));
}

function renderBoard() {
    boardElement.innerHTML = "";
    deck.forEach((card, index) => {
        const cardElement = document.createElement("button");
        cardElement.className = "card";
        cardElement.setAttribute("type", "button");
        cardElement.dataset.index = index;
        cardElement.innerHTML = `
            <div class="card-inner">
                <div class="card-face card-back"></div>
                <div class="card-face card-front">${card.emoji}</div>
            </div>
        `;
        cardElement.addEventListener("click", () => handleCardClick(cardElement, card));
        boardElement.appendChild(cardElement);
    });
}

function handleCardClick(cardElement, card) {
    if (boardLocked || card.matched || flippedCards.includes(cardElement)) {
        return;
    }

    flipCard(cardElement);
    flippedCards.push(cardElement);

    if (flippedCards.length === 2) {
        boardLocked = true;
        attempts += 1;
        attemptCounter.textContent = attempts;
        const [firstEl, secondEl] = flippedCards;
        const firstCard = deck[firstEl.dataset.index];
        const secondCard = deck[secondEl.dataset.index];

        if (firstCard.emoji === secondCard.emoji) {
            firstCard.matched = true;
            secondCard.matched = true;
            flippedCards = [];
            boardLocked = false;
            matchedPairs += 1;
            if (matchedPairs === animals.length) {
                finishGame();
            }
        } else {
            setTimeout(() => {
                unflipCard(firstEl);
                unflipCard(secondEl);
                flippedCards = [];
                boardLocked = false;
            }, 900);
        }
    }
}

function flipCard(cardElement) {
    cardElement.classList.add("flipped");
}

function unflipCard(cardElement) {
    cardElement.classList.remove("flipped");
}

function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function startTimer() {
    clearInterval(timerInterval);
    startTime = Date.now();
    timerInterval = setInterval(() => {
        timeCounter.textContent = formatElapsedTime(Date.now() - startTime);
    }, 1000);
}

function formatElapsedTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
}

function finishGame() {
    clearInterval(timerInterval);
    finalTime.textContent = `Tiempo: ${timeCounter.textContent}`;
    finalAttempts.textContent = `Intentos: ${attempts}`;
    showScreen("result");
}

