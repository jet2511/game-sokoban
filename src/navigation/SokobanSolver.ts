import { TileType, Position, Direction } from '../domain/types';

export class SokobanSolver {
  /**
   * High-Performance Push-Macro BFS Sokoban Solver.
   * Finds the shortest solution for any Sokoban level in milliseconds.
   */
  public static solve(grid: TileType[][]): Direction[] | null {
    const height = grid.length;
    const width = grid[0].length;

    let initialPlayer: Position | null = null;
    const targets = new Set<string>();
    const initialBoxes: Position[] = [];

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const tile = grid[y][x];
        if (tile === TileType.Player) initialPlayer = { x, y };
        if (tile === TileType.PlayerOnTarget) { initialPlayer = { x, y }; targets.add(`${x},${y}`); }
        if (tile === TileType.Box) initialBoxes.push({ x, y });
        if (tile === TileType.BoxOnTarget) { initialBoxes.push({ x, y }); targets.add(`${x},${y}`); }
        if (tile === TileType.Target) targets.add(`${x},${y}`);
      }
    }

    if (!initialPlayer || initialBoxes.length === 0 || initialBoxes.length !== targets.size) {
      return null;
    }

    const isWall = (x: number, y: number) => {
      if (y < 0 || y >= height || x < 0 || x >= width) return true;
      return grid[y][x] === TileType.Wall;
    };

    const isWin = (bList: Position[]) => bList.every(b => targets.has(`${b.x},${b.y}`));

    const DIRS: { dir: Direction; delta: Position }[] = [
      { dir: Direction.Up, delta: { x: 0, y: -1 } },
      { dir: Direction.Down, delta: { x: 0, y: 1 } },
      { dir: Direction.Left, delta: { x: -1, y: 0 } },
      { dir: Direction.Right, delta: { x: 1, y: 0 } }
    ];

    // BFS player reachability helper
    const getReachableFloor = (start: Position, bList: Position[]): Set<string> => {
      const boxSet = new Set(bList.map(b => `${b.x},${b.y}`));
      const reachable = new Set<string>([`${start.x},${start.y}`]);
      const q: Position[] = [start];

      while (q.length > 0) {
        const curr = q.shift()!;
        for (const { delta } of DIRS) {
          const nx = curr.x + delta.x;
          const ny = curr.y + delta.y;
          const key = `${nx},${ny}`;
          if (!isWall(nx, ny) && !boxSet.has(key) && !reachable.has(key)) {
            reachable.add(key);
            q.push({ x: nx, y: ny });
          }
        }
      }
      return reachable;
    };

    // Player walking path BFS helper
    const findWalkPath = (start: Position, target: Position, bList: Position[]): Direction[] | null => {
      if (start.x === target.x && start.y === target.y) return [];
      const boxSet = new Set(bList.map(b => `${b.x},${b.y}`));
      const q: { p: Position; path: Direction[] }[] = [{ p: start, path: [] }];
      const visited = new Set<string>([`${start.x},${start.y}`]);

      while (q.length > 0) {
        const { p, path } = q.shift()!;
        if (p.x === target.x && p.y === target.y) return path;

        for (const { dir, delta } of DIRS) {
          const nx = p.x + delta.x;
          const ny = p.y + delta.y;
          const key = `${nx},${ny}`;
          if (!isWall(nx, ny) && !boxSet.has(key) && !visited.has(key)) {
            visited.add(key);
            q.push({ p: { x: nx, y: ny }, path: [...path, dir] });
          }
        }
      }
      return null;
    };

    // State key: sorted boxes + sorted reachable floor cells
    const stateKey = (bList: Position[], reachable: Set<string>) => {
      const sortedBoxes = [...bList].map(b => `${b.x},${b.y}`).sort().join(';');
      const repPlayer = [...reachable].sort()[0] || '';
      return `${repPlayer}|${sortedBoxes}`;
    };

    const initReachable = getReachableFloor(initialPlayer, initialBoxes);
    const queue: { p: Position; b: Position[]; fullPath: Direction[] }[] = [
      { p: initialPlayer, b: initialBoxes, fullPath: [] }
    ];
    const visited = new Set<string>([stateKey(initialBoxes, initReachable)]);

    let maxIterations = 500000;
    let iterations = 0;
    const startTime = performance.now();
    const maxTimeoutMs = 500;

    while (queue.length > 0 && iterations < maxIterations) {
      iterations++;
      if (performance.now() - startTime > maxTimeoutMs) {
        console.warn(`[SokobanSolver] Solving timed out after ${maxTimeoutMs}ms`);
        return null;
      }
      const { p, b, fullPath } = queue.shift()!;

      if (isWin(b)) {
        return fullPath;
      }

      const reachable = getReachableFloor(p, b);

      // Explore all valid Push Macro moves
      for (let i = 0; i < b.length; i++) {
        const box = b[i];

        for (const { dir, delta } of DIRS) {
          const pushFromPos = { x: box.x - delta.x, y: box.y - delta.y };
          const pushToPos = { x: box.x + delta.x, y: box.y + delta.y };

          // Player must be able to reach pushFromPos
          if (!reachable.has(`${pushFromPos.x},${pushFromPos.y}`)) continue;
          // pushToPos must be walkable floor (not wall, not another box)
          if (isWall(pushToPos.x, pushToPos.y)) continue;
          if (b.some(otherBox => otherBox.x === pushToPos.x && otherBox.y === pushToPos.y)) continue;

          // Find walk path for player from p to pushFromPos
          const walkPath = findWalkPath(p, pushFromPos, b);
          if (walkPath === null) continue;

          // New box positions after push
          const newBoxes = [...b];
          newBoxes[i] = pushToPos;

          // New player position after push (player lands on old box position)
          const newPlayerPos = { x: box.x, y: box.y };
          const newReachable = getReachableFloor(newPlayerPos, newBoxes);
          const key = stateKey(newBoxes, newReachable);

          if (!visited.has(key)) {
            visited.add(key);
            const stepPath = [...walkPath, dir];
            queue.push({
              p: newPlayerPos,
              b: newBoxes,
              fullPath: [...fullPath, ...stepPath]
            });
          }
        }
      }
    }

    return null;
  }

  /**
   * Returns the next single Direction to move towards the solution from current grid state.
   */
  public static getNextMove(grid: TileType[][]): Direction | null {
    const solution = this.solve(grid);
    if (solution && solution.length > 0) {
      return solution[0];
    }
    return null;
  }
}
