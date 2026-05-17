import { useState, useEffect } from 'react';

const GEMINI_KEY = import.meta.env.VITE_GEMINI_KEY || 'AIzaSyCnDqE-FQXYbD0wIFC9quOeX7TU6lrfIKg';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`;
const FALLBACK = '5 titles. You have 1. Come back when you match us, Bangalore. 🏆';

export function useGeminiRoast({ winner, loser, winPct, losePct }) {
  const [roast, setRoast] = useState(FALLBACK);
  const [isAI, setIsAI] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const prompt =
      `FanWar result: ${winner} fans beat ${loser} fans ${winPct}% vs ${losePct}%.\n` +
      `Write a 2-line playful savage cricket rivalry roast.\n` +
      `Facts: CSK has 5 IPL titles. RCB has 0 titles.\n` +
      `${winner} fans are celebrating. Max 30 words. No hashtags.`;

    fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 80, temperature: 0.9 },
      }),
    })
      .then(r => r.json())
      .then(json => {
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (!cancelled && text) { setRoast(text); setIsAI(true); }
        else throw new Error('empty');
      })
      .catch(e => {
        console.warn('[Gemini Roast] silent fallback:', e.message);
        if (!cancelled) { setRoast(FALLBACK); setIsAI(false); }
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [winner, loser, winPct, losePct]); // eslint-disable-line

  return { roast, isAI, loading };
}
