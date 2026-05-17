import { useState, useEffect, useRef } from 'react';

const GEMINI_KEY = import.meta.env.VITE_GEMINI_KEY || 'AIzaSyCnDqE-FQXYbD0wIFC9quOeX7TU6lrfIKg';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`;
const MIN_INTERVAL_MS = 10000; // rate-limit: max 1 call per 10s

const FALLBACK = [
  "Dhoni does what Dhoni does — cold-blooded finish.",
  "Bumrah's yorker — absolutely nowhere to go.",
  "Six! Pure carnage from the batsman!",
  "Dot ball. The pressure is immense.",
  "OUT! The stadium falls completely silent.",
  "A cheeky single keeps the strike rotating.",
];
let fbIdx = 0;

export function useGeminiCommentary({ score, overs, balls }) {
  const [commentary, setCommentary] = useState(FALLBACK[0]);
  const lastBallRef = useRef(null);
  const lastCallRef = useRef(0);

  const latestBall = balls?.[balls.length - 1];

  useEffect(() => {
    if (latestBall === lastBallRef.current) return;
    lastBallRef.current = latestBall;

    const now = Date.now();
    if (now - lastCallRef.current < MIN_INTERVAL_MS) {
      // Rate-limited — use fallback silently
      fbIdx = (fbIdx + 1) % FALLBACK.length;
      setCommentary(FALLBACK[fbIdx]);
      return;
    }
    lastCallRef.current = now;

    const result =
      latestBall === 'W' ? 'Wicket' :
      latestBall === '6' ? 'Six' :
      latestBall === '4' ? 'Four' :
      latestBall === '0' ? 'Dot ball' : `${latestBall} run`;

    const prompt =
      `Cricket: ${result} (${latestBall} runs). Score ${score} in ${overs} overs. ` +
      `Write ONE commentary line. Max 12 words. Punchy and dramatic.`;

    fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 60, temperature: 0.8 },
      }),
    })
      .then(r => r.json())
      .then(json => {
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) setCommentary(text);
        else throw new Error('empty');
      })
      .catch(e => {
        console.warn('[Gemini Commentary] silent fallback:', e.message);
        fbIdx = (fbIdx + 1) % FALLBACK.length;
        setCommentary(FALLBACK[fbIdx]);
      });
  }, [latestBall]); // eslint-disable-line

  return { commentary };
}
