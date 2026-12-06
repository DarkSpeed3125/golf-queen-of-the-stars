
import type {
  CourseConfig,
  Direction,
  PuzzleBoard,
  PuzzleTile,
} from "./types";

// --------------------------------------------------
// COURSE BUILDER
// --------------------------------------------------

type Coordinate = [number, number];

interface CourseDefinition {
  id: string;
  name: string;
  difficulty: CourseConfig["difficulty"];
  gridSize: number;
  timeLimitSeconds: number;
  rotationLimit?: number;
  solution: Coordinate[];
  blocked: Coordinate[];
  decoys: {
    position: Coordinate;
    kind: "straight" | "corner" | "tee" | "cross";
    rotation: number;
  }[];
}

const directionOrder: Direction[] = [
  "north",
  "east",
  "south",
  "west",
];

const movement: Record<Direction, Coordinate> = {
  north: [-1, 0],
  east: [0, 1],
  south: [1, 0],
  west: [0, -1],
};

const opposite: Record<Direction, Direction> = {
  north: "south",
  east: "west",
  south: "north",
  west: "east",
};

function getDirection(
  from: Coordinate,
  to: Coordinate
): Direction {
  const rowDifference = to[0] - from[0];
  const columnDifference = to[1] - from[1];

  const direction = directionOrder.find((item) => {
    const [row, column] = movement[item];

    return (
      row === rowDifference &&
      column === columnDifference
    );
  });

  if (!direction) {
    throw new Error(
      `Invalid course path: ${from} cannot connect to ${to}.`
    );
  }

  return direction;
}

// Find the rotation required to produce two connections.
function getSolutionRotation(
  first: Direction,
  second: Direction
): number {
  const required = [first, second];

  for (let rotation = 0; rotation < 4; rotation++) {
    const rotated = [
      directionOrder[rotation],
      directionOrder[(rotation + 1) % 4],
    ];

    // Straight pieces use opposite connections.
    const straight = [
      directionOrder[rotation],
      directionOrder[(rotation + 2) % 4],
    ];

    if (
      required.every((direction) =>
        straight.includes(direction)
      )
    ) {
      return rotation;
    }

    // Corner pieces use adjacent connections.
    if (
      required.every((direction) =>
        rotated.includes(direction)
      )
    ) {
      return rotation;
    }
  }

  throw new Error(
    `Could not determine tile rotation for ${first} and ${second}.`
  );
}

function createTile(
  row: number,
  column: number,
  kind: PuzzleTile["kind"],
  rotation = 0
): PuzzleTile {
  return {
    id: `${row}-${column}`,
    kind,
    rotation,
  };
}

// --------------------------------------------------
// GENERATE A SCRAMBLED BOARD
// --------------------------------------------------

function buildCourse(
  definition: CourseDefinition
): CourseConfig & { solutionPath: string[] } {
  const {
    gridSize,
    solution,
    blocked,
    decoys,
  } = definition;

  const board: PuzzleBoard = Array.from(
    { length: gridSize },
    (_, row) =>
      Array.from(
        { length: gridSize },
        (_, column) =>
          createTile(row, column, "empty")
      )
  );

  const pathPositions = new Set(
    solution.map(([row, column]) => `${row}-${column}`)
  );

  // Add obstacles.
  blocked.forEach(([row, column]) => {
    if (pathPositions.has(`${row}-${column}`)) {
      throw new Error(
        `Obstacle overlaps solution path in ${definition.id}.`
      );
    }

    board[row][column] = createTile(
      row,
      column,
      "blocked"
    );
  });

  // Add misleading pathway pieces.
  decoys.forEach(({ position, kind, rotation }) => {
    const [row, column] = position;

    if (pathPositions.has(`${row}-${column}`)) {
      throw new Error(
        `Decoy overlaps solution path in ${definition.id}.`
      );
    }

    board[row][column] = createTile(
      row,
      column,
      kind,
      rotation
    );
  });

  // Build the actual solution route.
  solution.forEach(([row, column], index) => {
    if (index === 0) {
      board[row][column] = createTile(
        row,
        column,
        "start",
        0
      );

      return;
    }

    if (index === solution.length - 1) {
      board[row][column] = createTile(
        row,
        column,
        "hole",
        0
      );

      return;
    }

    const previous = solution[index - 1];
    const next = solution[index + 1];

    const incoming = getDirection(
      [row, column],
      previous
    );

    const outgoing = getDirection(
      [row, column],
      next
    );

    const isStraight =
      opposite[incoming] === outgoing;

    const kind = isStraight ? "straight" : "corner";

    const correctRotation = getSolutionRotation(
      incoming,
      outgoing
    );

    // Scramble every movable solution piece.
    // One clockwise turn restores its correct position.
    const scrambledRotation = (correctRotation + 3) % 4;

    board[row][column] = createTile(
      row,
      column,
      kind,
      scrambledRotation
    );
  });

  return {
    id: definition.id,
    name: definition.name,
    difficulty: definition.difficulty,
    gridSize,
    timeLimitSeconds: definition.timeLimitSeconds,
    rotationLimit: definition.rotationLimit,
    board,
    solutionPath: solution.map(
      ([row, column]) => `${row}-${column}`
    ),
  };
}

// --------------------------------------------------
// COURSE 1 — THE CRYSTAL MEADOW
// --------------------------------------------------

const courseOne: CourseDefinition = {
  id: "crystal-meadow",
  name: "The Crystal Meadow",
  difficulty: "easy",
  gridSize: 5,
  timeLimitSeconds: 90,

  solution: [
    [2, 0],
    [2, 1],
    [2, 2],
    [3, 2],
    [3, 3],
    [3, 4],
    [2, 4],
    [1, 4],
    [1, 3],
    [1, 2],
    [0, 2],
    [0, 3],
    [0, 4],
  ],

  blocked: [
    [0, 0],
    [2, 3],
    [4, 1],
  ],

  decoys: [
    { position: [0, 1], kind: "corner", rotation: 1 },
    { position: [1, 0], kind: "straight", rotation: 0 },
    { position: [3, 0], kind: "tee", rotation: 2 },
    { position: [4, 3], kind: "corner", rotation: 3 },
  ],
};

// --------------------------------------------------
// COURSE 2 — THE SHATTERED RIDGE
// --------------------------------------------------

const courseTwo: CourseDefinition = {
  id: "shattered-ridge",
  name: "The Shattered Ridge",
  difficulty: "medium",
  gridSize: 6,
  timeLimitSeconds: 75,
  rotationLimit: 35,

  solution: [
    [3, 0],
    [3, 1],
    [3, 2],
    [4, 2],
    [4, 3],
    [4, 4],
    [3, 4],
    [2, 4],
    [2, 3],
    [2, 2],
    [1, 2],
    [1, 3],
    [1, 4],
    [0, 4],
    [0, 5],
  ],

  blocked: [
    [0, 0],
    [1, 0],
    [2, 1],
    [3, 3],
    [5, 2],
    [5, 5],
  ],

  decoys: [
    { position: [0, 1], kind: "tee", rotation: 1 },
    { position: [0, 3], kind: "corner", rotation: 2 },
    { position: [1, 1], kind: "straight", rotation: 0 },
    { position: [2, 0], kind: "cross", rotation: 0 },
    { position: [3, 5], kind: "corner", rotation: 3 },
    { position: [4, 0], kind: "tee", rotation: 2 },
    { position: [5, 4], kind: "straight", rotation: 1 },
  ],
};

// --------------------------------------------------
// COURSE 3 — THE CELESTIAL DIVIDE
// --------------------------------------------------

const courseThree: CourseDefinition = {
  id: "celestial-divide",
  name: "The Celestial Divide",
  difficulty: "hard",
  gridSize: 7,
  timeLimitSeconds: 60,
  rotationLimit: 40,

  solution: [
    [3, 0],
    [3, 1],
    [3, 2],
    [4, 2],
    [4, 3],
    [4, 4],
    [3, 4],
    [2, 4],
    [2, 5],
    [2, 6],
    [1, 6],
    [1, 5],
    [1, 4],
    [0, 4],
    [0, 5],
    [0, 6],
  ],

  blocked: [
    [0, 0],
    [1, 0],
    [2, 0],
    [2, 2],
    [3, 3],
    [4, 1],
    [5, 3],
    [5, 5],
    [6, 1],
    [6, 5],
  ],

  decoys: [
    { position: [0, 1], kind: "cross", rotation: 0 },
    { position: [0, 3], kind: "corner", rotation: 2 },
    { position: [1, 1], kind: "tee", rotation: 1 },
    { position: [2, 1], kind: "straight", rotation: 0 },
    { position: [3, 5], kind: "cross", rotation: 0 },
    { position: [3, 6], kind: "corner", rotation: 3 },
    { position: [4, 5], kind: "tee", rotation: 2 },
    { position: [5, 0], kind: "corner", rotation: 1 },
    { position: [5, 4], kind: "straight", rotation: 1 },
    { position: [6, 3], kind: "tee", rotation: 0 },
  ],
};

// --------------------------------------------------
// COURSE 4 — THE ASTRAL SUMMIT
// --------------------------------------------------

const courseFour: CourseDefinition = {
  id: "astral-summit",
  name: "The Astral Summit",
  difficulty: "expert",
  gridSize: 8,
  timeLimitSeconds: 50,
  rotationLimit: 45,

  solution: [
    [4, 0],
    [4, 1],
    [4, 2],
    [5, 2],
    [5, 3],
    [5, 4],
    [4, 4],
    [3, 4],
    [3, 5],
    [3, 6],
    [2, 6],
    [1, 6],
    [1, 5],
    [1, 4],
    [2, 4],
    [2, 3],
    [2, 2],
    [1, 2],
    [0, 2],
    [0, 3],
    [0, 4],
    [0, 5],
    [0, 6],
    [0, 7],
  ],

  blocked: [
    [0, 0],
    [1, 0],
    [2, 0],
    [3, 0],
    [3, 2],
    [4, 3],
    [5, 1],
    [5, 5],
    [6, 1],
    [6, 3],
    [6, 5],
    [7, 2],
    [7, 6],
  ],

  decoys: [
    { position: [0, 1], kind: "cross", rotation: 0 },
    { position: [1, 1], kind: "tee", rotation: 3 },
    { position: [1, 3], kind: "corner", rotation: 2 },
    { position: [2, 1], kind: "straight", rotation: 1 },
    { position: [2, 5], kind: "cross", rotation: 0 },
    { position: [3, 1], kind: "tee", rotation: 1 },
    { position: [3, 7], kind: "corner", rotation: 0 },
    { position: [4, 5], kind: "straight", rotation: 0 },
    { position: [4, 6], kind: "tee", rotation: 2 },
    { position: [5, 6], kind: "cross", rotation: 0 },
    { position: [6, 4], kind: "corner", rotation: 1 },
    { position: [6, 7], kind: "straight", rotation: 1 },
    { position: [7, 4], kind: "tee", rotation: 3 },
  ],
};

// --------------------------------------------------
// EXPORT COURSES
// --------------------------------------------------

export const courses: (
  CourseConfig & { solutionPath: string[] }
)[] = [
  buildCourse(courseOne),
  buildCourse(courseTwo),
  buildCourse(courseThree),
  buildCourse(courseFour),
];

export function getCourseById(
  id: string
): (CourseConfig & { solutionPath: string[] }) | undefined {
  return courses.find((course) => course.id === id);
}
