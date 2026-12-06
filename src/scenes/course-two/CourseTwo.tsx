
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import DialogueBox from "@/components/dialogue/DialogueBox";
import GolfGame from "@/components/golf/GolfGame";
import { getCourseById } from "@/components/game/courses";

import {
  courseTwoIntro,
  courseTwoVictory,
} from "./dialogue";

import "./CourseTwo.css";

type ScenePhase =
  | "intro"
  | "ready"
  | "celebration"
  | "victory"
  | "complete";

const COURSE_ID = "shattered-ridge";
const PROGRESS_KEY = "crystalGolf.completedCourses";

const characterSprites = {
  diamond: {
    Neutral: "/images/characters/diamond/Neutral.png",
    Cheerful: "/images/characters/diamond/Cheerful.png",
    Laughing: "/images/characters/diamond/Laughing.png",
  },

  ruby: {
    Neutral: "/images/characters/ruby/Neutral.png",
    Determined: "/images/characters/ruby/Determined.png",
    Impressed: "/images/characters/ruby/Impressed.png",
  },
};

export default function CourseTwo() {
  const router = useRouter();

  const [phase, setPhase] = useState<ScenePhase>("intro");
  const [dialogueIndex, setDialogueIndex] = useState(0);

  const course = getCourseById(COURSE_ID);

  const currentDialogue =
    phase === "intro"
      ? courseTwoIntro
      : phase === "victory"
        ? courseTwoVictory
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
  // NAVIGATION
  // ---------------------------------------------

  const returnToMap = () => {
    router.push("/map");
  };

  // ---------------------------------------------
  // COURSE VALIDATION
  // ---------------------------------------------

  if (!course) {
    return (
      <main className="course-two-scene">
        <div className="course-two-background" />
        <div className="course-two-vignette" />

        <section className="course-two-test-panel">
          <span className="course-two-panel-icon">◇</span>

          <div className="course-two-panel-label">
            COURSE UNAVAILABLE
          </div>

          <h2>Shattered Ridge</h2>

          <p>
            This course could not be loaded.
            Please return to the course map.
          </p>

          <div className="course-two-test-actions">
            <button
              className="course-two-primary"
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
    <main className="course-two-scene">

      {/* =====================================
          SHATTERED RIDGE ENVIRONMENT
      ====================================== */}

      <div className="course-two-background" />

      <div className="course-two-vignette" />

      <div className="course-two-glow" />

      <div className="course-two-particles" />

      {/* Drifting canyon mist */}
      <div
        className="course-two-mist"
        aria-hidden="true"
      >
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* Floating crimson embers */}
      <div
        className="course-two-embers"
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
        <span />
        <span />
      </div>

      {/* Windblown red leaves */}
      <div
        className="course-two-leaves"
        aria-hidden="true"
      >
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* Additional crystal atmosphere */}
      <div className="course-two-atmosphere" />

      {/* =====================================
          COURSE TITLE
      ====================================== */}

      {phase !== "ready" && (
        <header className="course-two-header">
          <div className="course-two-eyebrow">
            THE CRIMSON CHALLENGE
          </div>

          <h1>Shattered Ridge</h1>

          <p>Course Two · The Second Champion</p>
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
        <section className="course-two-game-stage">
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
        <section className="course-two-test-panel course-two-victory-panel">
          <span className="course-two-panel-icon">✦</span>

          <div className="course-two-panel-label">
            SHATTERED RIDGE CLEARED
          </div>

          <h2>A Champion's Victory!</h2>

          <p>
            You've conquered Shattered Ridge!
            Ruby has recognized your skill and awarded
            you the second course badge.
          </p>

          <div className="course-two-medal">
            <span>✦</span>
            <small>COURSE TWO</small>
          </div>

          <div className="course-two-test-actions">
            <button
              className="course-two-primary"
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
        <section className="course-two-test-panel">
          <span className="course-two-panel-icon">✧</span>

          <div className="course-two-panel-label">
            THE SECOND BADGE
          </div>

          <h2>Three Champions, One Journey!</h2>

          <p>
            Ruby has joined your journey alongside Diamond.
            With another champion by your side, your path
            toward the King continues!
          </p>

          <div className="course-two-test-actions">
            <button
              className="course-two-primary"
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
