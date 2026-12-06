
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DialogueBox from "@/components/dialogue/DialogueBox";
import type { DialogueEntry } from "@/components/dialogue/DialogueBox";
import styles from "./map.module.css";

const PROGRESS_KEY = "crystalGolf.completedCourses";
const INTRO_KEY = "crystalGolf.mapIntroSeen";

type Course = {
  id: string;
  name: string;
  subtitle: string;
  route: string;
  badge: string;
  position: string;
};

const courseList: Course[] = [
  {
    id: "crystal-meadow",
    name: "Crystal Meadow",
    subtitle: "Diamond · First Champion",
    route: "/course-one",
    badge: "/images/badges/DiamondBadge.png",
    position: "meadow",
  },
  {
    id: "shattered-ridge",
    name: "Shattered Ridge",
    subtitle: "Ruby · Second Champion",
    route: "/course-two",
    badge: "/images/badges/RubyBadge.png",
    position: "ridge",
  },
  {
    id: "celestial-divide",
    name: "Celestial Divide",
    subtitle: "Emerald · Third Champion",
    route: "/course-three",
    badge: "/images/badges/EmeraldBadge.png",
    position: "divide",
  },
  {
    id: "astral-summit",
    name: "Astral Summit",
    subtitle: "Billy Bison · Star King",
    route: "/course-four",
    badge: "/images/badges/CrystalCrown.png",
    position: "summit",
  },
];

const mapIntroDialogue: DialogueEntry[] = [
  {
    speaker: "Narrator",
    text: "Far beyond the familiar skies, across distant galaxies and seas of stars, lies a kingdom where golf is more than a game. It is a matter of honor, skill, and royalty.",
  },
  {
    speaker: "Narrator",
    text: "You have traveled across the stars to take part in the greatest tournament in the cosmos: a competition to determine the next Golf Queen of the Stars.",
  },
  {
    speaker: "Diamond",
    text: "And this is where your journey begins! The Star King has gathered his finest champions to guard the path to his throne.",
    character: { name: "diamond", expression: "Cheerful" },
  },
  {
    speaker: "Diamond",
    text: "Each destination holds a challenger. Defeat them in a match of golf, and you'll earn their recognition... along with a badge!",
    character: { name: "diamond", expression: "Cheerful" },
  },
  {
    speaker: "Narrator",
    text: "Your journey will take you through the Crystal Meadow, the Shattered Ridge, the Celestial Divide, and finally, the Astral Summit.",
  },
  {
    speaker: "Diamond",
    text: "Beat all the champions, make your way to the top, and challenge the Star King himself. Your crown is waiting!",
    character: { name: "diamond", expression: "Laughing" },
  },
  {
    speaker: "Narrator",
    text: "The tournament awaits. Your adventure begins now!",
  },
];

export default function MapPage() {
  const router = useRouter();

  const [isLoaded, setIsLoaded] = useState(false);
  const [completedCourses, setCompletedCourses] = useState<string[]>([]);
  const [showIntro, setShowIntro] = useState(false);
  const [introIndex, setIntroIndex] = useState(0);

  useEffect(() => {
    const savedProgress = localStorage.getItem(PROGRESS_KEY);
    const completed = savedProgress ? JSON.parse(savedProgress) : [];

    setCompletedCourses(
      Array.isArray(completed) ? completed : []
    );

    const introSeen = localStorage.getItem(INTRO_KEY);

    if (!introSeen) {
      setShowIntro(true);
    }

    setIsLoaded(true);
  }, []);

  const characterSprites = {
    diamond: {
      Neutral: "/images/characters/diamond/Neutral.png",
      Cheerful: "/images/characters/diamond/Cheerful.png",
      Laughing: "/images/characters/diamond/Laughing.png",
    },
  };

  const isCourseUnlocked = (index: number) => {
    if (index === 0) return true;

    return completedCourses.includes(courseList[index - 1].id);
  };

  const isCourseCompleted = (id: string) => {
    return completedCourses.includes(id);
  };

  const isCeremonyUnlocked = completedCourses.includes("astral-summit");

  const handleIntroNext = () => {
    if (introIndex < mapIntroDialogue.length - 1) {
      setIntroIndex((previous) => previous + 1);
      return;
    }

    localStorage.setItem(INTRO_KEY, "true");
    setShowIntro(false);
  };

  const handleIntroSkip = () => {
    localStorage.setItem(INTRO_KEY, "true");
    setShowIntro(false);
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset your adventure? All course progress, badges, and the map introduction will be reset."
    );

    if (!confirmed) return;

    localStorage.clear();
    router.push("/");
  };

  const openCourse = (course: Course, index: number) => {
    if (!isCourseUnlocked(index)) return;
    router.push(course.route);
  };

  if (!isLoaded) {
    return (
      <main className={styles.mapLoading}>
        <p>Preparing the celestial tournament...</p>
      </main>
    );
  }

  const currentEntry = mapIntroDialogue[introIndex];

  return (
    <main className={styles.mapPage}>
      {/* Background */}
      <div className={styles.mapBackground} />
      <div className={styles.mapVignette} />
      <div className={styles.mapGlow} />
      <div className={styles.mapStars} />
      <div className={styles.mapShootingStars} />
      <div className={styles.mapAtmosphere} />

      {/* Header */}
      <header className={styles.mapHeader}>
        <p className={styles.eyebrow}>THE CELESTIAL TOURNAMENT</p>
        <h1>Journey Across the Stars</h1>
        <p className={styles.headerSubtitle}>
          Four champions stand between you and the crown.
        </p>
      </header>

      {/* Main Map Layout */}
      <div className={styles.mapLayout}>
        {/* Course Map */}
        <section className={styles.courseMap}>
          <div className={styles.mapRoute}>
            <div className={styles.routeLine} />

            {courseList.map((course, index) => {
              const unlocked = isCourseUnlocked(index);
              const completed = isCourseCompleted(course.id);

              return (
                <button
                  key={course.id}
                  type="button"
                  className={`${styles.courseMarker} ${
                    styles[course.position]
                  } ${unlocked ? styles.unlocked : styles.locked} ${
                    completed ? styles.completed : ""
                  }`}
                  onClick={() => openCourse(course, index)}
                  disabled={!unlocked}
                  aria-label={`${course.name}: ${
                    unlocked ? "Unlocked" : "Locked"
                  }`}
                >
                  <span className={styles.markerIcon}>
                    {completed ? "✓" : unlocked ? "✦" : "🔒"}
                  </span>

                  <span className={styles.markerName}>
                    {course.name}
                  </span>

                  <span className={styles.markerSubtitle}>
                    {completed
                      ? "Champion defeated"
                      : unlocked
                      ? "Enter destination"
                      : "Complete the previous course"}
                  </span>

                  {completed && (
                    <span className={styles.completedBadge}>
                      <img src={course.badge} alt="" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Trophy Collection */}
        <aside className={styles.trophyPanel}>
          <div className={styles.trophyHeader}>
            <p className={styles.eyebrow}>YOUR ACHIEVEMENTS</p>
            <h2>Champion's Collection</h2>
            <p>Proof of your journey through the stars.</p>
          </div>

          <div className={styles.badgeCollection}>
            {courseList.slice(0, 3).map((course) => {
              const earned = isCourseCompleted(course.id);

              return (
                <div
                  key={course.id}
                  className={`${styles.trophyItem} ${
                    earned ? styles.earned : styles.unearned
                  }`}
                >
                  <div className={styles.badgeFrame}>
                    {earned ? (
                      <img src={course.badge} alt={`${course.name} badge`} />
                    ) : (
                      <span>?</span>
                    )}
                  </div>

                  <span>{course.name}</span>
                </div>
              );
            })}
          </div>

          <div className={styles.crownDivider}>
            <span />
            <span>ROYAL ACHIEVEMENT</span>
            <span />
          </div>

          <div
            className={`${styles.crownItem} ${
              isCourseCompleted("astral-summit")
                ? styles.earned
                : styles.unearned
            }`}
          >
            <div className={styles.crownFrame}>
              {isCourseCompleted("astral-summit") ? (
                <img
                  src="/images/badges/CrystalCrown.png"
                  alt="Crystal Crown"
                />
              ) : (
                <span>♛</span>
              )}
            </div>

            <h3>Crystal Crown</h3>
            <p>
              {isCourseCompleted("astral-summit")
                ? "Golf Queen of the Stars"
                : "Defeat the Star King to claim your crown."}
            </p>
          </div>

          {/* Collection Progress */}
          <div className={styles.collectionProgress}>
            <div className={styles.progressLabels}>
              <span>Collection Progress</span>
              <span>{completedCourses.length}/4</span>
            </div>

            <div className={styles.progressTrack}>
              <div
                className={styles.progressFill}
                style={{
                  width: `${(Math.min(completedCourses.length, 4) / 4) * 100}%`,
                }}
              />
            </div>
          </div>
        </aside>
      </div>

      {/* Royal Ceremony */}
      {isCeremonyUnlocked && (
        <section className={styles.ceremonySection}>
          <div>
            <p className={styles.eyebrow}>YOUR ROYAL DESTINY AWAITS</p>
            <h2>The Royal Ceremony</h2>
            <p>
              The Star King awaits. Return to the royal halls and claim
              your place among the stars.
            </p>
          </div>

          <button
            type="button"
            className={styles.ceremonyButton}
            onClick={() => router.push("/royal-ceremony")}
          >
            Revisit Ceremony
          </button>
        </section>
      )}

      {/* Footer */}
      <footer className={styles.mapFooter}>
        <p>
          {completedCourses.length === 4
            ? "The stars have recognized their queen."
            : "Your journey is written among the stars."}
        </p>

        <button
          type="button"
          className={styles.resetButton}
          onClick={handleReset}
        >
          <span>↻</span> Reset Adventure
        </button>
      </footer>

      {/* First-Time Map Introduction */}
      {showIntro && (
        <div className={styles.introOverlay}>
          <div className={styles.introBackdrop} />

          <div className={styles.introContent}>
            <p className={styles.introEyebrow}>
              A NEW JOURNEY BEGINS
            </p>

            <h2>Welcome to the Stars</h2>

            <DialogueBox
              entry={currentEntry}
              onNext={handleIntroNext}
              onSkip={handleIntroSkip}
              characterSprites={characterSprites}
              isLast={introIndex === mapIntroDialogue.length - 1}
            />
          </div>
        </div>
      )}
    </main>
  );
}
