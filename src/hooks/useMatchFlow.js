import { useState, useEffect, useRef, useCallback } from 'react';

const TOTAL_OVERS = 20;
const BALL_MS = 12000;        // 12s per ball
const GET_READY_S = 5;        // 5s countdown before question

export const PHASE = {
  BATTING:     'batting',
  GET_READY:   'get-ready',
  QUESTION:    'question',
  OVER_RESULT: 'over-result',
  MATCH_DONE:  'match-done',
};

const INITIAL = {
  over: 1, ballInOver: 0,
  phase: PHASE.BATTING,
  qIdx: 0,             // 0 = Q1 (after ball 3), 1 = Q2 (after ball 6)
  getReadyCount: GET_READY_S,
};

export function useMatchFlow() {
  const [s, setS] = useState(INITIAL);
  const sRef = useRef(s); sRef.current = s;

  // ── Ball timer (only during BATTING) ─────────────────────────────
  useEffect(() => {
    if (s.phase !== PHASE.BATTING) return;
    const id = setTimeout(() => {
      setS(prev => {
        const next = prev.ballInOver + 1;
        if (next === 1) return { ...prev, ballInOver: next, phase: PHASE.GET_READY, qIdx: 0, getReadyCount: GET_READY_S };
        if (next === 4) return { ...prev, ballInOver: next, phase: PHASE.GET_READY, qIdx: 1, getReadyCount: GET_READY_S };
        return { ...prev, ballInOver: next };
      });
    }, BALL_MS);
    return () => clearTimeout(id);
  }, [s.ballInOver, s.phase]);

  // ── Get-ready countdown ───────────────────────────────────────────
  useEffect(() => {
    if (s.phase !== PHASE.GET_READY) return;
    if (s.getReadyCount <= 0) { setS(p => ({ ...p, phase: PHASE.QUESTION })); return; }
    const id = setTimeout(() => setS(p => ({ ...p, getReadyCount: p.getReadyCount - 1 })), 1000);
    return () => clearTimeout(id);
  }, [s.phase, s.getReadyCount]);

  // ── Called when user answers a question ──────────────────────────
  const onAnswered = useCallback(() => {
    setS(p => {
      if (p.qIdx === 1) return { ...p, phase: PHASE.OVER_RESULT };
      return { ...p, phase: PHASE.BATTING }; // Q1 done → back to batting
    });
  }, []);

  // ── Called when over-result overlay is dismissed ─────────────────
  const onOverDismissed = useCallback(() => {
    setS(p => {
      const nextOver = p.over + 1;
      if (nextOver > TOTAL_OVERS) return { ...p, phase: PHASE.MATCH_DONE };
      return { ...INITIAL, over: nextOver };
    });
  }, []);

  return {
    over: s.over, ballInOver: s.ballInOver, phase: s.phase,
    qIdx: s.qIdx, getReadyCount: s.getReadyCount,
    onAnswered, onOverDismissed,
    totalOvers: TOTAL_OVERS,
  };
}
