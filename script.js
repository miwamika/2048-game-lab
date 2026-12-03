let board = [];
let score = 0;
let bestScore = 0;
let history = [];
let gameOver = false;

const SIZE = 4;

const tileColors = {
    2: { bg: '#eee4da', color: '#776e65' },
    4: { bg: '#ede0c8', color: '#776e65' },
    8: { bg: '#f2b179', color: '#f9f6f2' },
    16: { bg: '#f59563', color: '#f9f6f2' },
    32: { bg: '#f67c5f', color: '#f9f6f2' },
    64: { bg: '#f65e3b', color: '#f9f6f2' },
    128: { bg: '#edcf72', color: '#f9f6f2' },
    256: { bg: '#edcc61', color: '#f9f6f2' },
    512: { bg: '#edc850', color: '#f9f6f2' },
    1024: { bg: '#edc53f', color: '#f9f6f2' },
    2048: { bg: '#edc22e', color: '#f9f6f2' }
};

function init() {
    createGrid();
    loadGame();
    setupEventListeners();
    render();
}

function createGrid() {
    const grid = document.getElementById('grid');
    grid.innerHTML = '';
    for (let i = 0; i < SIZE * SIZE; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        grid.appendChild(cell);
    }
}

function loadGame() {
    const saved = localStorage.getItem('2048game');
    if (saved) {
        const data = JSON.parse(saved);
        board = data.board;
        score = data.score;
        bestScore = data.bestScore || 0;
        history = data.history || [];
        gameOver = data.gameOver || false;
    } else {
        newGame();
    }
    updateScore();
}

function newGame() {
    board = Array(SIZE).fill().map(() => Array(SIZE).fill(0));
    score = 0;
    history = [];
    gameOver = false;
    addRandomTile();
    addRandomTile();
    saveGame();
}

function addRandomTile() {
    const empty = [];
    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            if (board[r][c] === 0) empty.push({ r, c });
        }
    }
    if (empty.length > 0) {
        const { r, c } = empty[Math.floor(Math.random() * empty.length)];
        board[r][c] = Math.random() < 0.9 ? 2 : 4;
    }
}

function saveGame() {
    localStorage.setItem('2048game', JSON.stringify({
        board,
        score,
        bestScore,
        history,
        gameOver
    }));
}

function move(direction) {
    if (gameOver) return;
    
    const oldBoard = JSON.stringify(board);
    const oldScore = score;
    
    let moved = false;
    
    if (direction === 'left') {
        for (let r = 0; r < SIZE; r++) {
            const row = board[r].filter(v => v !== 0);
            for (let i = 0; i < row.length - 1; i++) {
                if (row[i] === row[i + 1]) {
                    row[i] *= 2;
                    score += row[i];
                    row.splice(i + 1, 1);
                }
            }
            while (row.length < SIZE) row.push(0);
            if (JSON.stringify(board[r]) !== JSON.stringify(row)) moved = true;
            board[r] = row;
        }
    } else if (direction === 'right') {
        for (let r = 0; r < SIZE; r++) {
            const row = board[r].filter(v => v !== 0);
            for (let i = row.length - 1; i > 0; i--) {
                if (row[i] === row[i - 1]) {
                    row[i] *= 2;
                    score += row[i];
                    row.splice(i - 1, 1);
                    i--;
                }
            }
            while (row.length < SIZE) row.unshift(0);
            if (JSON.stringify(board[r]) !== JSON.stringify(row)) moved = true;
            board[r] = row;
        }
    } else if (direction === 'up') {
        for (let c = 0; c < SIZE; c++) {
            const col = [];
            for (let r = 0; r < SIZE; r++) {
                if (board[r][c] !== 0) col.push(board[r][c]);
            }
            for (let i = 0; i < col.length - 1; i++) {
                if (col[i] === col[i + 1]) {
                    col[i] *= 2;
                    score += col[i];
                    col.splice(i + 1, 1);
                }
            }
            while (col.length < SIZE) col.push(0);
            for (let r = 0; r < SIZE; r++) {
                if (board[r][c] !== col[r]) moved = true;
                board[r][c] = col[r];
            }
        }
    } else if (direction === 'down') {
        for (let c = 0; c < SIZE; c++) {
            const col = [];
            for (let r = 0; r < SIZE; r++) {
                if (board[r][c] !== 0) col.push(board[r][c]);
            }
            for (let i = col.length - 1; i > 0; i--) {
                if (col[i] === col[i - 1]) {
                    col[i] *= 2;
                    score += col[i];
                    col.splice(i - 1, 1);
                    i--;
                }
            }
            while (col.length < SIZE) col.unshift(0);
            for (let r = 0; r < SIZE; r++) {
                if (board[r][c] !== col[r]) moved = true;
                board[r][c] = col[r];
            }
        }
    }
    
    if (moved) {
        history.push({ board: JSON.parse(oldBoard), score: oldScore });
        addRandomTile();
        updateScore();
        render();
        saveGame();
        
        if (isGameOver()) {
            gameOver = true;
            saveGame();
            showGameOver();
        }
    }
}

function undo() {
    if (history.length === 0 || gameOver) return;
    
    const last = history.pop();
    board = last.board;
    score = last.score;
    updateScore();
    render();
    saveGame();
}

function isGameOver() {
    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            if (board[r][c] === 0) return false;
            if (c < SIZE - 1 && board[r][c] === board[r][c + 1]) return false;
            if (r < SIZE - 1 && board[r][c] === board[r + 1][c]) return false;
        }
    }
    return true;
}

function updateScore() {
    document.getElementById('score').textContent = score;
    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem('2048best', bestScore);
    }
    document.getElementById('best').textContent = bestScore;
}

function render() {
    const tiles = document.getElementById('tiles');
    tiles.innerHTML = '';
    
    const container = document.getElementById('gameContainer');
    const size = container.offsetWidth - 24;
    const cellSize = (size - 12 * 3) / 4;
    
    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            if (board[r][c] !== 0) {
                const tile = document.createElement('div');
                const value = board[r][c];
                tile.className = 'tile tile-new';
                tile.textContent = value;
                
                const colors = tileColors[value] || { bg: '#3c3a32', color: '#f9f6f2' };
                tile.style.background = colors.bg;
                tile.style.color = colors.color;
                
                if (value > 512) tile.style.fontSize = '24px';
                if (value > 2048) tile.style.fontSize = '20px';
                
                const x = c * (cellSize + 12);
                const y = r * (cellSize + 12);
                tile.style.width = cellSize + 'px';
                tile.style.height = cellSize + 'px';
                tile.style.left = x + 'px';
                tile.style.top = y + 'px';
                
                tiles.appendChild(tile);
            }
        }
    }
}

function showGameOver() {
    document.getElementById('gameOver').classList.remove('hidden');
    document.getElementById('saveForm').classList.remove('hidden');
    document.getElementById('savedMessage').classList.add('hidden');
    document.getElementById('nameInput').value = '';
}

function saveScore() {
    const name = document.getElementById('nameInput').value.trim();
    if (!name) return;
    
    const leaders = JSON.parse(localStorage.getItem('2048leaders') || '[]');
    leaders.push({
        name,
        score,
        date: new Date().toLocaleDateString('ru-RU')
    });
    leaders.sort((a, b) => b.score - a.score);
    localStorage.setItem('2048leaders', JSON.stringify(leaders.slice(0, 10)));
    
    document.getElementById('saveForm').classList.add('hidden');
    document.getElementById('savedMessage').classList.remove('hidden');
}

function showLeaders() {
    const leaders = JSON.parse(localStorage.getItem('2048leaders') || '[]');
    const list = document.getElementById('leadersList');
    
    if (leaders.length === 0) {
        list.innerHTML = '<p>Пока нет рекордов</p>';
    } else {
        let html = '<table><tr><th>#</th><th>Имя</th><th>Очки</th><th>Дата</th></tr>';
        leaders.forEach((l, i) => {
            html += `<tr><td>${i + 1}</td><td>${l.name}</td><td>${l.score}</td><td>${l.date}</td></tr>`;
        });
        html += '</table>';
        list.innerHTML = html;
    }
    
    document.getElementById('leadersModal').classList.remove('hidden');
}

function setupEventListeners() {
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') move('left');
        else if (e.key === 'ArrowRight') move('right');
        else if (e.key === 'ArrowUp') move('up');
        else if (e.key === 'ArrowDown') move('down');
    });
    
    document.getElementById('newGameBtn').addEventListener('click', () => {
        newGame();
        document.getElementById('gameOver').classList.add('hidden');
        render();
    });
    
    document.getElementById('undoBtn').addEventListener('click', undo);
    
    document.getElementById('leadersBtn').addEventListener('click', showLeaders);
    
    document.getElementById('closeModal').addEventListener('click', () => {
        document.getElementById('leadersModal').classList.add('hidden');
    });
    
    document.getElementById('saveScoreBtn').addEventListener('click', saveScore);
    
    document.getElementById('restartBtn').addEventListener('click', () => {
        newGame();
        document.getElementById('gameOver').classList.add('hidden');
        render();
    });
    
    document.querySelectorAll('.mobile-controls button').forEach(btn => {
        btn.addEventListener('click', () => {
            move(btn.dataset.dir);
        });
    });
    
    window.addEventListener('resize', render);
}

init();