import { useState, useEffect, useRef } from 'react';

const GEMINI_KEY = import.meta.env.VITE_GEMINI_KEY || 'AIzaSyCnDqE-FQXYbD0wIFC9quOeX7TU6lrfIKg';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`;

const DUMMY_POOL = [
  {
    question: "Did MS Dhoni score 63 off 19 balls in CLT20 2013?",
    a: "Yes, vs SRH 🚀",
    b: "No, it was 50 off 16 🧱",
    c: "No, he scored 63 off 30 🏏",
    d: "No, it was IPL 2018 ❌",
    correctAnswer: "a"
  },
  {
    question: "What is Virat Kohli's highest score in IPL history?",
    a: "113 vs KXIP (2016) 👑",
    b: "109 vs GL (2016) 🏏",
    c: "122 vs AFG (2022) 🇦🇫",
    d: "101* vs GT (2023) ⚡",
    correctAnswer: "a"
  },
  {
    question: "Who won the epic CSK vs RCB IPL 2011 Final?",
    a: "CSK by 58 runs 🏆",
    b: "RCB by 6 wickets 🔴",
    c: "CSK by 10 runs 🦁",
    d: "RCB by 5 runs 👑",
    correctAnswer: "a"
  },
  {
    question: "How many IPL centuries did Virat Kohli score in 2016?",
    a: "4 centuries 💯",
    b: "3 centuries 🔥",
    c: "5 centuries 👑",
    d: "2 centuries 💥",
    correctAnswer: "a"
  },
  {
    question: "What is MS Dhoni's highest score in ODI cricket?",
    a: "183* vs Sri Lanka 🇱🇰",
    b: "148 vs Pakistan 🇵🇰",
    c: "139* vs Australia 🇦🇺",
    d: "113* vs Pakistan 💥",
    correctAnswer: "a"
  },
  {
    question: "Who was the RCB captain in the IPL 2009 season?",
    a: "Anil Kumble 🎯",
    b: "Kevin Pietersen 🦁",
    c: "Rahul Dravid 🧱",
    d: "Virat Kohli 👑",
    correctAnswer: "a"
  }
];

let poolIdx = 0;
function nextDummy() { return DUMMY_POOL[poolIdx++ % DUMMY_POOL.length]; }

function shape(q, isAI) {
  return {
    id: `q_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    text: q.question,
    options: [
      { id: 'a', text: q.a },
      { id: 'b', text: q.b },
      { id: 'c', text: q.c },
      { id: 'd', text: q.d }
    ],
    results: {
      a: q.resA || 35 + Math.floor(Math.random() * 15),
      b: q.resB || 15 + Math.floor(Math.random() * 15),
      c: q.resC || 10 + Math.floor(Math.random() * 10),
      d: q.resD || 5 + Math.floor(Math.random() * 10)
    },
    correctAnswer: q.correctAnswer || 'a',
    isAI,
  };
}

function normalize(q) {
  const sum = q.results.a + q.results.b + q.results.c + q.results.d;
  const factor = 100 / sum;
  q.results.a = Math.round(q.results.a * factor);
  q.results.b = Math.round(q.results.b * factor);
  q.results.c = Math.round(q.results.c * factor);
  q.results.d = 100 - (q.results.a + q.results.b + q.results.c);
  return q;
}

function makeDummyPair() {
  return [normalize(shape(nextDummy(), false)), normalize(shape(nextDummy(), false))];
}

export function useGeminiQuestions({ score1, score2, overs, status }) {
  const [questions, setQuestions] = useState(makeDummyPair);
  const [loading, setLoading] = useState(false);
  const lastOverRef = useRef(-1);

  const overInt = Math.floor(parseFloat(overs) || 0);

  useEffect(() => {
    if (overInt === lastOverRef.current) return;
    lastOverRef.current = overInt;
    generate();
  }, [overInt]); // eslint-disable-line

  const generate = async () => {
    setLoading(true);
    try {
      const prompt =
        `You are a cricket historian and analyst for FanWar.\n` +
        `Match: CSK vs RCB\nScore: ${score1} vs ${score2}\nOvers: ${overs}\n\n` +
        `Generate exactly 2 interesting cricket trivia/stats-based questions, one about MS Dhoni/CSK stats and one about Virat Kohli/RCB stats.\n` +
        `Example: "Did MS Dhoni score 63 off 19 balls in CLT20 2013?"\n` +
        `Rules: Each question must have EXACTLY 4 options: a, b, c, d. One of them must be the historically correct answer. Maximum 15 words per question and 6 words per option.\n` +
        `Return ONLY this JSON schema (no markdown, no backticks):\n` +
        `{\n` +
        `  "q1": {\n` +
        `    "question": "...",\n` +
        `    "a": "...",\n` +
        `    "b": "...",\n` +
        `    "c": "...",\n` +
        `    "d": "...",\n` +
        `    "correctAnswer": "a"\n` +
        `  },\n` +
        `  "q2": {\n` +
        `    "question": "...",\n` +
        `    "a": "...",\n` +
        `    "b": "...",\n` +
        `    "c": "...",\n` +
        `    "d": "...",\n` +
        `    "correctAnswer": "b"\n` +
        `  }\n` +
        `}`;

      const res = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 250, temperature: 0.95 },
        }),
      });
      const json = await res.json();
      let text = json.candidates?.[0]?.content?.parts?.[0]?.text || '';
      text = text.replace(/```json|```/gi, '').trim();
      const raw = JSON.parse(text);
      setQuestions([
        normalize(shape({ question: raw.q1.question, a: raw.q1.a, b: raw.q1.b, c: raw.q1.c, d: raw.q1.d, correctAnswer: raw.q1.correctAnswer }, true)),
        normalize(shape({ question: raw.q2.question, a: raw.q2.a, b: raw.q2.b, c: raw.q2.c, d: raw.q2.d, correctAnswer: raw.q2.correctAnswer }, true)),
      ]);
    } catch (e) {
      console.warn('[Gemini Questions] silent fallback:', e.message);
      setQuestions(makeDummyPair());
    } finally {
      setLoading(false);
    }
  };

  return { questions, loading };
}
