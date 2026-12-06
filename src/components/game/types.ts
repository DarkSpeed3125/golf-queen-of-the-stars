
export type Direction = "north" | "east" | "south" | "west";

export type TileKind =
  | "empty"
  | "blocked"
  | "straight"
  | "corner"
  | "tee"
  | "cross"
  | "start"
  | "hole";

export type GameStatus =
  | "ready"
  | "playing"
  | "connected"
  | "shooting"
  | "victory"
  | "failed";

export interface PuzzleTile {
  id: string;
  kind: TileKind;
  /** Number of clockwise quarter-turns, normalized to 0–3. */
  rotation: number;
  locked?: boolean;
}

export type PuzzleBoard = PuzzleTile[][];

export type CourseDifficulty = "easy" | "medium" | "hard" | "expert";

export interface CourseConfig {
  id: string;
  name: string;
  difficulty: CourseDifficulty;
  gridSize: number;
  timeLimitSeconds: number;
  rotationLimit?: number;
  board: PuzzleBoard;
}

/** Course metadata plus its intended route, used for validation and testing. */
export interface CourseWithSolution extends CourseConfig {
  solutionPath: string[];
}

export interface PuzzlePathResult {
  connected: boolean;
  /** Ordered tile IDs from start through hole; empty when no route exists. */
  path: string[];
  /** All tile IDs reachable from the start through reciprocal connections. */
  reachableTileIds: string[];
}

export interface GameProgress {
  status: GameStatus;
  timeRemaining: number;
  rotationCount: number;
  completed: boolean;
}
