let paused = false;
let cancelled = false;
let runToken = 0;

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export function pauseAnimation() {
  paused = true;
}

export function resumeAnimation() {
  paused = false;
}

export function isPaused() {
  return paused;
}

export function stopAnimation() {
  cancelled = true;
  paused = false;
  runToken += 1;
}

export async function animateResult(result, speed, onProgress) {
  // Each animation owns a token. A reset invalidates the old animation.
  const token = ++runToken;
  cancelled = false;
  paused = false;

  const active = () => !cancelled && token === runToken;
  const delay = () => 3 + (101 - speed) * 1.5;

  let visitedCount = 0;

  for (const node of result.visitedNodes) {
    while (paused && active()) await sleep(40);
    if (!active()) return false;

    if (!node.isStart && !node.isFinish) {
      const cell = document.querySelector(
        `[data-row="${node.row}"][data-col="${node.col}"]`
      );
      cell?.classList.add("visited");
    }

    visitedCount += 1;
    onProgress?.({ visited: visitedCount, path: 0 });
    await sleep(delay());
  }

  let pathCount = 0;

  for (const node of result.path) {
    while (paused && active()) await sleep(40);
    if (!active()) return false;

    if (!node.isStart && !node.isFinish) {
      const cell = document.querySelector(
        `[data-row="${node.row}"][data-col="${node.col}"]`
      );
      cell?.classList.remove("visited");
      cell?.classList.add("path");
    }

    pathCount += 1;
    onProgress?.({ visited: visitedCount, path: pathCount });
    await sleep(Math.max(4, delay() / 2));
  }

  if (!active()) return false;
  onProgress?.({ visited: visitedCount, path: pathCount, complete: true });
  return true;
}
