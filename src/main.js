import "./style.css";

import {
  grid,
  startNode,
  finishNode,
  initializeGrid,
  renderGrid,
  setTool,
  setGridLocked,
  clearWalls,
  resetGrid,
  generateRandomMaze
} from "./visualization/grid.js";

import { dijkstra } from "./algorithms/dijkstra.js";
import { astar } from "./algorithms/astar.js";

import {
  animateResult,
  pauseAnimation,
  resumeAnimation,
  stopAnimation,
  isPaused
} from "./visualization/animation.js";

const $ = (id) => document.getElementById(id);

const algorithmSelect = $("algorithm");
const startBtn = $("startBtn");
const pauseBtn = $("pauseBtn");
const resetBtn = $("resetBtn");
const speedInput = $("speed");

let isRunning = false;
let hasRun = false;

const explanations = {
  dijkstra: {
    title: "Dijkstra's Algorithm",
    text: "Dijkstra explores nodes according to their accumulated distance from the start. With non-negative edge weights, it guarantees an optimal path."
  },
  astar: {
    title: "A* Search Algorithm",
    text: "A* combines the cost already travelled with an estimate of the remaining distance. Manhattan distance guides the search toward the destination."
  }
};

function updateExplanation() {
  const algorithm = algorithmSelect.value;
  $("explanationTitle").textContent = explanations[algorithm].title;
  $("explanationText").textContent = explanations[algorithm].text;
  $("algorithmStat").textContent = algorithm.toUpperCase();
}

function resetStatistics() {
  $("visitedStat").textContent = "0";
  $("pathStat").textContent = "—";
  $("timeStat").textContent = "0 ms";
}

function setToolbarEnabled(enabled) {
  document.querySelectorAll(".toolbar button, #clearWalls, #clearBoard, #algorithm")
    .forEach(element => { element.disabled = !enabled; });
  setGridLocked(!enabled);
}

function clearSearchDisplay() {
  stopAnimation();
  renderGrid();
  resetStatistics();
  isRunning = false;
  hasRun = false;
  setToolbarEnabled(true);
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  pauseBtn.textContent = "Pause";
}

async function startVisualization() {
  if (isRunning) return;

  if (hasRun) clearSearchDisplay();

  isRunning = true;
  hasRun = true;
  setToolbarEnabled(false);
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  pauseBtn.textContent = "Pause";
  resetStatistics();

  const algorithmName = algorithmSelect.value;
  const startedAt = performance.now();

  // Algorithms return data; they do not manipulate the UI.
  const result = algorithmName === "dijkstra"
    ? dijkstra(grid, startNode, finishNode)
    : astar(grid, startNode, finishNode);

  const computationTime = performance.now() - startedAt;
  $("visitedStat").textContent = String(result.visitedNodes.length);
  $("timeStat").textContent = `${computationTime.toFixed(3)} ms`;
  $("pathStat").textContent = result.found ? String(result.pathCost) : "No path";

  if (!result.found) {
    $("resultMessage").textContent = "No route exists. Try removing walls or generating a new maze.";
  } else {
    $("resultMessage").textContent = "Search complete. Animating explored nodes and the final path…";
  }

  const completed = await animateResult(
    result,
    Number(speedInput.value),
    progress => {
      $("visitedStat").textContent = String(progress.visited);
      $("pathStat").textContent = result.found ? String(result.pathCost) : "No path";
    }
  );

  // A reset can cancel the animation while it is awaiting.
  if (!completed) return;

  isRunning = false;
  setToolbarEnabled(true);
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  pauseBtn.textContent = "Pause";

  $("resultMessage").textContent = result.found
    ? `Path found! Cost: ${result.pathCost} moves. ${result.visitedNodes.length} nodes explored.`
    : "No path was found. Try a different maze.";
}

function resetEverything() {
  stopAnimation();
  isRunning = false;
  hasRun = false;
  resetGrid();
  resetStatistics();
  setToolbarEnabled(true);
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  pauseBtn.textContent = "Pause";
  $("resultMessage").textContent = "Board reset. Ready for a new search.";
  updateExplanation();
}

function togglePause() {
  if (!isRunning) return;

  if (isPaused()) {
    resumeAnimation();
    pauseBtn.textContent = "Pause";
    $("resultMessage").textContent = "Animation resumed.";
  } else {
    pauseAnimation();
    pauseBtn.textContent = "Resume";
    $("resultMessage").textContent = "Animation paused.";
  }
}

algorithmSelect.addEventListener("change", () => {
  updateExplanation();
  $("resultMessage").textContent = "Algorithm changed. Ready to search.";
});

document.querySelectorAll(".tool-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tool-btn").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    setTool(button.dataset.tool);
  });
});

startBtn.addEventListener("click", startVisualization);
pauseBtn.addEventListener("click", togglePause);
resetBtn.addEventListener("click", clearSearchDisplay);

$("clearWalls").addEventListener("click", () => {
  clearSearchDisplay();
  clearWalls();
  $("resultMessage").textContent = "All walls cleared.";
});

$("clearBoard").addEventListener("click", resetEverything);

$("randomMaze").addEventListener("click", () => {
  clearSearchDisplay();
  generateRandomMaze();
  $("resultMessage").textContent = "Random walls generated. Start a search when ready.";
});

speedInput.addEventListener("input", () => {
  $("speedValue").textContent = speedInput.value;
});

initializeGrid();
updateExplanation();
resetStatistics();
