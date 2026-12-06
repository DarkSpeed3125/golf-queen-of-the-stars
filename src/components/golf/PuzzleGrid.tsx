
import { memo, useMemo } from "react";
import type { ReactNode } from "react";

import PathTile from "./PathTile";
import styles from "./PuzzleGrid.module.css";

import type { PuzzleBoard } from "../game/types";
import { findPuzzlePath } from "../game/puzzleLogic";

interface PuzzleGridProps {
  board: PuzzleBoard;
  onRotateTile: (tileId: string) => void;
  disabled?: boolean;
  showPath?: boolean;
  /** Optional visual overlay positioned over the entire tile grid. */
  overlay?: ReactNode;
}

const PuzzleGrid = memo(function PuzzleGrid({
  board,
  onRotateTile,
  disabled = false,
  showPath = true,
  overlay,
}: PuzzleGridProps) {
  const isValidBoard =
    Array.isArray(board) &&
    board.length > 0 &&
    Array.isArray(board[0]) &&
    board[0].length > 0 &&
    board.every(
      (row) =>
        Array.isArray(row) &&
        row.length === board[0].length
    );

  const result = useMemo(() => {
    if (!isValidBoard) {
      return null;
    }

    return findPuzzlePath(board);
  }, [board, isValidBoard]);

  const pathTileIds = useMemo(
    () => new Set(showPath && result ? result.path : []),
    [showPath, result]
  );

  const reachableTileIds = useMemo(
    () =>
      new Set(
        showPath && result ? result.reachableTileIds : []
      ),
    [showPath, result]
  );

  if (!isValidBoard || !result) {
    return (
      <div className={styles.emptyBoard} role="status">
        No valid puzzle board is available.
      </div>
    );
  }

  const columnCount = board[0].length;

  return (
    <section
      className={styles.boardContainer}
      aria-label="Crystal golf puzzle board"
    >
      <div
        className={styles.board}
        style={{
          gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${board.length}, minmax(0, 1fr))`,
        }}
      >
        {board.map((row) =>
          row.map((tile) => (
            <PathTile
              key={tile.id}
              tile={tile}
              onRotate={onRotateTile}
              isOnPath={pathTileIds.has(tile.id)}
              isReachable={reachableTileIds.has(tile.id)}
              disabled={disabled}
            />
          ))
        )}

        {overlay && (
          <div
            className={styles.overlayLayer}
            aria-hidden="true"
          >
            {overlay}
          </div>
        )}
      </div>

      <span className={styles.srOnly} aria-live="polite">
        {result.connected
          ? "A connected route to the hole has been found."
          : "The route to the hole is not yet complete."}
      </span>
    </section>
  );
});

export default PuzzleGrid;
