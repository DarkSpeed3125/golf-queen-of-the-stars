
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import DialogueBox from "@/components/dialogue/DialogueBox";

import {
  royalCeremonyIntro,
  royalCeremonyAnnouncement,
} from "./dialogue";

import "./RoyalCeremony.css";

type CeremonyPhase =
  | "coronation"
  | "name-entry"
  | "announcement"
  | "finale";

export default function RoyalCeremony() {
  const router = useRouter();

  const [phase, setPhase] = useState<CeremonyPhase>("coronation");
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [playerName, setPlayerName] = useState("");

  const characterSprites = {
    billy: {
      Neutral: "/images/characters/billy/Neutral.png",
      Laugh: "/images/characters/billy/Laugh.png",
      Determined: "/images/characters/billy/Determined.png",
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
      Excited: "/images/characters/ruby/Excited.png",
    },

    emerald: {
      Neutral: "/images/characters/emerald/Neutral.png",
      Bored: "/images/characters/emerald/Bored.png",
      Ponder: "/images/characters/emerald/Ponder.png",
    },
  };

  const currentDialogue =
    phase === "coronation"
      ? royalCeremonyIntro
      : phase === "announcement"
      ? royalCeremonyAnnouncement(playerName.trim())
      : [];

  const currentEntry = currentDialogue[dialogueIndex];

  const handleNext = () => {
    if (dialogueIndex < currentDialogue.length - 1) {
      setDialogueIndex((previous) => previous + 1);
      return;
    }

    if (phase === "coronation") {
      setDialogueIndex(0);
      setPhase("name-entry");
    } else if (phase === "announcement") {
      setDialogueIndex(0);
      setPhase("finale");
    }
  };

  const handleSkip = () => {
    if (phase === "coronation") {
      setDialogueIndex(royalCeremonyIntro.length - 1);
    }
  };

  const handleNameSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = playerName.trim();

    if (!trimmedName) return;

    setPlayerName(trimmedName);
    setDialogueIndex(0);
    setPhase("announcement");
  };

  const returnToMap = () => {
    router.push("/map");
  };

  return (
    <main className="royal-ceremony">
      {/* Background */}
      <div className="ceremony-background" />
      <div className="ceremony-vignette" />
      <div className="ceremony-glow" />
      <div className="ceremony-stars" />
      <div className="ceremony-atmosphere" />

      {/* Decorative Celestial Effects */}
      <div className="ceremony-rings" />

      {/* Header */}
      <header className="ceremony-header">
        <p className="ceremony-eyebrow">
          THE GRAND CORONATION
        </p>

        <h1>Royal Ceremony</h1>

        <p className="ceremony-subtitle">
          A new queen rises among the stars.
        </p>
      </header>

      {/* Coronation Dialogue */}
      {phase === "coronation" && (
        <section className="ceremony-scene">
          <DialogueBox
            entry={currentEntry}
            onNext={handleNext}
            onSkip={handleSkip}
            characterSprites={characterSprites}
            isLast={dialogueIndex === currentDialogue.length - 1}
          />
        </section>
      )}

      {/* Player Name Entry */}
      {phase === "name-entry" && (
        <section className="ceremony-name-overlay">
          <div className="ceremony-name-panel">
            <div className="ceremony-name-glow" />

            <p className="ceremony-eyebrow">
              YOUR MAJESTY
            </p>

            <h2>What Shall We Call Our Queen?</h2>

            <p className="ceremony-name-description">
              The entire kingdom awaits your name.
              What name shall echo throughout the stars?
            </p>

            <form
              className="ceremony-name-form"
              onSubmit={handleNameSubmit}
            >
              <label htmlFor="queen-name">
                Your Royal Name
              </label>

              <input
                id="queen-name"
                type="text"
                value={playerName}
                onChange={(event) => setPlayerName(event.target.value)}
                placeholder="Enter your name..."
                maxLength={24}
                autoComplete="off"
                autoFocus
                required
              />

              <button
                type="submit"
                className="ceremony-button"
                disabled={!playerName.trim()}
              >
                Crown Me!
              </button>
            </form>
          </div>
        </section>
      )}

      {/* Royal Announcement */}
      {phase === "announcement" && (
        <section className="ceremony-announcement">
          {/* Falling Confetti */}
          <div className="ceremony-confetti" aria-hidden="true">
            {Array.from({ length: 55 }).map((_, index) => (
              <span key={index} />
            ))}
          </div>

          <div className="ceremony-announcement-content">
            <p className="ceremony-eyebrow">
              THE KINGDOM PROCLAIMS
            </p>

            <h2 className="ceremony-queen-name">
              {playerName.toUpperCase()}
            </h2>

            <p className="ceremony-queen-title">
              Golf Queen of the Stars
            </p>

            <div className="ceremony-announcement-dialogue">
              <DialogueBox
                entry={currentEntry}
                onNext={handleNext}
                characterSprites={characterSprites}
                isLast={dialogueIndex === currentDialogue.length - 1}
              />
            </div>
          </div>
        </section>
      )}

      {/* Final Birthday Message */}
      {phase === "finale" && (
        <section className="ceremony-finale">
          <div className="ceremony-confetti" aria-hidden="true">
            {Array.from({ length: 55 }).map((_, index) => (
              <span key={index} />
            ))}
          </div>

          <div className="ceremony-finale-panel">
            <div className="ceremony-finale-glow" />

            <p className="ceremony-eyebrow">
              A ROYAL CELEBRATION
            </p>

            <h1>Happy Birthday!</h1>

            <p className="ceremony-finale-name">
              {playerName}
            </p>

            <div className="ceremony-crown">
              <img
                src="/images/badges/CrystalCrown.png"
                alt="The Crystal Crown"
              />
            </div>

            <h2>Golf Queen of the Stars</h2>

            <div className="ceremony-finale-divider">
              <span />
              <span>✦</span>
              <span />
            </div>

            <p>
              Your journey across the stars has come to an end,
              but the memories you've made will shine forever.
            </p>

            <p>
              Thank you for joining us on this adventure.
              We hope you enjoyed every challenge, every surprise,
              and every moment along the way.
            </p>

            <p className="ceremony-finale-wish">
              May your year be as extraordinary as you are.
            </p>

            <p className="ceremony-finale-signoff">
              With love, and a very happy birthday!
            </p>

            <button
              type="button"
              className="ceremony-button"
              onClick={returnToMap}
            >
              Return to the Celestial Map
            </button>

            <p className="ceremony-finale-footer">
              Your adventure will always be waiting among the stars.
            </p>
          </div>
        </section>
      )}
    </main>
  );
}
