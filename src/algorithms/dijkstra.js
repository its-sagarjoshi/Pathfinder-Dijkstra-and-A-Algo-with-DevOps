import { PriorityQueue } from "./priorityQueue.js";
import { getNeighbors, reconstructPath } from "./helpers.js";

export function dijkstra(grid, start, finish) {
  const startedAt = performance.now();
  const queue = new PriorityQueue();
  const distances = new Map([[start, 0]]);
  const previous = new Map();
  const settled = new Set();
  const visitedNodes = [];

  queue.enqueue(start, 0);

  while (!queue.isEmpty()) {
    const { value: current, priority: queuedDistance } = queue.dequeue();

    // Skip duplicate or outdated heap entries.
    if (settled.has(current)) continue;
    if (queuedDistance !== distances.get(current)) continue;

    settled.add(current);
    visitedNodes.push(current);

    if (current === finish) break;

    for (const neighbor of getNeighbors(grid, current)) {
      if (settled.has(neighbor)) continue;

      const candidate = queuedDistance + 1;
      if (candidate < (distances.get(neighbor) ?? Infinity)) {
        distances.set(neighbor, candidate);
        previous.set(neighbor, current);
        queue.enqueue(neighbor, candidate);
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
