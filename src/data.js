// Dummy data — replace with live API calls in Phase 2
// TODO Phase 2: Connect to Cricbuzz/CricAPI for live score data
// TODO Phase 2: Connect to Gemini API for AI-generated questions + commentary
// TODO Phase 3: Connect to Imagen for battle art generation

export const TEAMS = {
  CSK: {
    id: 'CSK',
    name: 'Chennai Super Kings',
    shortName: 'CSK',
    tagline: 'Whistle Podu 🦁',
    color: '#fdd663',
    colorDim: 'rgba(253,214,99,0.15)',
    colorGlow: 'rgba(253,214,99,0.4)',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/en/thumb/2/2b/Chennai_Super_Kings_Logo.svg/120px-Chennai_Super_Kings_Logo.svg.png',
    playerUrl: 'https://documents.iplt20.com/ipl/IPLHeadshot2026/57.png',
    playerName: 'MS Dhoni',
  },
  RCB: {
    id: 'RCB',
    name: 'Royal Challengers Bangalore',
    shortName: 'RCB',
    tagline: 'Ee Sala Cup Namde 🔴',
    color: '#f28b82',
    colorDim: 'rgba(242,139,130,0.15)',
    colorGlow: 'rgba(242,139,130,0.4)',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/en/d/d4/Royal_Challengers_Bengaluru_Logo.svg',
    playerUrl: 'https://documents.iplt20.com/ipl/IPLHeadshot2026/2.png',
    playerName: 'Virat Kohli',
  },
};

export const DUMMY_MATCH = {
  title: 'CSK vs RCB • IPL 2025 • Live',
  team1: 'CSK',
  score1: '145/4',
  team2: 'RCB',
  score2: '167/6',
  overs: '16.2',
  crr: '8.92',
  rrr: '11.47',
  balls: ['4', '1', 'W', '0', '6', '2'],
};

export const DUMMY_COMMENTARY = [
  "Bumrah bowls a sharp yorker — Dhoni digs it out for a single.",
  "FOUR! Gaikwad hammers it through covers, the crowd goes wild!",
  "Siraj fires a bouncer — ducked comfortably by the batsman.",
  "SIX! Over the long-on boundary, what a strike from Jadeja!",
  "Excellent fielding from Maxwell — they keep it to just two runs.",
];

export const DUMMY_QUESTIONS = [
  {
    id: 'q1',
    over: 16,
    text: 'Dhoni walks in now. What happens next?',
    options: [
      { id: 'a', text: 'Go berserk 💥', emoji: '💥' },
      { id: 'b', text: 'Rotate strike 🔄', emoji: '🔄' },
    ],
    results: { a: 58, b: 42 },
  },
  {
    id: 'q2',
    over: 16,
    text: 'Last 2 overs. Who delivers for CSK?',
    options: [
      { id: 'a', text: 'Jadeja with a six 🏏', emoji: '🏏' },
      { id: 'b', text: 'Dhoni finishes it 🦁', emoji: '🦁' },
    ],
    results: { a: 37, b: 63 },
  },
];

export const DUMMY_WAR_SCORES = {
  CSK: { percent: 62, fans: 12403 },
  RCB: { percent: 38, fans: 9821 },
};

export const DUMMY_OVER_RESULT = {
  winningTeam: 'CSK',
  taunt: 'THALA FOR A REASON 🦁',
  subtitle: 'CSK leads the FanWar • Over 16',
};

export const DUMMY_POST_MATCH = {
  winningTeam: 'CSK',
  headline: 'CSK WINS THE FANWAR 🏆',
  cskPercent: 68,
  rcbPercent: 32,
  roast: '"We have played 10 finals. Sit down, Bangalore." — Every CSK fan ever',
  userStats: {
    answered: 6,
    correct: 4,
    streak: 3,
  },
};
