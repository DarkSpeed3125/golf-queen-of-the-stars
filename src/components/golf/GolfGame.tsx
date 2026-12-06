
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import PuzzleGrid from "./PuzzleGrid";
import styles from "./GolfGame.module.css";

import type { CourseConfig, PuzzleBoard } from "../game/types";
import {
  findPuzzlePath,
  isTileRotatable,
  rotateTile,
} from "../game/puzzleLogic";

type GamePhase = "playing" | "shooting" | "won" | "lost";

interface GolfGameProps {
  course: CourseConfig;
  onComplete?: () => void;
}

const SHOT_DURATION_MS = 1200;

function copyBoard(board: PuzzleBoard): PuzzleBoard {
  return board.map((row) =>
    row.map((tile) => ({ ...tile }))
  );
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function TimerIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="26" r="16" />
      <path d="M24 16v11l7 4" />
      <path d="M18 5h12M24 5v5M35 12l3-3" />
    </svg>
  );
}

function RotationIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M38 19A15 15 0 0 0 12 13L8 18" />
      <path d="M8 9v9h9" />
      <path d="M10 29a15 15 0 0 0 26 6l4-5" />
      <path d="M40 39v-9h-9" />
    </svg>
  );
}

function CrystalEmblem() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M32 4 51 20 45 48 32 60 19 48 13 20Z"
        fill="currentColor"
        fillOpacity=".13"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M32 4v56M13 20l19 13 19-13M19 48l13-15 13 15"
        fill="none"
        stroke="currentColor"
        strokeOpacity=".7"
        strokeWidth="1.2"
      />
      <path
        d="M32 4 19 48 32 60 45 48Z"
        fill="currentColor"
        fillOpacity=".1"
      />
    </svg>
  );
}

export default function GolfGame({
  course,
  onComplete,
}: GolfGameProps) {
  const [board, setBoard] = useState<PuzzleBoard>(() =>
    copyBoard(course.board)
  );

  const [timeLeft, setTimeLeft] = useState(
    course.timeLimitSeconds
  );

  const [rotationCount, setRotationCount] = useState(0);
  const [phase, setPhase] = useState<GamePhase>("playing");

  const [message, setMessage] = useState(
    "Connect the crystal pathways, then take your shot."
  );

  const shotTimer = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const pathResult = useMemo(
    () => findPuzzlePath(board),
    [board]
  );

  const rotationLimitReached =
    course.rotationLimit !== undefined &&
    rotationCount >= course.rotationLimit;

  // --------------------------------------------------
  // TIMER
  // --------------------------------------------------

  useEffect(() => {
    if (phase !== "playing") return;

    const interval = setInterval(() => {
      setTimeLeft((current) => Math.max(0, current - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (phase !== "playing" || timeLeft > 0) return;

    setPhase("lost");
    setMessage(
      "Time has run out. The course awaits another attempt."
    );
  }, [timeLeft, phase]);

  // --------------------------------------------------
  // CLEANUP
  // --------------------------------------------------

  useEffect(() => {
    return () => {
      if (shotTimer.current !== null) {
        clearTimeout(shotTimer.current);
        shotTimer.current = null;
      }
    };
  }, []);

  // --------------------------------------------------
  // TILE ROTATION
  // --------------------------------------------------

  const handleRotateTile = useCallback(
    (tileId: string) => {
      if (phase !== "playing" || rotationLimitReached) return;

      setBoard((currentBoard) => {
        let selectedTile:
          | PuzzleBoard[number][number]
          | undefined;

        for (const row of currentBoard) {
          selectedTile = row.find(
            (tile) => tile.id === tileId
          );

          if (selectedTile) break;
        }

        if (
          !selectedTile ||
          !isTileRotatable(selectedTile)
        ) {
          return currentBoard;
        }

        return currentBoard.map((row) =>
          row.map((tile) =>
            tile.id === tileId
              ? rotateTile(tile)
              : tile
          )
        );
      });

      setRotationCount((current) => {
        const nextCount = current + 1;

        if (
          course.rotationLimit !== undefined &&
          nextCount >= course.rotationLimit
        ) {
          setMessage(
            "You've used your final rotation. You can still shoot or reset the course."
          );
        } else {
          setMessage(
            "Pathway adjusted. Check your route before shooting."
          );
        }

        return nextCount;
      });
    },
    [phase, rotationLimitReached, course.rotationLimit]
  );

  // --------------------------------------------------
  // SHOOTING
  // --------------------------------------------------

  function handleShoot() {
    if (phase !== "playing") return;

    if (!pathResult.connected) {
      setMessage(
        "The path isn't complete yet. Adjust the crystals and try again."
      );
      return;
    }

    if (pathResult.path.length < 2) {
      setMessage(
        "The route is too short to shoot. Check the starting crystal and destination."
      );
      return;
    }

    setPhase("shooting");
    setMessage("The crystal ball is on its way!");

    shotTimer.current = setTimeout(() => {
      shotTimer.current = null;

      setPhase("won");
      setMessage(
        "Beautiful shot! The crystal ball reached the hole."
      );

      onComplete?.();
    }, SHOT_DURATION_MS);
  }

  // --------------------------------------------------
  // RESET AND RETRY
  // --------------------------------------------------

  function handleReset() {
    if (shotTimer.current !== null) {
      clearTimeout(shotTimer.current);
      shotTimer.current = null;
    }

    setBoard(copyBoard(course.board));
    setTimeLeft(course.timeLimitSeconds);
    setRotationCount(0);
    setPhase("playing");
    setMessage(
      "Course reset. Find your path to the hole."
    );
  }

  function handleRetry() {
    handleReset();
  }

  // --------------------------------------------------
  // ANIMATION PATH
  // --------------------------------------------------

  const shotPathData = useMemo(() => {
    if (!pathResult.connected) return "";

    const positions = new Map<string, [number, number]>();

    board.forEach((row, rowIndex) => {
      row.forEach((tile, columnIndex) => {
        positions.set(tile.id, [rowIndex, columnIndex]);
      });
    });

    const points = pathResult.path
      .map((tileId) => {
        const position = positions.get(tileId);

        if (!position) return null;

        const [row, column] = position;

        return `${column + 0.5},${row + 0.5}`;
      })
      .filter(
        (point): point is string => point !== null
      );

    if (points.length !== pathResult.path.length) {
      return "";
    }

    return points
      .map((point, index) =>
        `${index === 0 ? "M" : "L"} ${point}`
      )
      .join(" ");
  }, [board, pathResult]);

  // --------------------------------------------------
  // DISPLAY
  // --------------------------------------------------

  return (
    <main className={styles.game}>
      <div className={styles.atmosphere} aria-hidden="true">
        <span className={styles.ambientGlowOne} />
        <span className={styles.ambientGlowTwo} />
        <span className={styles.ambientGlowThree} />
      </div>

      <header className={styles.masthead}>
        <div className={styles.brandMark} aria-hidden="true">
          <span />
          <CrystalEmblem />
          <span />
        </div>

        <p className={styles.brandEyebrow}>
          AN ENCHANTED PUZZLE ADVENTURE
        </p>

        <h1 className={styles.brandTitle}>
          Crystal <span>Golf</span>
        </h1>

        <p className={styles.brandSubtitle}>
          The Celestial Courses
        </p>

        <div className={styles.titleOrnament} aria-hidden="true">
          <span />
          <i />
          <span />
        </div>
      </header>

      <section className={styles.gameLayout}>
        <aside className={styles.coursePanel}>
          <div className={styles.panelOrnament} aria-hidden="true">
            ✧
          </div>

          <p className={styles.panelEyebrow}>
            CURRENT COURSE
          </p>

          <h2 className={styles.courseName}>
            {course.name}
          </h2>

          <div className={styles.courseArtwork} aria-hidden="true">
            <div className={styles.courseArtworkGlow} />
            <CrystalEmblem />
            <span className={styles.courseCrystalOne} />
            <span className={styles.courseCrystalTwo} />
            <span className={styles.courseCrystalThree} />
          </div>

          <div className={styles.difficultyDisplay}>
            <span className={styles.difficultyStars}>
              {course.difficulty === "easy"
                ? "✦ ✧ ✧ ✧"
                : course.difficulty === "medium"
                  ? "✦ ✦ ✧ ✧"
                  : course.difficulty === "hard"
                    ? "✦ ✦ ✦ ✧"
                    : "✦ ✦ ✦ ✦"}
            </span>

            <span className={styles.difficultyText}>
              {course.difficulty} difficulty
            </span>
          </div>

          <div className={styles.panelDivider}>
            <span />
            ✧
            <span />
          </div>

          <p className={styles.courseDescription}>
            Guide the crystal ball through the enchanted pathways
            and reach the destination before time runs out.
          </p>

          <div className={styles.courseFacts}>
            <div>
              <span>BOARD</span>
              <strong>
                {course.gridSize} × {course.gridSize}
              </strong>
            </div>

            <div>
              <span>TIME</span>
              <strong>
                {formatTime(course.timeLimitSeconds)}
              </strong>
            </div>
          </div>
        </aside>

        <section className={styles.playArea}>
          <div className={styles.statusBar}>
            <div
              className={`${styles.statusMessage} ${
                phase === "won"
                  ? styles.statusSuccess
                  : phase === "lost"
                    ? styles.statusFailure
                    : ""
              }`}
              aria-live="polite"
            >
              <span
                className={styles.statusIcon}
                aria-hidden="true"
              >
                {phase === "won"
                  ? "✦"
                  : phase === "lost"
                    ? "◇"
                    : "✧"}
              </span>

              <p>{message}</p>
            </div>

            <div className={styles.courseStats}>
              <div
                className={`${styles.statCard} ${
                  timeLeft <= 15 && phase === "playing"
                    ? styles.timerWarning
                    : ""
                }`}
                aria-label={`Time remaining: ${formatTime(timeLeft)}`}
              >
                <span className={styles.statIcon}>
                  <TimerIcon />
                </span>

                <span className={styles.statText}>
                  <span className={styles.statLabel}>
                    TIME REMAINING
                  </span>

                  <strong>{formatTime(timeLeft)}</strong>
                </span>
              </div>

              {course.rotationLimit !== undefined && (
                <div className={styles.statCard}>
                  <span className={styles.statIcon}>
                    <RotationIcon />
                  </span>

                  <span className={styles.statText}>
                    <span className={styles.statLabel}>
                      ROTATIONS
                    </span>

                    <strong>
                      {rotationCount}
                      <span className={styles.statLimit}>
                        {" "}/ {course.rotationLimit}
                      </span>
                    </strong>
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className={styles.boardStage}>
            <div
              className={styles.boardCornerTopLeft}
              aria-hidden="true"
            />
            <div
              className={styles.boardCornerTopRight}
              aria-hidden="true"
            />
            <div
              className={styles.boardCornerBottomLeft}
              aria-hidden="true"
            />
            <div
              className={styles.boardCornerBottomRight}
              aria-hidden="true"
            />

            <div className={styles.boardWrapper}>
              <PuzzleGrid
                board={board}
                onRotateTile={handleRotateTile}
                disabled={
                  phase !== "playing" ||
                  rotationLimitReached
                }
                showPath={
                  phase !== "playing" ||
                  pathResult.connected
                }
                overlay={
                  phase === "shooting" && shotPathData ? (
                    <svg
                      className={styles.shotOverlay}
                      viewBox={`0 0 ${board[0].length} ${board.length}`}
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <defs>
                        <radialGradient
                          id="movingCrystalGradient"
                          cx="32%"
                          cy="28%"
                        >
                          <stop
                            offset="0%"
                            stopColor="#ffffff"
                          />
                          <stop
                            offset="35%"
                            stopColor="#d9faff"
                          />
                          <stop
                            offset="72%"
                            stopColor="#77dfff"
                          />
                          <stop
                            offset="100%"
                            stopColor="#5488ef"
                          />
                        </radialGradient>
                      </defs>

                      <circle
                        r="0.19"
                        className={styles.movingBallAura}
                      >
                        <animateMotion
                          key={shotPathData}
                          dur={`${SHOT_DURATION_MS / 1000}s`}
                          fill="freeze"
                          path={shotPathData}
                          calcMode="linear"
                        />
                      </circle>

                      <circle
                        r="0.115"
                        fill="url(#movingCrystalGradient)"
                        stroke="#efffff"
                        strokeWidth="0.025"
                      >
                        <animateMotion
                          key={`${shotPathData}-ball`}
                          dur={`${SHOT_DURATION_MS / 1000}s`}
                          fill="freeze"
                          path={shotPathData}
                          calcMode="linear"
                        />
                      </circle>

                      <circle
                        r="0.035"
                        cx="-0.035"
                        cy="-0.04"
                        fill="#ffffff"
                        opacity="0.95"
                      >
                        <animateMotion
                          key={`${shotPathData}-shine`}
                          dur={`${SHOT_DURATION_MS / 1000}s`}
                          fill="freeze"
                          path={shotPathData}
                          calcMode="linear"
                        />
                      </circle>
                    </svg>
                  ) : null
                }
              />
            </div>
          </div>

          <div className={styles.boardFooter}>
            <div
              className={styles.routeStatus}
              aria-live="polite"
            >
              <span
                className={
                  pathResult.connected
                    ? styles.routeConnected
                    : styles.routeIncomplete
                }
              >
                <span aria-hidden="true">
                  {pathResult.connected ? "✦" : "◇"}
                </span>

                {pathResult.connected
                  ? "Route connected"
                  : "Route incomplete"}
              </span>
            </div>

            <p className={styles.boardHint}>
              Select a pathway tile to rotate it clockwise
            </p>
          </div>
        </section>
      </section>

      <footer className={styles.gameControls}>
        <button
          type="button"
          className={styles.resetButton}
          onClick={handleReset}
          disabled={phase === "shooting"}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 7v5h-5M4.5 10a8 8 0 0 1 13.7-3L20 12M4 17v-5h5m10.5 2a8 8 0 0 1-13.7 3L4 12" />
          </svg>

          <span>Reset Course</span>
        </button>

        <button
          type="button"
          className={styles.shootButton}
          onClick={handleShoot}
          disabled={phase !== "playing"}
        >
          <span
            className={styles.shootGem}
            aria-hidden="true"
          >
            <svg viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="17" />
              <path d="m24 8 11 12-4 17-7 4-7-4-4-17Z" />
              <path d="M24 8v33M13 20l11 8 11-8M17 37l7-9 7 9" />
            </svg>
          </span>

          <span className={styles.shootText}>
            <strong>SHOOT CRYSTAL</strong>
            <small>Release your shot</small>
          </span>

          <span
            className={styles.shootArrow}
            aria-hidden="true"
          >
            ✧
          </span>
        </button>
      </footer>

      {/* LOSS PANEL */}

      {phase === "lost" && (
        <section
          className={styles.resultPanel}
          aria-live="polite"
        >
          <div
            className={styles.resultSymbol}
            aria-hidden="true"
          >
            ◇
          </div>

          <h2>Time's Up</h2>

          <p>
            The course is still waiting for you.
            Take a breath and give it another try.
          </p>

          <button
            type="button"
            className={styles.retryButton}
            onClick={handleRetry}
          >
            Retry Course
          </button>
        </section>
      )}
    </main>
  );
}
