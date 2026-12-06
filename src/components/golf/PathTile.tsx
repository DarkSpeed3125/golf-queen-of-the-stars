
import { memo } from "react";
import styles from "./PathTile.module.css";
import type { PuzzleTile, TileKind } from "../game/types";

interface PathTileProps {
  tile: PuzzleTile;
  onRotate: (tileId: string) => void;
  isOnPath?: boolean;
  isReachable?: boolean;
  disabled?: boolean;
}

const pathwayShapes: Partial<Record<TileKind, string[]>> = {
  start: ["M 50 50 L 96 50"],
  straight: ["M 50 5 L 50 95"],
  corner: ["M 50 5 L 50 50 L 95 50"],
  tee: [
    "M 50 5 L 50 50",
    "M 5 50 L 50 50",
    "M 50 50 L 95 50",
  ],
  cross: [
    "M 50 5 L 50 95",
    "M 5 50 L 95 50",
  ],
};

const rotatableKinds: TileKind[] = [
  "straight",
  "corner",
  "tee",
  "cross",
];

const CrystalConduit = memo(function CrystalConduit({
  path,
}: {
  path: string;
}) {
  return (
    <g className={styles.conduit}>
      <path d={path} className={styles.pipeShadow} />
      <path d={path} className={styles.pipeMetal} />
      <path d={path} className={styles.pipeGlow} />
      <path d={path} className={styles.pipeCore} />
      <path d={path} className={styles.pipeHighlight} />
    </g>
  );
});

const CrystalBall = memo(function CrystalBall() {
  return (
    <g className={styles.crystalBall}>
      <circle cx="50" cy="50" r="23" className={styles.ballAura} />
      <circle cx="50" cy="50" r="17" className={styles.ballRim} />
      <circle cx="50" cy="50" r="13" className={styles.ballBody} />

      <path
        d="M 43 43 Q 49 37 56 43 Q 61 49 54 57 Q 47 61 41 53 Z"
        className={styles.ballFacet}
      />

      <circle cx="44" cy="43" r="3.5" className={styles.ballShine} />

      <path
        d="M 37 53 Q 43 65 55 60"
        className={styles.ballReflection}
      />
    </g>
  );
});

const CrystalRock = memo(function CrystalRock() {
  return (
    <g className={styles.crystalRock}>
      <path
        d="M 50 8 L 78 34 L 72 77 L 50 94 L 28 77 L 22 34 Z"
        className={styles.rockBody}
      />

      <path
        d="M 50 8 L 50 94 L 28 77 Z"
        className={styles.rockFacetOne}
      />

      <path
        d="M 50 8 L 78 34 L 50 48 Z"
        className={styles.rockFacetTwo}
      />

      <path
        d="M 50 48 L 78 34 L 72 77 L 50 94 Z"
        className={styles.rockFacetThree}
      />

      <path
        d="M 22 34 L 50 48 L 28 77 Z"
        className={styles.rockFacetFour}
      />

      <path
        d="M 50 8 L 78 34 L 72 77 L 50 94 L 28 77 L 22 34 Z"
        className={styles.rockOutline}
      />

      <path
        d="M 50 8 L 50 48 L 22 34 M 50 48 L 78 34 M 50 48 L 50 94"
        className={styles.rockDetail}
      />
    </g>
  );
});

const DestinationHole = memo(function DestinationHole() {
  return (
    <g className={styles.destination}>
      <circle cx="50" cy="50" r="34" className={styles.holeOuterGlow} />
      <circle cx="50" cy="50" r="27" className={styles.holeOuterRing} />
      <circle cx="50" cy="50" r="21" className={styles.holeInnerRing} />
      <circle cx="50" cy="50" r="15" className={styles.holeCenter} />
      <ellipse cx="44" cy="40" rx="8" ry="3" className={styles.holeShine} />
    </g>
  );
});

const PathTile = memo(function PathTile({
  tile,
  onRotate,
  isOnPath = false,
  isReachable = false,
  disabled = false,
}: PathTileProps) {
  const canRotate =
    !disabled &&
    !tile.locked &&
    rotatableKinds.includes(tile.kind);

  const paths = pathwayShapes[tile.kind] ?? [];

  const tileClasses = [
    styles.tile,
    isOnPath && styles.onPath,
    isReachable && styles.reachable,
    tile.kind === "blocked" && styles.blocked,
    tile.kind === "empty" && styles.empty,
    tile.kind === "start" && styles.startTile,
    tile.kind === "hole" && styles.holeTile,
    canRotate && styles.rotatable,
  ]
    .filter(Boolean)
    .join(" ");

  const accessibleLabel = (() => {
    switch (tile.kind) {
      case "start":
        return "Starting crystal with crystal ball";
      case "hole":
        return "Destination hole";
      case "blocked":
        return "Blocked crystal rock obstacle";
      case "empty":
        return "Empty tile";
      default:
        return `${tile.kind} pathway tile${
          canRotate ? ", activate to rotate clockwise" : ""
        }`;
    }
  })();

  const handleClick = () => {
    if (canRotate) {
      onRotate(tile.id);
    }
  };

  return (
    <button
      type="button"
      className={tileClasses}
      data-tile-id={tile.id}
      onClick={handleClick}
      disabled={!canRotate}
      aria-label={accessibleLabel}
      title={canRotate ? "Rotate clockwise" : accessibleLabel}
    >
      <svg
        className={styles.pathArtwork}
        viewBox="0 0 100 100"
        style={{
          transform: `rotate(${tile.rotation * 90}deg)`,
        }}
        aria-hidden="true"
        focusable="false"
      >
        {tile.kind === "blocked" ? (
          <CrystalRock />
        ) : tile.kind === "hole" ? (
          <DestinationHole />
        ) : (
          <>
            {paths.map((path, index) => (
              <CrystalConduit
                key={`${tile.id}-path-${index}`}
                path={path}
              />
            ))}

            {tile.kind === "start" ? (
              <CrystalBall />
            ) : (
              paths.length > 0 && (
                <circle
                  cx="50"
                  cy="50"
                  r="5"
                  className={styles.pathJoint}
                />
              )
            )}
          </>
        )}
      </svg>
    </button>
  );
});

export default PathTile;
