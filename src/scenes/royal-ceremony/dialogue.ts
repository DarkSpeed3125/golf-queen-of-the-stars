
import { DialogueEntry } from "@/components/dialogue/DialogueBox";

export const royalCeremonyIntro: DialogueEntry[] = [
  {
    speaker: "Narrator",
    text: "Beyond the Astral Summit lies the grandest hall in the kingdom. A place reserved for the most extraordinary occasions...",
  },
  {
    speaker: "Narrator",
    text: "Golden banners hang from the towering columns. Crystal lights illuminate the hall, while the stars themselves seem to gather overhead.",
  },
  {
    speaker: "Narrator",
    text: "Today, the kingdom has gathered for one very special occasion. The crowning of a new ruler.",
  },
  {
    speaker: "Billy Bison",
    text: "HAHAHA! Welcome, everyone! Today, we gather to celebrate a truly remarkable achievement!",
    character: { name: "billy", expression: "Laugh" },
  },
  {
    speaker: "Billy Bison",
    text: "After defeating my champions and besting me in the greatest match the stars have witnessed, our challenger has earned the right to rule!",
    character: { name: "billy", expression: "Neutral" },
  },
  {
    speaker: "Diamond",
    text: "You've come so far! From the Crystal Meadow all the way to the Astral Summit. And now, look at you!",
    character: { name: "diamond", expression: "Cheerful" },
  },
  {
    speaker: "Ruby",
    text: "I still can't believe you actually beat Billy! That match was incredible!",
    character: { name: "ruby", expression: "Impressed" },
  },
  {
    speaker: "Emerald",
    text: "An impressive accomplishment. Your skill has certainly exceeded my expectations.",
    character: { name: "emerald", expression: "Ponder" },
  },
  {
    speaker: "Diamond",
    text: "That's Emerald for 'You're amazing!' Trust me, that's practically a standing ovation from him.",
    character: { name: "diamond", expression: "Laughing" },
  },
  {
    speaker: "Emerald",
    text: "...I suppose that's one way to put it.",
    character: { name: "emerald", expression: "Bored" },
  },
  {
    speaker: "Billy Bison",
    text: "And now, the moment we've all been waiting for! Bring forth the Crystal Crown!",
    character: { name: "billy", expression: "Serious" },
  },
  {
    speaker: "Narrator",
    text: "A radiant crown of shimmering crystals is brought before you. Its brilliant light reflects across the hall, illuminating every face in attendance.",
  },
  {
    speaker: "Billy Bison",
    text: "This crown represents the highest honor among the stars. It is a symbol of strength, determination, and the spirit of a true champion.",
    character: { name: "billy", expression: "Neutral" },
  },
  {
    speaker: "Billy Bison",
    text: "By the authority of the Star Kingdom, I hereby crown you... Golf Queen of the Stars!",
    character: { name: "billy", expression: "Laugh" },
  },
  {
    speaker: "Narrator",
    text: "The Crystal Crown is placed upon your head. A brilliant wave of light spreads throughout the hall as the stars shine in celebration.",
  },
  {
    speaker: "Ruby",
    text: "ALL HAIL THE QUEEN!",
    character: { name: "ruby", expression: "Neutral" },
  },
  {
    speaker: "Diamond",
    text: "Wait! Wait! There's one more thing!",
    character: { name: "diamond", expression: "Cheerful" },
  },
  {
    speaker: "Diamond",
    text: "We can't have a queen without knowing her name! Everyone deserves to know who stands before us!",
    character: { name: "diamond", expression: "Laughing" },
  },
  {
    speaker: "Billy Bison",
    text: "Quite right! A queen must be properly announced! So, Your Majesty...",
    character: { name: "billy", expression: "Neutral" },
  },
  {
    speaker: "Billy Bison",
    text: "Tell us... what name shall echo throughout the stars?",
    character: { name: "billy", expression: "Laugh" },
  },
];

export const royalCeremonyAnnouncement = (
  playerName: string
): DialogueEntry[] => [
  {
    speaker: "Narrator",
    text: `The hall falls silent for a moment. Then, the name of the new queen rings throughout the kingdom...`,
  },
  {
    speaker: "Everyone",
    text: `ALL HAIL ${playerName.toUpperCase()}, GOLF QUEEN OF THE STARS!`,
  },
  {
    speaker: "Narrator",
    text: "Cheers erupt from every corner of the royal hall. Golden confetti and shimmering stars rain down as the entire kingdom celebrates its new queen.",
  },
  {
    speaker: "Billy Bison",
    text: `Long may Queen ${playerName} reign among the stars!`,
    character: { name: "billy", expression: "Laugh" },
  },
  {
    speaker: "Diamond",
    text: "HAPPY BIRTHDAY, YOUR MAJESTY!!",
    character: { name: "diamond", expression: "Laughing" },
  },
  {
    speaker: "Ruby",
    text: "YOU DESERVE EVERY BIT OF THIS! HAPPY BIRTHDAY!",
    character: { name: "ruby", expression: "Determined" },
  },
  {
    speaker: "Emerald",
    text: "Happy birthday. I hope the year ahead is a good one.",
    character: { name: "emerald", expression: "Ponder" },
  },
  {
    speaker: "Narrator",
    text: "And so, beneath a sky filled with stars, a new queen takes her place in the kingdom's history.",
  },
];
