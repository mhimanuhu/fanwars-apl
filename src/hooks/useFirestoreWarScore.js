import { useState, useEffect, useCallback } from 'react';
import { db } from '../firebase.js';
import { collection, onSnapshot, addDoc } from 'firebase/firestore';

const MATCH_DOC = 'csk-rcb-ipl2025';
const FALLBACK = { cskPct: 62, rcbPct: 38, cskCount: 12403, rcbCount: 9821 };

export function useFirestoreWarScore() {
  const [scores, setScores] = useState(FALLBACK);

  useEffect(() => {
    let unsub;
    try {
      const ref = collection(db, 'fanwar', MATCH_DOC, 'answers');
      unsub = onSnapshot(
        ref,
        snap => {
          let csk = 0, rcb = 0;
          snap.forEach(d => {
            const t = d.data().team;
            if (t === 'CSK') csk++;
            else if (t === 'RCB') rcb++;
          });
          const total = csk + rcb;
          if (total === 0) return; // keep fallback until real data
          setScores({
            cskPct: Math.round((csk / total) * 100),
            rcbPct: Math.round((rcb / total) * 100),
            cskCount: csk,
            rcbCount: rcb,
          });
        },
        err => console.warn('[Firestore] onSnapshot silent fallback:', err.message)
      );
    } catch (e) {
      console.warn('[Firestore] setup silent fallback:', e.message);
    }
    return () => { try { unsub?.(); } catch (_) {} };
  }, []);

  const addAnswer = useCallback(({ userId, userTeam, questionId, answer }) => {
    try {
      addDoc(collection(db, 'fanwar', MATCH_DOC, 'answers'), {
        userId: userId || Math.random().toString(36).slice(2),
        team: userTeam,
        questionId,
        answer,
        ts: Date.now(),
      }).catch(e => console.warn('[Firestore] addDoc silent:', e.message));
    } catch (e) {
      console.warn('[Firestore] addAnswer silent:', e.message);
    }
  }, []);

  return { scores, addAnswer };
}
