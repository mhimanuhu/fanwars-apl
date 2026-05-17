import { useState, useEffect, useCallback, useRef } from 'react';
import { db } from '../firebase.js';
import { doc, onSnapshot, setDoc, increment } from 'firebase/firestore';

const MATCH_ID = 'csk-rcb-ipl2025';

export const REACTIONS = [
  { key: 'fire',   emoji: '🔥', label: 'Hype'   },
  { key: 'strong', emoji: '💪', label: 'Solid'  },
  { key: 'angry',  emoji: '😤', label: 'Fired'  },
  { key: 'cheer',  emoji: '🎉', label: 'Yes!'   },
  { key: 'sad',    emoji: '😭', label: 'Noo!'   },
];

// Seed realistic-looking starting counts
function seedCounts() {
  const c = {};
  for (const team of ['csk', 'rcb']) {
    for (const r of REACTIONS) {
      c[`${team}_${r.key}`] = 200 + Math.floor(Math.random() * 800);
    }
  }
  return c;
}

export function useReactions({ userTeam }) {
  const [counts, setCounts] = useState(seedCounts);
  const lastTapRef = useRef({});

  // Real-time Firestore listener
  useEffect(() => {
    let unsub;
    try {
      const ref = doc(db, 'fanwar', MATCH_ID);
      unsub = onSnapshot(ref, snap => {
        if (!snap.exists()) return;
        const data = snap.data();
        const updated = {};
        for (const team of ['csk', 'rcb']) {
          for (const r of REACTIONS) {
            const f = `${team}_${r.key}`;
            if (data[f] !== undefined) updated[f] = data[f];
          }
        }
        if (Object.keys(updated).length) setCounts(c => ({ ...c, ...updated }));
      }, e => console.warn('[Reactions] silent:', e.message));
    } catch (e) { console.warn('[Reactions] setup silent:', e.message); }
    return () => { try { unsub?.(); } catch (_) {} };
  }, []);

  // React — returns true if allowed (not rate-limited)
  const react = useCallback(async (reactionKey) => {
    const now = Date.now();
    if (now - (lastTapRef.current[reactionKey] || 0) < 1000) return false;
    lastTapRef.current[reactionKey] = now;

    const team = userTeam.toLowerCase();
    const field = `${team}_${reactionKey}`;

    // Optimistic local update
    setCounts(c => ({ ...c, [field]: (c[field] || 0) + 1 }));

    // Firestore increment (fire-and-forget)
    try {
      setDoc(doc(db, 'fanwar', MATCH_ID), { [field]: increment(1) }, { merge: true })
        .catch(e => console.warn('[Reactions] write silent:', e.message));
    } catch (e) {}

    return true;
  }, [userTeam]);

  return { counts, react };
}
