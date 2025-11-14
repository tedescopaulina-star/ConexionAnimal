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
const bestTimeRecord = document.getElementById("best-time-record");
const bestAttemptsRecord = document.getElementById("best-attempts-record");
const newRecordMessage = document.getElementById("new-record-message");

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
    Object.values(screens).forEach((screen) => {
        screen.classList.remove("active", "visible");
    });
    const nextScreen = screens[target];
    nextScreen.classList.add("active");
    requestAnimationFrame(() => {
        nextScreen.classList.add("visible");
    });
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
    const elapsedTime = Date.now() - startTime;
    const timeFormatted = formatElapsedTime(elapsedTime);
    
    finalTime.textContent = `Tiempo: ${timeFormatted}`;
    finalAttempts.textContent = `Intentos: ${attempts}`;
    
    // Manejar récords
    const records = getRecords();
    const newRecords = checkAndUpdateRecords(elapsedTime, attempts, records);
    displayRecords(newRecords);
    
    showScreen("result");
}

// Funciones para manejar récords en localStorage
function getRecords() {
    const bestTime = localStorage.getItem("bestTime");
    const bestAttempts = localStorage.getItem("bestAttempts");
    
    return {
        bestTime: bestTime ? parseInt(bestTime, 10) : null,
        bestAttempts: bestAttempts ? parseInt(bestAttempts, 10) : null,
    };
}

function saveRecords(records) {
    if (records.bestTime !== null) {
        localStorage.setItem("bestTime", records.bestTime.toString());
    }
    if (records.bestAttempts !== null) {
        localStorage.setItem("bestAttempts", records.bestAttempts.toString());
    }
}

function checkAndUpdateRecords(currentTime, currentAttempts, records) {
    let newRecordTime = false;
    let newRecordAttempts = false;
    
    // Verificar y actualizar mejor tiempo
    if (records.bestTime === null || currentTime < records.bestTime) {
        records.bestTime = currentTime;
        newRecordTime = true;
    }
    
    // Verificar y actualizar menor número de intentos
    if (records.bestAttempts === null || currentAttempts < records.bestAttempts) {
        records.bestAttempts = currentAttempts;
        newRecordAttempts = true;
    }
    
    // Guardar récords actualizados
    saveRecords(records);
    
    return {
        ...records,
        newRecordTime,
        newRecordAttempts,
    };
}

function displayRecords(records) {
    // Mostrar mejor tiempo
    if (records.bestTime !== null) {
        const timeFormatted = formatElapsedTime(records.bestTime);
        bestTimeRecord.textContent = `Mejor tiempo: ${timeFormatted}`;
    } else {
        bestTimeRecord.textContent = "Mejor tiempo: --:--";
    }
    
    // Mostrar menor número de intentos
    if (records.bestAttempts !== null) {
        bestAttemptsRecord.textContent = `Menor intentos: ${records.bestAttempts}`;
    } else {
        bestAttemptsRecord.textContent = "Menor intentos: --";
    }
    
    // Mostrar mensaje si se superó algún récord
    const messages = [];
    if (records.newRecordTime) {
        messages.push("¡Nuevo récord de tiempo! 🎉");
    }
    if (records.newRecordAttempts) {
        messages.push("¡Nuevo récord de intentos! 🎉");
    }
    
    if (messages.length > 0) {
        newRecordMessage.textContent = messages.join(" ");
        newRecordMessage.style.display = "block";
    } else {
        newRecordMessage.textContent = "";
        newRecordMessage.style.display = "none";
    }
}

// Asegurar que la pantalla inicial aparezca con fade-in al cargar
window.addEventListener("DOMContentLoaded", () => {
    requestAnimationFrame(() => screens.welcome.classList.add("visible"));
});

