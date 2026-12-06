
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import DialogueBox from "@/components/dialogue/DialogueBox";
import GolfGame from "@/components/golf/GolfGame";
import { getCourseById } from "@/components/game/courses";

import {
  courseThreeIntro,
  courseThreeVictory,
} from "./dialogue";

import "./CourseThree.css";

type ScenePhase =
  | "intro"
  | "ready"
  | "celebration"
  | "victory"
  | "complete";

const COURSE_ID = "celestial-divide";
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

  emerald: {
    Neutral: "/images/characters/emerald/Neutral.png",
    Bored: "/images/characters/emerald/Bored.png",
    Ponder: "/images/characters/emerald/Ponder.png"
  },
};

export default function CourseThree() {
  const router = useRouter();

  const [phase, setPhase] = useState<ScenePhase>("intro");
  const [dialogueIndex, setDialogueIndex] = useState(0);

  const course = getCourseById(COURSE_ID);

  const currentDialogue =
    phase === "intro"
      ? courseThreeIntro
      : phase === "victory"
        ? courseThreeVictory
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
      <main className="course-three-scene">
        <div className="course-three-background" />
        <div className="course-three-vignette" />

        <section className="course-three-test-panel">
          <span className="course-three-panel-icon">◇</span>

          <div className="course-three-panel-label">
            COURSE UNAVAILABLE
          </div>

          <h2>Celestial Divide</h2>

          <p>
            This course could not be loaded.
            Please return to the course map.
          </p>

          <div className="course-three-test-actions">
            <button
              className="course-three-primary"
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
    <main className="course-three-scene">

      {/* =====================================
          CELESTIAL DIVIDE ENVIRONMENT
      ====================================== */}

      <div className="course-three-background" />

      <div className="course-three-vignette" />

      <div className="course-three-glow" />

      <div className="course-three-particles" />

      {/* Drifting celestial clouds */}
      <div
        className="course-three-clouds"
        aria-hidden="true"
      >
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* Floating stardust */}
      <div
        className="course-three-stardust"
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

      {/* Celestial light shimmer */}
      <div className="course-three-aurora" />

      {/* Floating crystal motes */}
      <div
        className="course-three-crystal-motes"
        aria-hidden="true"
      >
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* =====================================
          COURSE TITLE
      ====================================== */}

      {phase !== "ready" && (
        <header className="course-three-header">
          <div className="course-three-eyebrow">
            THE CELESTIAL ASCENT
          </div>

          <h1>Celestial Divide</h1>

          <p>Course Three · The Third Champion</p>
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
        <section className="course-three-game-stage">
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
        <section className="course-three-test-panel course-three-victory-panel">
          <span className="course-three-panel-icon">✦</span>

          <div className="course-three-panel-label">
            CELESTIAL DIVIDE CLEARED
          </div>

          <h2>A Remarkable Achievement!</h2>

          <p>
            You've conquered the Celestial Divide!
            Emerald acknowledges your skill and awards
            you the third course badge.
          </p>

          <div className="course-three-medal">
            <span>✦</span>
            <small>COURSE THREE</small>
          </div>

          <div className="course-three-test-actions">
            <button
              className="course-three-primary"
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
        <section className="course-three-test-panel">
          <span className="course-three-panel-icon">✧</span>

          <div className="course-three-panel-label">
            THE THIRD BADGE
          </div>

          <h2>One More Champion Awaits</h2>

          <p>
            Emerald has reluctantly joined your journey!
            With three champions by your side, the path
            toward the King is nearly complete.
          </p>

          <div className="course-three-test-actions">
            <button
              className="course-three-primary"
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
