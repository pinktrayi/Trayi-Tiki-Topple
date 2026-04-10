// Game State & Constants
const TOKENS = ['💖', '🌸', '🎀', '🧸', '✨'];
const TOTAL_CELLS = 11;
const MAX_TURNS = 20;

let board = [];
let currentPlayer = 1;
let turnCount = 1;
let selectedCellIndex = null;
let player1Goals = [];
let player2Goals = [];

// Screen Management
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => screen.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

// Initialization
function startGame() {
    // Reset Board (Array of 11 arrays)
    board = Array(TOTAL_CELLS).fill().map(() => []);
    board[0] = [...TOKENS]; // All tokens start in a stack at cell 0
    
    // Reset Variables
    currentPlayer = 1;
    turnCount = 1;
    selectedCellIndex = null;
    
    // Assign random secret goals
    assignGoals();
    
    // Update UI
    updateHeaderUI();
    renderBoard();
    clearSelection();
}

function assignGoals() {
    let shuffledTokens = [...TOKENS].sort(() => 0.5 - Math.random());
    player1Goals = [shuffledTokens[0], shuffledTokens[1]];
    player2Goals = [shuffledTokens[2], shuffledTokens[3]];
    
    document.querySelector('#p1-goal span').innerText = player1Goals.join(' ');
    document.querySelector('#p2-goal span').innerText = player2Goals.join(' ');
}

// Board Rendering
function renderBoard() {
    const track = document.getElementById('track');
    track.innerHTML = '';
    
    for (let i = 0; i < TOTAL_CELLS; i++) {
        const cellDiv = document.createElement('div');
        cellDiv.className = 'cell';
        cellDiv.setAttribute('data-index', i);
        
        if (selectedCellIndex === i) {
            cellDiv.classList.add('selected');
        }
        
        // Add click listener to select stack
        cellDiv.onclick = () => selectCell(i);
        
        // Render tokens inside cell (Bottom to Top via CSS flex-direction: column-reverse)
        board[i].forEach(tokenSymbol => {
            const tokenDiv = document.createElement('div');
            tokenDiv.className = 'token';
            tokenDiv.innerText = tokenSymbol;
            cellDiv.appendChild(tokenDiv);
        });
        
        track.appendChild(cellDiv);
    }
}

// Interaction
function selectCell(index) {
    if (board[index].length === 0) return; // Ignore empty cells
    
    selectedCellIndex = index;
    renderBoard();
    
    // Show and update controls based on stack size
    document.getElementById('selection-hint').classList.add('hidden');
    const actionsPanel = document.getElementById('action-buttons');
    actionsPanel.classList.remove('hidden');
    
    const stackSize = board[index].length;
    const isNotLastCell = index < TOTAL_CELLS - 1;
    
    document.getElementById('btn-move1').disabled = !(stackSize >= 1 && isNotLastCell);
    document.getElementById('btn-move2').disabled = !(stackSize >= 2 && isNotLastCell);
    document.getElementById('btn-move3').disabled = !(stackSize >= 3 && isNotLastCell);
    document.getElementById('btn-reorder2').disabled = stackSize < 2;
    document.getElementById('btn-reorder3').disabled = stackSize < 3;
}

function clearSelection() {
    selectedCellIndex = null;
    document.getElementById('selection-hint').classList.remove('hidden');
    document.getElementById('action-buttons').classList.add('hidden');
    renderBoard();
}

// Core Actions
function performAction(type, amount) {
    if (selectedCellIndex === null) return;
    
    const currentStack = board[selectedCellIndex];
    
    if (type === 'move') {
        // Splice from the end (top) of the array
        const movingTokens = currentStack.splice(currentStack.length - amount, amount);
        // Push them onto the next cell
        board[selectedCellIndex + 1].push(...movingTokens);
        
    } else if (type === 'reorder') {
        if (amount === 2) {
            // Swap top 2: [..., A, B] -> [..., B, A]
            const len = currentStack.length;
            const temp = currentStack[len - 1];
            currentStack[len - 1] = currentStack[len - 2];
            currentStack[len - 2] = temp;
        } else if (amount === 3) {
            // Cycle top 3: [..., A, B, C] -> [..., C, A, B]
            const len = currentStack.length;
            const topToken = currentStack.pop();
            currentStack.splice(len - 3, 0, topToken);
        }
    }
    
    endTurn();
}

// Game Flow
function endTurn() {
    clearSelection();
    
    // Check End Conditions
    if (turnCount >= MAX_TURNS || board[TOTAL_CELLS - 1].length === TOKENS.length) {
        endGame();
        return;
    }
    
    // Switch Player & Increment turn
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    if (currentPlayer === 1) turnCount++;
    
    updateHeaderUI();
}

function updateHeaderUI() {
    const turnInd = document.getElementById('turn-indicator');
    turnInd.innerText = `Player ${currentPlayer}'s Turn`;
    turnInd.className = `stat-box player${currentPlayer}-turn`;
    
    document.getElementById('turn-count').innerText = turnCount;
}

// Scoring & End Game
function endGame() {
    // Generate Final Ranking
    // Highest cell index first, then highest in the stack
    let ranking = [];
    for (let i = TOTAL_CELLS - 1; i >= 0; i--) {
        for (let j = board[i].length - 1; j >= 0; j--) {
            ranking.push(board[i][j]);
        }
    }
    
    // Calculate Scores (1st = 50, 2nd = 40, etc.)
    let scores = {};
    ranking.forEach((token, index) => {
        scores[token] = (5 - index) * 10; 
    });
    
    let p1Score = player1Goals.reduce((sum, token) => sum + scores[token], 0);
    let p2Score = player2Goals.reduce((sum, token) => sum + scores[token], 0);
    
    // Update Results UI
    let winnerText = p1Score > p2Score ? "Player 1 Wins! 💖" : (p2Score > p1Score ? "Player 2 Wins! ✨" : "It's a Tie! 🎀");
    document.getElementById('winner-announcement').innerText = winnerText;
    document.getElementById('p1-score-text').innerText = `Player 1 Score: ${p1Score} pts`;
    document.getElementById('p2-score-text').innerText = `Player 2 Score: ${p2Score} pts`;
    
    let rankingHtml = "<strong>Final Rankings:</strong><br>";
    ranking.forEach((token, index) => {
        rankingHtml += `${index + 1}. ${token} (${scores[token]} pts)<br>`;
    });
    document.getElementById('final-ranking').innerHTML = rankingHtml;
    
    showScreen('results-screen');
}