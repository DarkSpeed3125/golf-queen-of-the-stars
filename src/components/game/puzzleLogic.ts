
import type {
  Direction,
  PuzzleBoard,
  PuzzlePathResult,
  PuzzleTile,
  TileKind,
} from "./types";

const DIRECTIONS: Direction[] = [
  "north",
  "east",
  "south",
  "west",
];

const OPPOSITE: Record<Direction, Direction> = {
  north: "south",
  east: "west",
  south: "north",
  west: "east",
};

const MOVEMENT: Record<Direction, [number, number]> = {
  north: [-1, 0],
  east: [0, 1],
  south: [1, 0],
  west: [0, -1],
};

const BASE_CONNECTIONS: Record<TileKind, Direction[]> = {
  empty: [],
  blocked: [],
  straight: ["north", "south"],
  corner: ["north", "east"],
  tee: ["north", "east", "west"],
  cross: ["north", "east", "south", "west"],
  start: ["east"],
  hole: ["west"],
};

function normalizeRotation(rotation: number): number {
  if (!Number.isFinite(rotation)) return 0;
  return ((Math.trunc(rotation) % 4) + 4) % 4;
}

function rotateDirection(
  direction: Direction,
  rotation: number
): Direction {
  const index = DIRECTIONS.indexOf(direction);
  return DIRECTIONS[(index + normalizeRotation(rotation)) % 4];
}

/** Returns the directions connected by a tile in its current orientation. */
export function getTileConnections(tile: PuzzleTile): Direction[] {
  return BASE_CONNECTIONS[tile.kind].map((direction) =>
    rotateDirection(direction, tile.rotation)
  );
}

/** Only movable pathway pieces can be rotated. */
export function isTileRotatable(tile: PuzzleTile): boolean {
  if (tile.locked) return false;

  return (
    tile.kind === "straight" ||
    tile.kind === "corner" ||
    tile.kind === "tee" ||
    tile.kind === "cross"
  );
}

/** Returns a new tile rotated one quarter-turn clockwise. */
export function rotateTile(tile: PuzzleTile): PuzzleTile {
  if (!isTileRotatable(tile)) return tile;

  return {
    ...tile,
    rotation: (normalizeRotation(tile.rotation) + 1) % 4,
  };
}

/** Returns a new board with the selected tile rotated clockwise. */
export function rotateTileAt(
  board: PuzzleBoard,
  row: number,
  column: number
): PuzzleBoard {
  if (
    !Number.isInteger(row) ||
    !Number.isInteger(column) ||
    row < 0 ||
    row >= board.length ||
    column < 0 ||
    column >= (board[row]?.length ?? 0)
  ) {
    return board;
  }

  const tile = board[row][column];

  if (!isTileRotatable(tile)) return board;

  return board.map((currentRow, rowIndex) =>
    currentRow.map((currentTile, columnIndex) =>
      rowIndex === row && columnIndex === column
        ? rotateTile(currentTile)
        : currentTile
    )
  );
}

function emptyPathResult(): PuzzlePathResult {
  return {
    connected: false,
    path: [],
    reachableTileIds: [],
  };
}

/**
 * Finds a continuous route from the unique start tile to the unique hole.
 *
 * A connection is valid only when both neighboring tiles expose matching
 * directions. Empty and blocked tiles cannot be traversed.
 */
export function findPuzzlePath(board: PuzzleBoard): PuzzlePathResult {
  if (!Array.isArray(board) || board.length === 0) {
    return emptyPathResult();
  }

  const width = board[0]?.length ?? 0;

  if (
    width === 0 ||
    board.some((row) => !Array.isArray(row) || row.length !== width)
  ) {
    return emptyPathResult();
  }

  const tiles = board.flat();
  const ids = new Set<string>();

  for (const tile of tiles) {
    if (!tile || typeof tile.id !== "string" || tile.id.length === 0) {
      return emptyPathResult();
    }

    if (ids.has(tile.id)) {
      return emptyPathResult();
    }

    ids.add(tile.id);

    if (!(tile.kind in BASE_CONNECTIONS)) {
      return emptyPathResult();
    }
  }

  const starts = tiles.filter((tile) => tile.kind === "start");
  const holes = tiles.filter((tile) => tile.kind === "hole");

  if (starts.length !== 1 || holes.length !== 1) {
    return emptyPathResult();
  }

  const start = starts[0];
  const hole = holes[0];

  const positions = new Map<string, [number, number]>();

  board.forEach((row, rowIndex) => {
    row.forEach((tile, columnIndex) => {
      positions.set(tile.id, [rowIndex, columnIndex]);
    });
  });

  const visited = new Set<string>([start.id]);
  const previous = new Map<string, string>();
  const queue: PuzzleTile[] = [start];

  let queueIndex = 0;

  while (queueIndex < queue.length) {
    const current = queue[queueIndex++];

    if (current.id === hole.id) break;

    const position = positions.get(current.id);
    if (!position) continue;

    const [row, column] = position;

    for (const direction of getTileConnections(current)) {
      const [rowOffset, columnOffset] = MOVEMENT[direction];
      const nextRow = row + rowOffset;
      const nextColumn = column + columnOffset;

      if (
        nextRow < 0 ||
        nextRow >= board.length ||
        nextColumn < 0 ||
        nextColumn >= width
      ) {
        continue;
      }

      const nextTile = board[nextRow][nextColumn];

      if (
        nextTile.kind === "empty" ||
        nextTile.kind === "blocked" ||
        visited.has(nextTile.id)
      ) {
        continue;
      }

      const nextConnections = getTileConnections(nextTile);

      if (!nextConnections.includes(OPPOSITE[direction])) {
        continue;
      }

      visited.add(nextTile.id);
      previous.set(nextTile.id, current.id);
      queue.push(nextTile);
    }
  }

  const connected = visited.has(hole.id);

  if (!connected) {
    return {
      connected: false,
      path: [],
      reachableTileIds: Array.from(visited),
    };
  }

  const path: string[] = [];
  let currentId: string | undefined = hole.id;

  while (currentId !== undefined) {
    path.unshift(currentId);

    if (currentId === start.id) break;

    currentId = previous.get(currentId);
  }

  // Defensive check: never report a connected route unless reconstruction
  // reaches the start tile.
  if (path[0] !== start.id || path[path.length - 1] !== hole.id) {
    return {
      connected: false,
      path: [],
      reachableTileIds: Array.from(visited),
    };
  }

  return {
    connected: true,
    path,
    reachableTileIds: Array.from(visited),
  };
}
