
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import DialogueBox from "@/components/dialogue/DialogueBox";
import GolfGame from "@/components/golf/GolfGame";
import { getCourseById } from "@/components/game/courses";

import {
  courseFourIntro,
  courseFourVictory,
} from "./dialogue";

import "./CourseFour.css";

type ScenePhase =
  | "intro"
  | "ready"
  | "celebration"
  | "victory"
  | "complete";

const COURSE_ID = "astral-summit";
const PROGRESS_KEY = "crystalGolf.completedCourses";

export default function CourseFour() {
  const router = useRouter();

  const [phase, setPhase] = useState<ScenePhase>("intro");
  const [dialogueIndex, setDialogueIndex] = useState(0);

  const course = getCourseById(COURSE_ID);

  const currentDialogue =
    phase === "intro" ? courseFourIntro : courseFourVictory;

  const currentEntry = currentDialogue[dialogueIndex];

  const characterSprites = {
    billy: {
      Neutral: "/images/characters/billy/Neutral.png",
      Laugh: "/images/characters/billy/Laugh.png",
      Serious: "/images/characters/billy/Serious.png",
    },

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
      Ponder: "/images/characters/emerald/Ponder.png",
    },
  };

  const handleNext = () => {
    if (dialogueIndex < currentDialogue.length - 1) {
      setDialogueIndex((previous) => previous + 1);
      return;
    }

    if (phase === "intro") {
      setDialogueIndex(0);
      setPhase("ready");
    } else if (phase === "victory") {
      setPhase("complete");
    }
  };

  const handleSkip = () => {
    setDialogueIndex(currentDialogue.length - 1);
  };

  const handleCourseComplete = () => {
    const completedCourses: string[] = JSON.parse(
      localStorage.getItem(PROGRESS_KEY) || "[]"
    );

    if (!completedCourses.includes(COURSE_ID)) {
      completedCourses.push(COURSE_ID);
    }

    localStorage.setItem(
      PROGRESS_KEY,
      JSON.stringify(completedCourses)
    );

    setPhase("celebration");
  };

  const startVictoryDialogue = () => {
    setDialogueIndex(0);
    setPhase("victory");
  };

  const continueToRoyalCeremony = () => {
    router.push("/royal-ceremony");
  };

  if (!course) {
    return (
      <main className="course-four">
        <div className="course-four-error">
          <h1>Course Unavailable</h1>
          <p>The Astral Summit could not be loaded.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="course-four">
      {/* Background */}
      <div className="course-four-background" />
      <div className="course-four-vignette" />
      <div className="course-four-glow" />

      {/* Celestial atmosphere */}
      <div className="course-four-particles" />

      <div className="course-four-stars">
        {Array.from({ length: 12 }).map((_, index) => (
          <span key={index} />
        ))}
      </div>

      <div className="course-four-crystal-motes">
        {Array.from({ length: 6 }).map((_, index) => (
          <span key={index} />
        ))}
      </div>

      <div className="course-four-rings" />
      <div className="course-four-atmosphere" />

      {/* Course Header */}
      <header className="course-four-header">
        <p className="course-four-eyebrow">
          THE FINAL ROYAL CHALLENGE
        </p>

        <h1>Astral Summit</h1>

        <p className="course-four-subtitle">
          Course Four · The Star King's Domain
        </p>
      </header>

      {/* Intro Dialogue */}
      {phase === "intro" && (
        <section className="course-four-scene">
          <DialogueBox
            entry={currentEntry}
            onNext={handleNext}
            onSkip={handleSkip}
            characterSprites={characterSprites}
            isLast={dialogueIndex === currentDialogue.length - 1}
          />
        </section>
      )}

      {/* Gameplay */}
      {phase === "ready" && (
        <section className="course-four-game-stage">
          <GolfGame
            course={course}
            onComplete={handleCourseComplete}
          />
        </section>
      )}

      {/* Victory Celebration */}
      {phase === "celebration" && (
        <section className="course-four-overlay">
          <div className="course-four-victory-panel">
            <div className="course-four-victory-glow" />

            <p className="course-four-victory-eyebrow">
              THE FINAL CHAMPION DEFEATED
            </p>

            <h1>A Royal Victory!</h1>

            <div className="course-four-medal">
              <span>♛</span>
            </div>

            <h2>ASTRAL SUMMIT</h2>

            <p>
              You have conquered every champion and claimed
              victory over the Star King himself!
            </p>

            <p className="course-four-victory-subtitle">
              Your royal destiny awaits...
            </p>

            <button
              className="course-four-continue"
              onClick={startVictoryDialogue}
            >
              Claim Your Victory
            </button>
          </div>
        </section>
      )}

      {/* Victory Dialogue */}
      {phase === "victory" && (
        <section className="course-four-scene">
          <DialogueBox
            entry={currentEntry}
            onNext={handleNext}
            characterSprites={characterSprites}
            isLast={dialogueIndex === currentDialogue.length - 1}
          />
        </section>
      )}

      {/* Royal Ceremony Transition */}
      {phase === "complete" && (
        <section className="course-four-overlay">
          <div className="course-four-victory-panel course-four-complete-panel">
            <div className="course-four-victory-glow" />

            <p className="course-four-victory-eyebrow">
              YOUR JOURNEY AS A CHALLENGER ENDS
            </p>

            <h1>Golf Queen of the Stars</h1>

            <div className="course-four-medal">
              <span>♛</span>
            </div>

            <p>
              The stars have witnessed your triumph.
              Now, it's time to claim your crown.
            </p>

            <button
              className="course-four-continue"
              onClick={continueToRoyalCeremony}
            >
              Proceed to Royal Ceremony
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
