import { useState, useEffect, useRef } from 'react';

const CRIC_KEY = import.meta.env.VITE_CRIC_KEY || '9b800fc6-0c7b-470e-8af3-a7e0e749a097';
const CACHE_KEY = 'fanwar_cricket_v1';
const POLL_MS = 60000;
const SIM_BALL_MS = 12000;
const SIM_BALLS = ['0','1','2','4','6','W','1','2','0','1','4'];

const DUMMY = {
  matchId: null,
  team1: 'CSK', score1: '156/4', team2: 'RCB', score2: '189/6',
  overs: '18.3', crr: '8.92', rrr: '12.4', status: 'live',
  balls: ['4','1','W','0','6','2'], isReal: false,
};

function parse(data) {
  const match = (data || []).find(m => {
    const n = (m.name || '').toLowerCase();
    return n.includes('csk') && n.includes('rcb');
  });
  if (!match) return null;
  const s = match.score || [];
  const i1 = s[0], i2 = s[1];
  const activeInning = i2 || i1;
  const overs = activeInning ? String(activeInning.o) : '0';
  const runs = activeInning ? activeInning.r : 0;
  const crr = activeInning && activeInning.o > 0 ? (runs / activeInning.o).toFixed(2) : '0.00';
  return {
    matchId: match.id || null,
    team1: 'CSK',
    score1: i1 ? `${i1.r}/${i1.w}` : '—',
    team2: 'RCB',
    score2: i2 ? `${i2.r}/${i2.w}` : '—',
    overs, crr, rrr: '—',
    status: match.status || 'Live',
    balls: ['4','1','0','6','2','W'],
    isReal: true,
  };
}

export function useCricketData() {
  const [data, setData] = useState(() => {
    try {
      const c = JSON.parse(localStorage.getItem(CACHE_KEY));
      if (c && Date.now() - c.ts < POLL_MS) return c.data;
    } catch (_) {}
    return DUMMY;
  });

  const [simBalls, setSimBalls] = useState(DUMMY.balls);
  const isReal = data.isReal;

  const fetchData = async () => {
    try {
      const res = await fetch(
        `https://api.cricapi.com/v1/currentMatches?apikey=${CRIC_KEY}&offset=0`
      );
      const json = await res.json();
      if (json.status !== 'success') throw new Error('API status error');
      const parsed = parse(json.data);
      if (!parsed) throw new Error('No CSK vs RCB match found');
      localStorage.setItem(CACHE_KEY, JSON.stringify({ data: parsed, ts: Date.now() }));
      setData(parsed);
    } catch (e) {
      console.warn('[CricAPI] silent fallback:', e.message);
    }
  };

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, POLL_MS);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (isReal) return;
    const id = setInterval(() => {
      setSimBalls(prev => {
        const b = SIM_BALLS[Math.floor(Math.random() * SIM_BALLS.length)];
        return [...prev.slice(-5), b];
      });
    }, SIM_BALL_MS);
    return () => clearInterval(id);
  }, [isReal]);

  return { ...data, balls: isReal ? data.balls : simBalls };
}
