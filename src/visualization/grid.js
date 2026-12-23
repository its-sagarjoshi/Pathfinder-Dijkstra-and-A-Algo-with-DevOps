export let ROWS = 25;
export let COLS = 40;

export let grid = [];
export let startNode = null;
export let finishNode = null;
export let selectedTool = "wall";

const gridElement = document.getElementById("grid");
let isPointerDown = false;
let locked = false;
let lastPainted = null;
let resizeTimer;

function dimensionsForViewport() {
  if (window.innerWidth <= 600) return { rows: 18, cols: 24 };
  if (window.innerWidth <= 900) return { rows: 22, cols: 32 };
  return { rows: 25, cols: 40 };
}

function makeNode(row, col) {
  return { row, col, isWall: false, isStart: false, isFinish: false };
}

export function initializeGrid() {
  const dimensions = dimensionsForViewport();
  ROWS = dimensions.rows;
  COLS = dimensions.cols;
  gridElement.style.setProperty("--grid-cols", COLS);

  grid = Array.from({ length: ROWS }, (_, row) =>
    Array.from({ length: COLS }, (_, col) => makeNode(row, col))
  );

  startNode = grid[Math.floor(ROWS / 2)][Math.max(1, Math.floor(COLS * 0.15))];
  finishNode = grid[Math.floor(ROWS / 2)][Math.min(COLS - 2, Math.floor(COLS * 0.85))];
  startNode.isStart = true;
  finishNode.isFinish = true;
  renderGrid();
}

function resizeGrid() {
  if (locked) return;
  const next = dimensionsForViewport();
  if (next.rows === ROWS && next.cols === COLS) return;

  const oldGrid = grid;
  const oldRows = ROWS;
  const oldCols = COLS;
  const oldStart = startNode;
  const oldFinish = finishNode;

  ROWS = next.rows;
  COLS = next.cols;
  gridElement.style.setProperty("--grid-cols", COLS);
  grid = Array.from({ length: ROWS }, (_, row) =>
    Array.from({ length: COLS }, (_, col) => makeNode(row, col))
  );

  // Preserve the obstacle layout proportionally when rotating/resizing.
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const oldRow = Math.min(oldRows - 1, Math.round(row * (oldRows - 1) / (ROWS - 1)));
      const oldCol = Math.min(oldCols - 1, Math.round(col * (oldCols - 1) / (COLS - 1)));
      grid[row][col].isWall = Boolean(oldGrid[oldRow]?.[oldCol]?.isWall);
    }
  }

  const mapPosition = node => ({
    row: Math.min(ROWS - 1, Math.round(node.row * (ROWS - 1) / (oldRows - 1))),
    col: Math.min(COLS - 1, Math.round(node.col * (COLS - 1) / (oldCols - 1)))
  });
  const startPos = mapPosition(oldStart);
  const finishPos = mapPosition(oldFinish);
  startNode = grid[startPos.row][startPos.col];
  finishNode = grid[finishPos.row][finishPos.col];

  // Keep the two markers distinct and clear any wall beneath them.
  if (startNode === finishNode) finishNode = grid[finishPos.row][Math.min(COLS - 1, finishPos.col + 1)];
  startNode.isWall = false;
  finishNode.isWall = false;
  startNode.isStart = true;
  finishNode.isFinish = true;
  renderGrid();
}

window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(resizeGrid, 160);
});

export function renderGrid() {
  const fragment = document.createDocumentFragment();
  for (const row of grid) {
    for (const node of row) {
      const cell = document.createElement("div");
      cell.className = "node";
      cell.dataset.row = node.row;
      cell.dataset.col = node.col;
      cell.setAttribute("role", "button");
      cell.setAttribute("aria-label", `Row ${node.row + 1}, column ${node.col + 1}`);
      cell.setAttribute("aria-pressed", String(node.isWall));
      if (node.isWall) cell.classList.add("wall");
      if (node.isStart) cell.classList.add("start");
      if (node.isFinish) cell.classList.add("finish");
      fragment.appendChild(cell);
    }
  }
  gridElement.replaceChildren(fragment);
}

export function updateNode(node) {
  const cell = gridElement.querySelector(`[data-row="${node.row}"][data-col="${node.col}"]`);
  if (!cell) return;
  cell.className = "node";
  if (node.isWall) cell.classList.add("wall");
  if (node.isStart) cell.classList.add("start");
  if (node.isFinish) cell.classList.add("finish");
  cell.setAttribute("aria-pressed", String(node.isWall));
}

export function setTool(tool) { selectedTool = tool; }
export function setGridLocked(value) { locked = value; }

function nodeFromElement(element) {
  const cell = element?.closest?.(".node");
  if (!cell || !gridElement.contains(cell)) return null;
  const row = Number(cell.dataset.row);
  const col = Number(cell.dataset.col);
  return grid[row]?.[col] ?? null;
}

function paintNode(node) {
  if (!node || locked) return;
  if (selectedTool === "start") {
    if (node.isWall || node.isFinish || node === startNode) return;
    startNode.isStart = false;
    startNode = node;
    node.isStart = true;
    renderGrid();
    return;
  }
  if (selectedTool === "finish") {
    if (node.isWall || node.isStart || node === finishNode) return;
    finishNode.isFinish = false;
    finishNode = node;
    node.isFinish = true;
    renderGrid();
    return;
  }
  if (node.isStart || node.isFinish) return;
  if (selectedTool === "wall") node.isWall = true;
  if (selectedTool === "erase") node.isWall = false;
  updateNode(node);
}

gridElement.addEventListener("pointerdown", event => {
  if (locked || (event.pointerType === "mouse" && event.button !== 0)) return;
  const node = nodeFromElement(event.target);
  if (!node) return;
  event.preventDefault();
  isPointerDown = true;
  lastPainted = node;
  try { gridElement.setPointerCapture(event.pointerId); } catch {}
  paintNode(node);
});

document.addEventListener("pointermove", event => {
  if (!isPointerDown || locked) return;
  const node = nodeFromElement(document.elementFromPoint(event.clientX, event.clientY));
  if (!node || node === lastPainted) return;
  lastPainted = node;
  paintNode(node);
});

function endPointer() { isPointerDown = false; lastPainted = null; }
document.addEventListener("pointerup", endPointer);
document.addEventListener("pointercancel", endPointer);

export function clearWalls() {
  for (const row of grid) for (const node of row) node.isWall = false;
  renderGrid();
}
export function resetGrid() { initializeGrid(); }
export function generateRandomMaze() {
  for (const row of grid) {
    for (const node of row) {
      if (!node.isStart && !node.isFinish) node.isWall = Math.random() < 0.28;
    }
  }
  renderGrid();
}
