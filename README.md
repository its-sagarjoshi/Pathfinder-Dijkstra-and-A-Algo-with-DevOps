# DEMO: https://pathfinder-dijkstra-and-a-algo-with-u0z5.onrender.com

# PathFinder — Dijkstra & A* Visualizer

An interactive pathfinding visualizer built with vanilla JavaScript and Vite.

## Requirements
- Node.js (LTS recommended)
- npm

## Run locally
```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build for production
```bash
npm run build
npm run preview
```

## Features
- Responsive interactive grid (18 × 24 on phones, 22 × 32 on tablets, 25 × 40 on desktop)
- Touch, mouse, and pointer drag-to-draw walls and erase
- Automatically adapts the grid to phone, tablet, and desktop widths while preserving the obstacle layout on resize
- Movable start and finish nodes
- Dijkstra's shortest-path algorithm
- A* with Manhattan heuristic
- Animated visited nodes and final path
- Pause/resume and speed control
- Random obstacle generation
- Visited-node, path-cost, and computation-time statistics

## Movement model
The current version uses four-directional movement with a cost of 1 per move. Therefore, Manhattan distance is an admissible and consistent heuristic for A*.

## Notes
Execution time measures algorithm computation only; animation time is reported separately by design.


## DevOps: Docker

Build and run the production container:

```bash
docker build -t pathfinder:local .
docker run --rm -p 8080:80 pathfinder:local
```

Open http://localhost:8080.

Or use Docker Compose:

```bash
docker compose up --build
```

Stop it with `Ctrl+C`, or run `docker compose down` in another terminal.

## DevOps: GitHub Actions

Two workflows are included:

- **CI** (`.github/workflows/ci.yml`): installs dependencies and runs the Vite production build for pushes and pull requests to `main`.
- **Docker** (`.github/workflows/docker.yml`): builds a Docker image for pull requests and publishes it to GitHub Container Registry (GHCR) on pushes to `main` and version tags.

The Docker workflow uses the repository's automatic `GITHUB_TOKEN`; no personal access token is needed. In the repository, check **Settings → Actions → General → Workflow permissions** and allow read/write permissions if GHCR publishing is denied.

After the first GHCR publish, the image is available at:

```text
ghcr.io/OWNER/REPOSITORY:latest
```

Replace `OWNER/REPOSITORY` with your lowercase GitHub owner and repository name.

## Git and dependency hygiene

- This starter archive does not contain a `package-lock.json`. Run `npm install` locally and commit the generated `package-lock.json`.
- After committing the lockfile, change `npm install` to `npm ci` in the CI workflow and Dockerfile, and you can enable `cache: npm` in `actions/setup-node`.
- Never commit `.env` files, credentials, deploy-hook URLs, or API tokens.
- Render can continue deploying directly from GitHub. Keep Render Auto-Deploy enabled if you want pushes to `main` to deploy the website independently of the Docker image workflow.

## Suggested release practice

Create a version tag when you are ready to mark a release:

```bash
git tag v1.0.0
git push origin v1.0.0
```

The Docker workflow publishes the versioned commit with the `latest` and commit-SHA tags. (For a production release, consider adding an explicit `v1.0.0` image tag as a follow-up improvement.)
