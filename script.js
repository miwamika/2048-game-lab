let board = [];
let score = 0;
let bestScore = 0;
let history = [];
let isGameOver = false;
let tileId = 0;
let tiles = {};

const SIZE = 4;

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
    const savedBest = localStorage.getItem('2048best');
    
    if (savedBest) bestScore = parseInt(savedBest);
    
    if (saved) {
        const data = JSON.parse(saved);
        board = data.board;
        score = data.score;
        history = data.history || [];
        isGameOver = data.isGameOver || false;
        tiles = data.tiles || {};
        tileId = data.tileId || 0;
    } else {
        newGame();
    }
    updateScore();
    
    if (isGameOver) {
        showGameOver();
    }
}

function newGame() {
    board = Array(SIZE).fill().map(() => Array(SIZE).fill(0));
    score = 0;
    history = [];
    isGameOver = false;
    tiles = {};
    tileId = 0;
    
    // Случайное количество начальных тайлов (1-3)
    const initialTiles = Math.floor(Math.random() * 3) + 1;
    for (let i = 0; i < initialTiles; i++) {
        addRandomTile();
    }
    saveGame();
    document.getElementById('gameOver').classList.add('hidden');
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
        const value = Math.random() < 0.9 ? 2 : 4;
        board[r][c] = value;
        
        const id = ++tileId;
        tiles[id] = { r, c, value, isNew: true };
    }
}

function saveGame() {
    localStorage.setItem('2048game', JSON.stringify({
        board,
        score,
        history,
        isGameOver,
        tiles,
        tileId
    }));
}

function move(direction) {
    if (isGameOver) return;
    
    const oldBoard = JSON.parse(JSON.stringify(board));
    const oldScore = score;
    const oldTiles = JSON.parse(JSON.stringify(tiles));
    
    let moved = false;
    const newTiles = {};
    const mergedTiles = [];
    
    if (direction === 'left') {
        for (let r = 0; r < SIZE; r++) {
            let row = [];
            for (let c = 0; c < SIZE; c++) {
                if (board[r][c] !== 0) {
                    row.push({ value: board[r][c], fromC: c });
                }
            }
            
            let merged = [];
            for (let i = 0; i < row.length; i++) {
                if (i < row.length - 1 && row[i].value === row[i + 1].value) {
                    merged.push({ value: row[i].value * 2, merged: true });
                    score += row[i].value * 2;
                    i++;
                } else {
                    merged.push({ value: row[i].value, merged: false });
                }
            }
            
            while (merged.length < SIZE) merged.push({ value: 0, merged: false });
            
            for (let c = 0; c < SIZE; c++) {
                if (board[r][c] !== merged[c].value) moved = true;
                board[r][c] = merged[c].value;
                
                if (merged[c].value !== 0) {
                    const id = ++tileId;
                    newTiles[id] = { r, c, value: merged[c].value };
                    if (merged[c].merged) mergedTiles.push(id);
                }
            }
        }
    } else if (direction === 'right') {
        for (let r = 0; r < SIZE; r++) {
            let row = [];
            for (let c = SIZE - 1; c >= 0; c--) {
                if (board[r][c] !== 0) {
                    row.push({ value: board[r][c], fromC: c });
                }
            }
            
            let merged = [];
            for (let i = 0; i < row.length; i++) {
                if (i < row.length - 1 && row[i].value === row[i + 1].value) {
                    merged.push({ value: row[i].value * 2, merged: true });
                    score += row[i].value * 2;
                    i++;
                } else {
                    merged.push({ value: row[i].value, merged: false });
                }
            }
            
            while (merged.length < SIZE) merged.push({ value: 0, merged: false });
            merged.reverse();
            
            for (let c = 0; c < SIZE; c++) {
                if (board[r][c] !== merged[c].value) moved = true;
                board[r][c] = merged[c].value;
                
                if (merged[c].value !== 0) {
                    const id = ++tileId;
                    newTiles[id] = { r, c, value: merged[c].value };
                    if (merged[c].merged) mergedTiles.push(id);
                }
            }
        }
    } else if (direction === 'up') {
        for (let c = 0; c < SIZE; c++) {
            let col = [];
            for (let r = 0; r < SIZE; r++) {
                if (board[r][c] !== 0) {
                    col.push({ value: board[r][c], fromR: r });
                }
            }
            
            let merged = [];
            for (let i = 0; i < col.length; i++) {
                if (i < col.length - 1 && col[i].value === col[i + 1].value) {
                    merged.push({ value: col[i].value * 2, merged: true });
                    score += col[i].value * 2;
                    i++;
                } else {
                    merged.push({ value: col[i].value, merged: false });
                }
            }
            
            while (merged.length < SIZE) merged.push({ value: 0, merged: false });
            
            for (let r = 0; r < SIZE; r++) {
                if (board[r][c] !== merged[r].value) moved = true;
                board[r][c] = merged[r].value;
                
                if (merged[r].value !== 0) {
                    const id = ++tileId;
                    newTiles[id] = { r, c, value: merged[r].value };
                    if (merged[r].merged) mergedTiles.push(id);
                }
            }
        }
    } else if (direction === 'down') {
        for (let c = 0; c < SIZE; c++) {
            let col = [];
            for (let r = SIZE - 1; r >= 0; r--) {
                if (board[r][c] !== 0) {
                    col.push({ value: board[r][c], fromR: r });
                }
            }
            
            let merged = [];
            for (let i = 0; i < col.length; i++) {
                if (i < col.length - 1 && col[i].value === col[i + 1].value) {
                    merged.push({ value: col[i].value * 2, merged: true });
                    score += col[i].value * 2;
                    i++;
                } else {
                    merged.push({ value: col[i].value, merged: false });
                }
            }
            
            while (merged.length < SIZE) merged.push({ value: 0, merged: false });
            merged.reverse();
            
            for (let r = 0; r < SIZE; r++) {
                if (board[r][c] !== merged[r].value) moved = true;
                board[r][c] = merged[r].value;
                
                if (merged[r].value !== 0) {
                    const id = ++tileId;
                    newTiles[id] = { r, c, value: merged[r].value };
                    if (merged[r].merged) mergedTiles.push(id);
                }
            }
        }
    }
    
    if (moved) {
        history.push({ board: oldBoard, score: oldScore, tiles: oldTiles, tileId: tileId - Object.keys(newTiles).length });
        tiles = newTiles;
        
        // Случайное количество новых тайлов (1-2)
        const newTilesCount = Math.random() < 0.5 ? 1 : 2;
        for (let i = 0; i < newTilesCount; i++) {
            addRandomTile();
        }
        
        updateScore();
        render(mergedTiles);
        saveGame();
        
        if (checkGameOver()) {
            isGameOver = true;
            saveGame();
            showGameOver();
        }
    }
}

function undo() {
    if (history.length === 0 || isGameOver) return;
    const last = history.pop();
    board = last.board;
    score = last.score;
    tiles = last.tiles;
    tileId = last.tileId;
    updateScore();
    render();
    saveGame();
}

function checkGameOver() {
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

function render(mergedTiles = []) {
    const tilesContainer = document.getElementById('tiles');
    tilesContainer.innerHTML = '';
    
    const container = document.getElementById('gameContainer');
    const size = container.offsetWidth - 24;
    const cellSize = (size - 12 * 3) / 4;
    
    for (const id in tiles) {
        const tile = tiles[id];
        const tileEl = document.createElement('div');
        tileEl.className = `tile tile-${tile.value}`;
        
        if (tile.isNew) {
            tileEl.classList.add('tile-new');
            tile.isNew = false;
        }
        
        if (mergedTiles.includes(parseInt(id))) {
            tileEl.classList.add('tile-merged');
        }
        
        tileEl.textContent = tile.value;
        
        const x = tile.c * (cellSize + 12);
        const y = tile.r * (cellSize + 12);
        tileEl.style.width = cellSize + 'px';
        tileEl.style.height = cellSize + 'px';
        tileEl.style.setProperty('--tx', x + 'px');
        tileEl.style.setProperty('--ty', y + 'px');
        tileEl.style.transform = `translate(${x}px, ${y}px)`;
        
        tilesContainer.appendChild(tileEl);
    }
}

function showGameOver() {
    const overlay = document.getElementById('gameOver');
    overlay.classList.remove('hidden');
    document.getElementById('saveSection').classList.remove('hidden');
    document.getElementById('savedMessage').classList.add('hidden');
    document.getElementById('nameInput').value = '';
}

function saveScore() {
    const name = document.getElementById('nameInput').value.trim();
    if (!name) {
        alert('Пожалуйста, введите имя');
        return;
    }
    
    const leaders = JSON.parse(localStorage.getItem('2048leaders') || '[]');
    leaders.push({
        name: name,
        score: score,
        date: new Date().toLocaleDateString('ru-RU')
    });
    leaders.sort((a, b) => b.score - a.score);
    localStorage.setItem('2048leaders', JSON.stringify(leaders.slice(0, 10)));
    
    document.getElementById('saveSection').classList.add('hidden');
    document.getElementById('savedMessage').classList.remove('hidden');
}

function showLeaders() {
    const leaders = JSON.parse(localStorage.getItem('2048leaders') || '[]');
    const list = document.getElementById('leadersList');
    
    if (leaders.length === 0) {
        list.innerHTML = '<p style="text-align:center; color:#667eea;">Пока нет рекордов</p>';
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
        if (e.key === 'ArrowLeft') { e.preventDefault(); move('left'); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); move('right'); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); move('up'); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); move('down'); }
    });
    
    document.getElementById('newGameBtn').addEventListener('click', () => {
        newGame();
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
        render();
    });
    
    document.querySelectorAll('.mobile-controls button').forEach(btn => {
        btn.addEventListener('click', () => move(btn.dataset.dir));
    });
    
    window.addEventListener('resize', () => render());
}

init();