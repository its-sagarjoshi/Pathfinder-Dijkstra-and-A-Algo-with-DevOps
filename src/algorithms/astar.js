import { PriorityQueue } from "./priorityQueue.js";
import { getNeighbors, reconstructPath } from "./helpers.js";

// Manhattan distance is admissible and consistent for four-way,
// equal-cost movement.
function heuristic(a, b) {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

export function astar(grid, start, finish) {
  const startedAt = performance.now();
  const openSet = new PriorityQueue();
  const gScore = new Map([[start, 0]]);
  const fScore = new Map([[start, heuristic(start, finish)]]);
  const previous = new Map();
  const closedSet = new Set();
  const visitedNodes = [];

  openSet.enqueue(start, fScore.get(start));

  while (!openSet.isEmpty()) {
    const { value: current, priority } = openSet.dequeue();

    // Discard stale entries left in the heap after a better route was found.
    if (priority !== fScore.get(current)) continue;
    if (closedSet.has(current)) continue;

    closedSet.add(current);
    visitedNodes.push(current);

    if (current === finish) break;

    for (const neighbor of getNeighbors(grid, current)) {
      if (closedSet.has(neighbor)) continue;

      const tentativeG = gScore.get(current) + 1;

      if (tentativeG < (gScore.get(neighbor) ?? Infinity)) {
        previous.set(neighbor, current);
        gScore.set(neighbor, tentativeG);

        const estimate = tentativeG + heuristic(neighbor, finish);
        fScore.set(neighbor, estimate);
        openSet.enqueue(neighbor, estimate);
      }
    }
  }

  const path = reconstructPath(previous, start, finish);
  const found = path.length > 0;

  return {
    visitedNodes,
    path,
    pathCost: found ? path.length - 1 : Infinity,
    executionTime: performance.now() - startedAt,
    found
  };
}
