
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

type OpeningPhase = "dedication" | "fading" | "title";

export default function Home() {
  const [phase, setPhase] = useState<OpeningPhase>("dedication");
  const router = useRouter();

  // Cinematic dedication sequence
  useEffect(() => {
    if (phase !== "dedication") return;

    const fadeTimer = window.setTimeout(() => {
      setPhase("fading");
    }, 5200);

    return () => window.clearTimeout(fadeTimer);
  }, [phase]);

  // Wait for the dedication to completely disappear
  useEffect(() => {
    if (phase !== "fading") return;

    const titleTimer = window.setTimeout(() => {
      setPhase("title");
    }, 1200);

    return () => window.clearTimeout(titleTimer);
  }, [phase]);

  // Skip the cinematic introduction
  const skipIntro = () => {
    setPhase("title");
  };

  // Navigate to the separate map page
  const startAdventure = () => {
    router.push("/map");
  };

  return (
    <main className={styles.opening}>

      {/* =====================================
          DEDICATION SCREEN
      ===================================== */}

      {phase !== "title" && (
        <section
          className={`${styles.dedication} ${
            phase === "fading" ? styles.dedicationFadeOut : ""
          }`}
        >
          <div className={styles.dedicationContent}>
            <span className={styles.dedicationLabel}>
              A SPECIAL CELEBRATION
            </span>

            <h1>Dedicated to Andi</h1>

            <p>Happy Birthday!</p>

            <div className={styles.dedicationLine} />
          </div>

          {phase === "dedication" && (
            <button
              className={styles.skipButton}
              onClick={skipIntro}
            >
              SKIP INTRO <span>→</span>
            </button>
          )}
        </section>
      )}

      {/* =====================================
          CELESTIAL TITLE SCREEN
      ===================================== */}

      {phase === "title" && (
        <section className={styles.titleScreen}>

          {/* Background image */}
          <div className={styles.worldBackground} />

          {/* Dark overlay for readability */}
          <div className={styles.worldShade} />

          {/* Atmospheric effects */}
          <div className={styles.stars} />
          <div className={styles.ambientGlow} />

          {/* Shooting stars */}
          <div className={styles.shootingStar} />
          <div className={styles.shootingStarTwo} />

          {/* Floating crystals */}
          <div className={`${styles.crystal} ${styles.crystalOne}`} />
          <div className={`${styles.crystal} ${styles.crystalTwo}`} />
          <div className={`${styles.crystal} ${styles.crystalThree}`} />
          <div className={`${styles.crystal} ${styles.crystalFour}`} />

          {/* Main title */}
          <div className={styles.titleContent}>

            <span className={styles.eyebrow}>
              AN EXTRAORDINARY JOURNEY AWAITS
            </span>

            <div className={styles.titleEmblem}>
              ✧
            </div>

            <h1>
              BEYOND
              <span>THE FAIRWAY</span>
            </h1>

            <div className={styles.titleDivider}>
              <span />
              ✦
              <span />
            </div>

            <p className={styles.subtitle}>
              Four challenges. One extraordinary adventure.
            </p>

            <button
              className={styles.playButton}
              onClick={startAdventure}
            >
              <span>Begin Your Journey</span>
              <span className={styles.playArrow}>→</span>
            </button>

            <span className={styles.footerText}>
              A CELESTIAL GOLF ADVENTURE
            </span>

          </div>
        </section>
      )}

    </main>
  );
}
