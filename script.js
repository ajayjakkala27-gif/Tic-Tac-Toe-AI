
/* ==========================================
   TIC TAC TOE - AI AGENT
   Complete JavaScript (Phase 1 to Phase 4)
========================================== */


/* ==========================================
   1. SELECT HTML ELEMENTS
========================================== */

const cells = document.querySelectorAll(".cell");

const statusText = document.getElementById("status");

const playerX = document.getElementById("playerX");
const playerO = document.getElementById("playerO");

const xScore = document.getElementById("xScore");
const oScore = document.getElementById("oScore");
const drawScore = document.getElementById("drawScore");

const restartBtn = document.getElementById("restartBtn");
const resetScoreBtn = document.getElementById("resetScoreBtn");

const difficultySelect = document.getElementById("difficulty");

const aiExplanation = document.getElementById("aiExplanation");
const aiIndicator = document.getElementById("aiIndicator");

const totalGamesText = document.getElementById("totalGames");
const winRateText = document.getElementById("winRate");
const drawRateText = document.getElementById("drawRate");

const gameHistory = document.getElementById("gameHistory");
const historyCount = document.getElementById("historyCount");

const themeToggle = document.getElementById("themeToggle");


/* ==========================================
   2. LOAD SAVED DATA
========================================== */

function loadSavedData() {

    try {

        const savedData = JSON.parse(
            localStorage.getItem("ticTacToeData")
        );

        if (
            savedData &&
            savedData.scores &&
            Array.isArray(savedData.history)
        ) {

            return {
                scores: {
                    X: Number(savedData.scores.X) || 0,
                    O: Number(savedData.scores.O) || 0,
                    draw: Number(savedData.scores.draw) || 0
                },
                history: savedData.history.filter(game =>
                    game &&
                    ["win", "loss", "draw"].includes(game.result)
                )
            };

        }

    } catch (error) {

        console.error("Error loading saved game data:", error);

    }

    return {
        scores: {
            X: 0,
            O: 0,
            draw: 0
        },
        history: []
    };

}

const savedData = loadSavedData();


/* ==========================================
   3. GAME VARIABLES
========================================== */

let board = ["", "", "", "", "", "", "", "", ""];

let currentPlayer = "X";

let gameActive = true;

let aiThinking = false;

let gameNumber = 0;

let scores = savedData.scores;

let history = savedData.history;


/* ==========================================
   4. WINNING COMBINATIONS
========================================== */

const winningConditions = [

    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],

    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],

    [0, 4, 8],
    [2, 4, 6]

];

const corners = [0, 2, 6, 8];

const sides = [1, 3, 5, 7];


/* ==========================================
   5. SAVE DATA TO LOCAL STORAGE
========================================== */

function saveGameData() {

    const gameData = {
        scores: scores,
        history: history
    };

    try {

        localStorage.setItem(
            "ticTacToeData",
            JSON.stringify(gameData)
        );

    } catch (error) {

        console.error("Unable to save game data:", error);

    }

}


/* ==========================================
   6. HUMAN PLAYER MOVE
========================================== */

function handleCellClick(event) {

    const index = Number(event.target.dataset.index);

    // Validate the move

    if (
        !gameActive ||
        aiThinking ||
        currentPlayer !== "X" ||
        board[index] !== ""
    ) {

        return;

    }

    // Human plays X

    makeMove(index, "X");

    // Check game result

    if (checkResult()) {

        return;

    }

    // AI turn begins

    currentPlayer = "O";

    updateActivePlayer();

    aiThinking = true;

    statusText.textContent = "AI is thinking...";

    aiExplanation.textContent =
        "I'm analyzing the board and evaluating possible moves.";

    aiIndicator?.classList.add("thinking");

    const currentGame = gameNumber;

    // Simulate AI thinking time

    setTimeout(() => {

        // Ignore outdated AI moves

        if (
            currentGame !== gameNumber ||
            !gameActive
        ) {

            return;

        }

        const difficulty = difficultySelect.value;

        let decision;

        // Select AI strategy

        if (difficulty === "easy") {

            decision = easyAI();

        } else if (difficulty === "medium") {

            decision = mediumAI();

        } else {

            decision = hardAI();

        }

        // Execute AI move

        if (
            decision &&
            decision.index !== null
        ) {

            makeMove(decision.index, "O");

            aiExplanation.textContent = decision.reason;

        }

        aiThinking = false;

        aiIndicator?.classList.remove("thinking");

        // Check game result

        if (!checkResult()) {

            currentPlayer = "X";

            updateActivePlayer();

            statusText.textContent = "Your turn! Play X";

        }

    }, 700);

}


/* ==========================================
   7. MAKE A MOVE
========================================== */

function makeMove(index, player) {

    board[index] = player;

    cells[index].textContent = player;

    cells[index].classList.add(player.toLowerCase());

    cells[index].disabled = true;

}


/* ==========================================
   8. CHECK GAME RESULT
========================================== */

function checkResult() {

    for (let combination of winningConditions) {

        const [a, b, c] = combination;

        if (
            board[a] !== "" &&
            board[a] === board[b] &&
            board[b] === board[c]
        ) {

            gameActive = false;

            const winner = board[a];

            scores[winner]++;

            // Highlight winning cells

            combination.forEach(index => {

                cells[index].classList.add("winner");

            });

            // Disable remaining cells

            cells.forEach(cell => {

                cell.disabled = true;

            });

            if (winner === "X") {

                statusText.textContent =
                    "Congratulations! You Win!";

                aiExplanation.textContent =
                    "You found a winning combination. Well played!";

                recordGame("win");

            } else {

                statusText.textContent =
                    "AI Agent Wins!";

                aiExplanation.textContent =
                    "I successfully completed a winning combination!";

                recordGame("loss");

            }

            return true;

        }

    }

    // Check draw

    if (!board.includes("")) {

        gameActive = false;

        scores.draw++;

        cells.forEach(cell => {

            cell.disabled = true;

        });

        statusText.textContent = "It's a Draw!";

        aiExplanation.textContent =
            "Neither player could complete a winning combination.";

        recordGame("draw");

        return true;

    }

    return false;

}


/* ==========================================
   9. UPDATE ACTIVE PLAYER
========================================== */

function updateActivePlayer() {

    playerX.classList.toggle(
        "active",
        currentPlayer === "X"
    );

    playerO.classList.toggle(
        "active",
        currentPlayer === "O"
    );

}


/* ==========================================
   10. UPDATE SCOREBOARD
========================================== */

function updateScores() {

    xScore.textContent = scores.X;

    oScore.textContent = scores.O;

    drawScore.textContent = scores.draw;

}


/* ==========================================
   11. GET AVAILABLE MOVES
========================================== */

function getAvailableMoves() {

    const moves = [];

    for (let i = 0; i < 9; i++) {

        if (board[i] === "") {

            moves.push(i);

        }

    }

    return moves;

}


/* ==========================================
   12. FIND IMMEDIATE WINNING MOVE
========================================== */

function findWinningMove(player) {

    for (let combination of winningConditions) {

        const [a, b, c] = combination;

        const values = [
            board[a],
            board[b],
            board[c]
        ];

        const playerCount = values.filter(
            value => value === player
        ).length;

        const emptyCount = values.filter(
            value => value === ""
        ).length;

        if (
            playerCount === 2 &&
            emptyCount === 1
        ) {

            if (board[a] === "") return a;

            if (board[b] === "") return b;

            if (board[c] === "") return c;

        }

    }

    return null;

}


/* ==========================================
   13. EASY AI - RANDOM STRATEGY
========================================== */

function easyAI() {

    const moves = getAvailableMoves();

    if (moves.length === 0) {

        return {
            index: null,
            reason: "No available moves."
        };

    }

    const randomIndex = Math.floor(
        Math.random() * moves.length
    );

    return {

        index: moves[randomIndex],

        reason: "I selected a random available position."

    };

}


/* ==========================================
   14. COUNT FORK THREATS
========================================== */

function countForkThreats(player) {

    let forkCount = 0;

    const moves = getAvailableMoves();

    for (let index of moves) {

        board[index] = player;

        let winningMoves = 0;

        const nextMoves = getAvailableMoves();

        for (let nextMove of nextMoves) {

            board[nextMove] = player;

            if (getWinner(board) === player) {

                winningMoves++;

            }

            // Undo simulated winning move

            board[nextMove] = "";

        }

        if (winningMoves >= 2) {

            forkCount++;

        }

        // Undo simulated move

        board[index] = "";

    }

    return forkCount;

}


/* ==========================================
   15. FIND FORK MOVE
========================================== */

function findForkMove(player) {

    const moves = getAvailableMoves();

    for (let index of moves) {

        board[index] = player;

        const threats = countForkThreats(player);

        board[index] = "";

        if (threats > 0) {

            return index;

        }

    }

    return null;

}


/* ==========================================
   16. BLOCK OPPONENT FORK
========================================== */

function blockOpponentFork() {

    const humanForks = [];

    for (let index of getAvailableMoves()) {

        board[index] = "X";

        const threats = countForkThreats("X");

        board[index] = "";

        if (threats > 0) {

            humanForks.push(index);

        }

    }

    // Block a single fork position

    if (humanForks.length === 1) {

        return humanForks[0];

    }

    if (humanForks.length === 0) {

        return null;

    }

    // Multiple fork threats:
    // Minimize the remaining fork opportunities

    let bestMove = null;

    let minimumThreats = Infinity;

    for (let index of getAvailableMoves()) {

        board[index] = "O";

        const threats = countForkThreats("X");

        board[index] = "";

        if (threats < minimumThreats) {

            minimumThreats = threats;

            bestMove = index;

        }

    }

    return bestMove;

}


/* ==========================================
   17. MEDIUM AI - STRATEGIC STRATEGY
========================================== */

function mediumAI() {

    // Priority 1: Win immediately

    const winningMove = findWinningMove("O");

    if (winningMove !== null) {

        return {

            index: winningMove,

            reason: "I found an immediate winning move!"

        };

    }


    // Priority 2: Block human winning move

    const blockingMove = findWinningMove("X");

    if (blockingMove !== null) {

        return {

            index: blockingMove,

            reason: "I blocked your immediate winning opportunity!"

        };

    }


    // Priority 3: Prevent human fork

    const forkBlock = blockOpponentFork();

    if (forkBlock !== null) {

        return {

            index: forkBlock,

            reason: "I detected your fork strategy and prevented it!"

        };

    }


    // Priority 4: Create AI fork

    const ownFork = findForkMove("O");

    if (ownFork !== null) {

        return {

            index: ownFork,

            reason: "I created a fork with two possible winning threats!"

        };

    }


    // Priority 5: Take center

    if (board[4] === "") {

        return {

            index: 4,

            reason: "I selected the center for strategic control."

        };

    }


    // Priority 6: Take opposite corner

    const oppositeCorners = [

        [0, 8],
        [2, 6],
        [6, 2],
        [8, 0]

    ];

    for (let [humanCorner, oppositeCorner] of oppositeCorners) {

        if (
            board[humanCorner] === "X" &&
            board[oppositeCorner] === ""
        ) {

            return {

                index: oppositeCorner,

                reason: "I selected the opposite corner."

            };

        }

    }


    // Priority 7: Take available corner

    const availableCorners = corners.filter(
        index => board[index] === ""
    );

    if (availableCorners.length > 0) {

        const index = availableCorners[
            Math.floor(Math.random() * availableCorners.length)
        ];

        return {

            index,

            reason: "I selected an available corner."

        };

    }


    // Priority 8: Take available side

    const availableSides = sides.filter(
        index => board[index] === ""
    );

    if (availableSides.length > 0) {

        const index = availableSides[
            Math.floor(Math.random() * availableSides.length)
        ];

        return {

            index,

            reason: "I selected an available side position."

        };

    }

    return easyAI();

}


/* ==========================================
   18. GET WINNER FOR MINIMAX
========================================== */

function getWinner(currentBoard) {

    for (let combination of winningConditions) {

        const [a, b, c] = combination;

        if (
            currentBoard[a] !== "" &&
            currentBoard[a] === currentBoard[b] &&
            currentBoard[b] === currentBoard[c]
        ) {

            return currentBoard[a];

        }

    }

    if (!currentBoard.includes("")) {

        return "Draw";

    }

    return null;

}


/* ==========================================
   19. MINIMAX ALGORITHM
========================================== */

function minimax(currentBoard, depth, isMaximizing) {

    const winner = getWinner(currentBoard);

    // AI wins

    if (winner === "O") {

        return 10 - depth;

    }

    // Human wins

    if (winner === "X") {

        return depth - 10;

    }

    // Draw

    if (winner === "Draw") {

        return 0;

    }


    // AI maximizes score

    if (isMaximizing) {

        let bestScore = -Infinity;

        for (let i = 0; i < 9; i++) {

            if (currentBoard[i] === "") {

                currentBoard[i] = "O";

                const score = minimax(
                    currentBoard,
                    depth + 1,
                    false
                );

                currentBoard[i] = "";

                bestScore = Math.max(
                    bestScore,
                    score
                );

            }

        }

        return bestScore;

    }


    // Human minimizes score

    else {

        let bestScore = Infinity;

        for (let i = 0; i < 9; i++) {

            if (currentBoard[i] === "") {

                currentBoard[i] = "X";

                const score = minimax(
                    currentBoard,
                    depth + 1,
                    true
                );

                currentBoard[i] = "";

                bestScore = Math.min(
                    bestScore,
                    score
                );

            }

        }

        return bestScore;

    }

}


/* ==========================================
   20. HARD AI - MINIMAX
========================================== */

function hardAI() {

    // Check immediate winning opportunity

    const winningMove = findWinningMove("O");

    if (winningMove !== null) {

        return {

            index: winningMove,

            reason: "Minimax identified an immediate winning move!"

        };

    }


    // Check immediate blocking opportunity

    const blockingMove = findWinningMove("X");

    if (blockingMove !== null) {

        return {

            index: blockingMove,

            reason: "Minimax identified and blocked your winning threat!"

        };

    }


    let bestScore = -Infinity;

    let bestMove = null;

    for (let i = 0; i < 9; i++) {

        if (board[i] === "") {

            board[i] = "O";

            const score = minimax(
                board,
                0,
                false
            );

            // Undo simulated move

            board[i] = "";

            if (score > bestScore) {

                bestScore = score;

                bestMove = i;

            }

        }

    }

    return {

        index: bestMove,

        reason: "I evaluated possible future moves using Minimax and selected the strongest position."

    };

}


/* ==========================================
   21. RECORD COMPLETED GAME
========================================== */

function recordGame(result) {

    const entry = {

        result: result,

        difficulty: difficultySelect.value,

        date: new Date().toLocaleString()

    };

    history.unshift(entry);

    // Save scores and history

    saveGameData();

    updateStatistics();

    updateHistory();

}


/* ==========================================
   22. UPDATE STATISTICS
========================================== */

function updateStatistics() {

    const total = history.length;

    const humanWins = scores.X;

    const draws = scores.draw;

    let winRate = 0;

    let drawRate = 0;

    if (total > 0) {

        winRate = (humanWins / total) * 100;

        drawRate = (draws / total) * 100;

    }

    totalGamesText.textContent = total;

    winRateText.textContent =
        winRate.toFixed(1) + "%";

    drawRateText.textContent =
        drawRate.toFixed(1) + "%";

}


/* ==========================================
   23. UPDATE GAME HISTORY
========================================== */

function updateHistory() {

    gameHistory.innerHTML = "";

    historyCount.textContent =
        `${history.length} games`;

    if (history.length === 0) {

        const emptyMessage = document.createElement("li");

        emptyMessage.className = "empty-history";

        emptyMessage.textContent = "No games played yet.";

        gameHistory.appendChild(emptyMessage);

        return;

    }

    // Display latest 10 games

    history.slice(0, 10).forEach((game, index) => {

        const item = document.createElement("li");

        const gameInfo = document.createElement("span");

        const result = document.createElement("span");

        gameInfo.textContent =
            `Game ${history.length - index} • ${game.difficulty.toUpperCase()}`;

        result.className = "history-result";

        if (game.result === "win") {

            result.textContent = "You Won";

            result.classList.add("win");

        } else if (game.result === "loss") {

            result.textContent = "AI Won";

            result.classList.add("loss");

        } else {

            result.textContent = "Draw";

            result.classList.add("draw");

        }

        item.appendChild(gameInfo);

        item.appendChild(result);

        item.title = game.date || "";

        gameHistory.appendChild(item);

    });

}


/* ==========================================
   24. RESTART GAME
========================================== */

function restartGame() {

    // Cancel pending AI move

    gameNumber++;

    board = ["", "", "", "", "", "", "", "", ""];

    currentPlayer = "X";

    gameActive = true;

    aiThinking = false;

    cells.forEach(cell => {

        cell.textContent = "";

        cell.className = "cell";

        cell.disabled = false;

    });

    statusText.textContent = "Your turn! Play X";

    aiExplanation.textContent =
        "I'm ready! Make your first move.";

    aiIndicator?.classList.remove("thinking");

    updateActivePlayer();

}


/* ==========================================
   25. RESET SCORES AND HISTORY
========================================== */

function resetScores() {

    const confirmReset = confirm(
        "Are you sure you want to reset all scores and game history?"
    );

    if (!confirmReset) {

        return;

    }

    scores = {

        X: 0,

        O: 0,

        draw: 0

    };

    history = [];

    saveGameData();

    updateScores();

    updateStatistics();

    updateHistory();

    restartGame();

}


/* ==========================================
   26. THEME SWITCHING
========================================== */

function applyTheme(theme) {

    document.body.classList.toggle(
        "light-theme",
        theme === "light"
    );

    if (themeToggle) {

        themeToggle.textContent =
            theme === "light"
                ? "🌙 Dark Mode"
                : "☀️ Light Mode";

    }

    try {

        localStorage.setItem(
            "ticTacToeTheme",
            theme
        );

    } catch (error) {

        console.error("Unable to save theme:", error);

    }

}


// Restore saved theme

let savedTheme = "dark";

try {

    savedTheme =
        localStorage.getItem("ticTacToeTheme") || "dark";

} catch (error) {

    console.error("Unable to load theme:", error);

}

applyTheme(savedTheme);


// Theme button event

if (themeToggle) {

    themeToggle.addEventListener("click", () => {

        const isLight =
            document.body.classList.contains("light-theme");

        applyTheme(
            isLight ? "dark" : "light"
        );

    });

}


/* ==========================================
   27. EVENT LISTENERS
========================================== */


// Human clicks a cell

cells.forEach(cell => {

    cell.addEventListener(
        "click",
        handleCellClick
    );

});


// Restart game

restartBtn.addEventListener(
    "click",
    restartGame
);


// Reset all scores and history

resetScoreBtn.addEventListener(
    "click",
    resetScores
);


// Change difficulty

difficultySelect.addEventListener(
    "change",
    restartGame
);


/* ==========================================
   28. INITIALIZE GAME
========================================== */

updateScores();

updateStatistics();

updateHistory();

updateActivePlayer();

console.log("Tic Tac Toe AI initialized successfully!");
