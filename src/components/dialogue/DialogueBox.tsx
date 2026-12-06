
"use client";

import styles from "./DialogueBox.module.css";

export type DialogueEntry = {
  speaker: string;
  text: string;
  character?: {
    name: string;
    expression: string;
  };
};

type DialogueBoxProps = {
  entry: DialogueEntry;
  onNext: () => void;
  onSkip?: () => void;
  characterSprites?: Record<string, Record<string, string>>;
  isLast?: boolean;
};

export default function DialogueBox({
  entry,
  onNext,
  onSkip,
  characterSprites,
  isLast = false,
}: DialogueBoxProps) {
  const characterImage =
    entry.character && characterSprites
      ? characterSprites[entry.character.name]?.[
          entry.character.expression
        ]
      : undefined;

  const isNarrator = entry.speaker === "Narrator";

  return (
    <div className={styles.dialogueOverlay}>
      <div className={styles.dialogueLayout}>
        {characterImage && (
          <div className={styles.characterContainer}>
            <img
              src={characterImage}
              alt={entry.speaker}
              className={styles.characterSprite}
            />
          </div>
        )}

        <div className={styles.dialoguePanel}>
          {!isNarrator && (
            <div className={styles.speakerName}>
              {entry.speaker}
            </div>
          )}

          {isNarrator && (
            <div className={styles.narratorLabel}>
              NARRATION
            </div>
          )}

          <p className={styles.dialogueText}>
            {entry.text}
          </p>

          <div className={styles.dialogueControls}>
            {onSkip && (
              <button
                className={styles.skipButton}
                onClick={onSkip}
                type="button"
              >
                Skip Intro
              </button>
            )}

            <button
              className={styles.nextButton}
              onClick={onNext}
              type="button"
            >
              {isLast ? "Continue" : "Next"}
              <span aria-hidden="true"> ›</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
