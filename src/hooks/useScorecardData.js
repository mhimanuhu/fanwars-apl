import { useState, useEffect } from 'react';

const CRIC_KEY = import.meta.env.VITE_CRIC_KEY || '9b800fc6-0c7b-470e-8af3-a7e0e749a097';

// Dummy scorecard used when API unavailable
const DUMMY_SCORECARD = {
  innings: [
    {
      inning: 'CSK Inning 1',
      total: '183/5',
      overs: '20.0',
      batting: [
        { name: 'Ruturaj Gaikwad', r: 72, b: 48, fours: 6, sixes: 3, sr: '150.0', status: 'c Kohli b Siraj' },
        { name: 'Devon Conway',    r: 38, b: 31, fours: 4, sixes: 1, sr: '122.6', status: 'lbw b Hazlewood' },
        { name: 'Ajinkya Rahane',  r: 24, b: 18, fours: 2, sixes: 1, sr: '133.3', status: 'not out' },
        { name: 'MS Dhoni',        r: 28, b: 12, fours: 1, sixes: 3, sr: '233.3', status: 'not out' },
        { name: 'Shivam Dube',     r: 14, b: 11, fours: 1, sixes: 1, sr: '127.3', status: 'c Maxwell b Siraj' },
      ],
      bowling: [
        { name: 'M Siraj',      o: '4', m: 0, r: 36, w: 2, eco: '9.00' },
        { name: 'Josh Hazlewood',o:'4', m: 0, r: 28, w: 1, eco: '7.00' },
        { name: 'Yuzv Chahal',  o: '4', m: 0, r: 42, w: 1, eco: '10.50' },
        { name: 'G Maxwell',    o: '4', m: 0, r: 38, w: 0, eco: '9.50' },
        { name: 'Karn Sharma',  o: '4', m: 0, r: 39, w: 1, eco: '9.75' },
      ],
    },
    {
      inning: 'RCB Inning 1',
      total: '156/8',
      overs: '18.3',
      batting: [
        { name: 'Virat Kohli',    r: 68, b: 51, fours: 5, sixes: 3, sr: '133.3', status: 'c Conway b Jadeja' },
        { name: 'Faf du Plessis', r: 18, b: 15, fours: 2, sixes: 0, sr: '120.0', status: 'b Matheesha' },
        { name: 'Glenn Maxwell',  r: 22, b: 14, fours: 2, sixes: 1, sr: '157.1', status: 'run out' },
        { name: 'Cameron Green',  r: 15, b: 12, fours: 1, sixes: 1, sr: '125.0', status: 'c Dhoni b Jadeja' },
        { name: 'Dinesh Karthik', r: 20, b: 10, fours: 0, sixes: 2, sr: '200.0', status: 'not out' },
      ],
      bowling: [
        { name: 'Matheesha Pathirana', o: '4',  m: 0, r: 22, w: 2, eco: '5.50' },
        { name: 'Ravindra Jadeja',     o: '4',  m: 0, r: 28, w: 2, eco: '7.00' },
        { name: 'Deepak Chahar',       o: '3.3',m: 0, r: 34, w: 2, eco: '9.71' },
        { name: 'Shardul Thakur',      o: '4',  m: 0, r: 38, w: 1, eco: '9.50' },
        { name: 'Shivam Dube',         o: '3',  m: 0, r: 34, w: 1, eco: '11.33' },
      ],
    },
  ],
};

export function useScorecardData(matchId) {
  const [scorecard, setScorecard] = useState(DUMMY_SCORECARD);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!matchId) return;
    let cancelled = false;
    setLoading(true);
    fetch(`https://api.cricapi.com/v1/match_scorecard?apikey=${CRIC_KEY}&id=${matchId}`)
      .then(r => r.json())
      .then(json => {
        if (cancelled) return;
        const d = json?.data;
        if (!d?.scorecard?.length) throw new Error('No scorecard data');
        const innings = d.scorecard.map(inn => ({
          inning: inn.inning,
          total: '—',
          overs: '—',
          batting: (inn.batting || []).map(b => ({
            name: b.batsman?.name || '—',
            r: b.r ?? 0, b: b.b ?? 0,
            fours: b['4s'] ?? 0, sixes: b['6s'] ?? 0,
            sr: b.sr ?? '0.0',
            status: b['dismissal-text'] || 'not out',
          })),
          bowling: (inn.bowling || []).map(b => ({
            name: b.bowler?.name || '—',
            o: b.o ?? '0', m: b.m ?? 0,
            r: b.r ?? 0, w: b.w ?? 0,
            eco: b.eco ?? '0.00',
          })),
        }));
        setScorecard({ innings });
      })
      .catch(e => {
        if (!cancelled) console.warn('[Scorecard] silent fallback:', e.message);
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [matchId]);

  return { scorecard, loading };
}
