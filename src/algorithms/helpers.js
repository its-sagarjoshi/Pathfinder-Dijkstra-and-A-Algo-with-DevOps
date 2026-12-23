export function reconstructPath(previous, start, finish) {
  if (start === finish) return [start];
  if (!previous.has(finish)) return [];

  const path = [];
  let current = finish;

  while (current !== start) {
    path.unshift(current);
    current = previous.get(current);
    if (!current) return [];
  }

  path.unshift(start);
  return path;
}

export function getNeighbors(grid, node) {
  const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const neighbors = [];

  for (const [dr, dc] of directions) {
    const row = node.row + dr;
    const col = node.col + dc;

    if (row < 0 || row >= grid.length ||
        col < 0 || col >= grid[0].length) continue;

    const neighbor = grid[row][col];
    if (!neighbor.isWall) neighbors.push(neighbor);
  }

  return neighbors;
}
