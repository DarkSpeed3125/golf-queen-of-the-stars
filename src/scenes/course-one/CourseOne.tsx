
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import DialogueBox from "@/components/dialogue/DialogueBox";
import GolfGame from "@/components/golf/GolfGame";
import { getCourseById } from "@/components/game/courses";

import {
  courseOneIntro,
  courseOneVictory,
} from "./dialogue";

import "./CourseOne.css";

type ScenePhase =
  | "intro"
  | "ready"
  | "celebration"
  | "victory"
  | "complete";

const COURSE_ID = "crystal-meadow";
const PROGRESS_KEY = "crystalGolf.completedCourses";

const characterSprites = {
  diamond: {
    Neutral: "/images/characters/diamond/Neutral.png",
    Cheerful: "/images/characters/diamond/Cheerful.png",
    Laughing: "/images/characters/diamond/Laughing.png",
  },
};

export default function CourseOne() {
  const router = useRouter();

  const [phase, setPhase] = useState<ScenePhase>("intro");
  const [dialogueIndex, setDialogueIndex] = useState(0);

  const course = getCourseById(COURSE_ID);

  const currentDialogue =
    phase === "intro"
      ? courseOneIntro
      : phase === "victory"
        ? courseOneVictory
        : [];

  const currentEntry = currentDialogue[dialogueIndex];

  // ---------------------------------------------
  // DIALOGUE FLOW
  // ---------------------------------------------

  const handleNext = () => {
    if (dialogueIndex < currentDialogue.length - 1) {
      setDialogueIndex((previous) => previous + 1);
      return;
    }

    if (phase === "intro") {
      setPhase("ready");
    } else if (phase === "victory") {
      setPhase("complete");
    }
  };

  const handleSkip = () => {
    setDialogueIndex(currentDialogue.length - 1);
  };

  // ---------------------------------------------
  // COURSE COMPLETION
  // ---------------------------------------------

  const handleCourseComplete = () => {
    try {
      const savedProgress = localStorage.getItem(PROGRESS_KEY);

      const completedCourses: string[] = savedProgress
        ? JSON.parse(savedProgress)
        : [];

      if (!completedCourses.includes(COURSE_ID)) {
        completedCourses.push(COURSE_ID);
      }

      localStorage.setItem(
        PROGRESS_KEY,
        JSON.stringify(completedCourses)
      );
    } catch (error) {
      console.error("Could not save course progress:", error);
    }

    setPhase("celebration");
  };

  const startVictoryDialogue = () => {
    setDialogueIndex(0);
    setPhase("victory");
  };

  // ---------------------------------------------
  // REPLAY / NAVIGATION
  // ---------------------------------------------

  const replayIntro = () => {
    setDialogueIndex(0);
    setPhase("intro");
  };

  const returnToMap = () => {
    router.push("/map");
  };

  // ---------------------------------------------
  // COURSE VALIDATION
  // ---------------------------------------------

  if (!course) {
    return (
      <main className="course-one-scene">
        <div className="course-one-background" />
        <div className="course-one-vignette" />

        <section className="course-one-test-panel">
          <span className="course-one-panel-icon">◇</span>

          <div className="course-one-panel-label">
            COURSE UNAVAILABLE
          </div>

          <h2>The Crystal Meadow</h2>

          <p>
            This course could not be loaded.
            Please return to the course map.
          </p>

          <div className="course-one-test-actions">
            <button
              className="course-one-primary"
              onClick={returnToMap}
            >
              Return to Map
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="course-one-scene">

      {/* =====================================
          CRYSTAL MEADOW ENVIRONMENT
      ====================================== */}

      <div className="course-one-background" />

      <div className="course-one-vignette" />

      <div className="course-one-glow" />

      <div className="course-one-particles" />

      {/* Floating fireflies */}
      <div
        className="course-one-fireflies"
        aria-hidden="true"
      >
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* Shooting stars */}
      <div
        className="course-one-shooting-stars"
        aria-hidden="true"
      />

      {/* Additional atmospheric sparkles */}
      <div className="course-one-atmosphere" />

      {/* =====================================
          COURSE TITLE
      ====================================== */}

      {phase !== "ready" && (
        <header className="course-one-header">
          <div className="course-one-eyebrow">
            THE CELESTIAL OPEN
          </div>

          <h1>Crystal Meadow</h1>

          <p>Course One · The First Champion</p>
        </header>
      )}

      {/* =====================================
          INTRO / VICTORY DIALOGUE
      ====================================== */}

      {(phase === "intro" || phase === "victory") &&
        currentEntry && (
          <DialogueBox
            entry={currentEntry}
            onNext={handleNext}
            onSkip={
              phase === "intro" ? handleSkip : undefined
            }
            characterSprites={characterSprites}
            isLast={
              dialogueIndex === currentDialogue.length - 1
            }
          />
        )}

      {/* =====================================
          ACTUAL GAMEPLAY
      ====================================== */}

      {phase === "ready" && (
        <section className="course-one-game-stage">
          <GolfGame
            course={course}
            onComplete={handleCourseComplete}
          />
        </section>
      )}

      {/* =====================================
          VICTORY / CONGRATULATIONS OVERLAY
      ====================================== */}

      {phase === "celebration" && (
        <section className="course-one-test-panel course-one-victory-panel">
          <span className="course-one-panel-icon">✦</span>

          <div className="course-one-panel-label">
            CRYSTAL MEADOW CLEARED
          </div>

          <h2>Magnificent Shot!</h2>

          <p>
            You've completed the Crystal Meadow!
            Your first course medal has been earned.
          </p>

          <div className="course-one-medal">
            <span>✦</span>
            <small>COURSE ONE</small>
          </div>

          <div className="course-one-test-actions">
            <button
              className="course-one-primary"
              onClick={startVictoryDialogue}
            >
              Continue
            </button>
          </div>
        </section>
      )}

      {/* =====================================
          FINAL COMPLETION / RETURN TO MAP
      ====================================== */}

      {phase === "complete" && (
        <section className="course-one-test-panel">
          <span className="course-one-panel-icon">✧</span>

          <div className="course-one-panel-label">
            THE FIRST MEDAL
          </div>

          <h2>Until Next Time!</h2>

          <p>
            Diamond has congratulated you and your first
            course is complete. More challenges await!
          </p>

          <div className="course-one-test-actions">
            <button
              className="course-one-primary"
              onClick={returnToMap}
            >
              Return to Map
            </button>
          </div>
        </section>
      )}

    </main>
  );
}
