import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Joyride, STATUS } from 'react-joyride';
import { Zap, Brain, Target, Camera, Mic, ClipboardList, Swords, Shield, Flame, Activity, Check, Sparkles, FastForward, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import { TEAMS } from '../data.js';
import { clickSound, tickSound, crowdRoar, sadTrombone, vibrate, reactionSound, getReadyBeep, questionAlertSound } from '../sounds.js';
import { useCricketData } from '../hooks/useCricketData.js';
import { useScorecardData } from '../hooks/useScorecardData.js';
import { useGeminiQuestions } from '../hooks/useGeminiQuestions.js';
import { useGeminiCommentary } from '../hooks/useGeminiCommentary.js';
import { useImagenGeneration } from '../hooks/useImagenGeneration.js';
import { useMatchFlow, PHASE } from '../hooks/useMatchFlow.js';
import { useReactions, REACTIONS } from '../hooks/useReactions.js';
import { useQuestionResults, computeAccuracy } from '../hooks/useQuestionResults.js';


// Score bar color configuration
const BALL_COLOR = { '4': '#8ab4f8', '6': '#81c995', 'W': '#f28b82', '0': '#9aa0a6', '1': '#e8eaed', '2': '#e8eaed', '3': '#e8eaed' };

function ScoreBar({ match }) {
  return (
    <div style={{
      background: 'rgba(30, 30, 30, 0.65)', backdropFilter: 'blur(8px)',
      borderRadius: 12, padding: '8px 12px', marginBottom: 8,
      border: '1px solid rgba(255, 255, 255, 0.08)',
      display: 'flex', flexDirection: 'column', gap: 6,
      boxShadow: '0 4px 30px rgba(0, 0, 0, 0.2)',
    }}>
      {/* Sleek horizontal grid */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        {/* CSK side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 13, color: '#fdd663', fontWeight: 800 }}>CSK</span>
          <span style={{ fontSize: 15, fontWeight: 900, color: '#e8eaed', letterSpacing: '-0.2px' }}>{match.score1}</span>
        </div>

        {/* Overs / CRR strip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, color: '#9aa0a6', background: 'rgba(255,255,255,0.05)', padding: '3px 8px', borderRadius: 12 }}>
          <span style={{ fontWeight: 700, color: '#8ab4f8' }}>Ovs {match.overs}</span>
          <span style={{ opacity: 0.3 }}>|</span>
          <span>CRR {match.crr}</span>
          {match.rrr && match.rrr !== '—' && (
            <>
              <span style={{ opacity: 0.3 }}>|</span>
              <span>RRR {match.rrr}</span>
            </>
          )}
        </div>

        {/* RCB side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 15, fontWeight: 900, color: '#e8eaed', letterSpacing: '-0.2px' }}>{match.score2}</span>
          <span style={{ fontSize: 13, color: '#f28b82', fontWeight: 800 }}>RCB</span>
        </div>
      </div>

      {/* Tiny ball progress dots */}
      <div style={{ display: 'flex', gap: 4, alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: 8, color: '#9aa0a6', fontWeight: 600, marginRight: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>This Over:</span>
        {(match.balls || []).slice(-6).map((b, i) => (
          <div key={i} style={{
            minWidth: 18, height: 18, borderRadius: '50%', background: '#1c1c1e',
            border: `1px solid ${BALL_COLOR[b] || '#6b7280'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 9, fontWeight: 800, color: BALL_COLOR[b] || '#6b7280',
            boxShadow: (b === '6' || b === '4') ? `0 0 6px ${BALL_COLOR[b]}40` : 'none',
          }}>{b}</div>
        ))}
      </div>
    </div>
  );
}

// Dynamic commentary line
function CommentaryLine({ text }) {
  const [key, setKey] = useState(0);
  const prev = useRef(text);
  useEffect(() => { if (text !== prev.current) { prev.current = text; setKey(k => k + 1); } }, [text]);
  return (
    <div key={key} style={{
      padding: '10px 14px', marginBottom: 12, background: '#1e1e1e',
      borderRadius: 10, borderLeft: '3px solid #8ab4f840',
      animation: 'fadeIn 0.3s ease both',
    }}>
      <span style={{ fontSize: 13, color: '#9aa0a6', fontStyle: 'italic', lineHeight: 1.5 }}>
        🎙️ {text}
      </span>
    </div>
  );
}

// Live fan attendance status bar
function LiveAttendanceBar({ scores }) {
  const total = (scores.cskCount || 12403) + (scores.rcbCount || 9821);
  const cskPct = scores.cskPct || 62;
  const rcbPct = scores.rcbPct || 38;
  const [pulse, setPulse] = React.useState(false);

  // Flash the bar every time scores update
  React.useEffect(() => {
    setPulse(true);
    const t = setTimeout(() => setPulse(false), 600);
    return () => clearTimeout(t);
  }, [scores.cskCount, scores.rcbCount]);

  return (
    <div style={{
      background: '#1e1e1e', borderRadius: 16, padding: '14px 16px',
      marginBottom: 12, border: '1px solid #2a2a2a',
      boxShadow: pulse ? '0 0 16px rgba(138,180,248,0.15)' : 'none',
      transition: 'box-shadow 0.4s ease',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#f28b82', animation: 'pulse 1.2s ease-in-out infinite' }} />
          <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '1.5px', color: '#8ab4f8', textTransform: 'uppercase' }}>
            Live Fan Attendance
          </span>
        </div>
        <span style={{ fontSize: 11, color: '#9aa0a6', fontWeight: 500 }}>
          {total.toLocaleString()} fans in this war
        </span>
      </div>

      {/* Split bar */}
      <div style={{ height: 20, borderRadius: 10, overflow: 'hidden', display: 'flex', marginBottom: 10, position: 'relative' }}>
        {/* CSK side */}
        <div style={{
          width: `${cskPct}%`,
          background: 'linear-gradient(90deg, #ffb300, #fdd663)',
          display: 'flex', alignItems: 'center', paddingLeft: 10,
          transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)',
          position: 'relative',
        }}>
          <span style={{ fontSize: 10, fontWeight: 800, color: '#0f0f0f', whiteSpace: 'nowrap' }}>
            {cskPct > 15 ? <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><img src={TEAMS.CSK.logoUrl} style={{ width: 12, height: 12, objectFit: 'contain' }} alt='CSK' /> CSK {cskPct}%</span> : null}
          </span>
        </div>
        {/* Center divider */}
        <div style={{ width: 2, background: '#0f0f0f', flexShrink: 0, zIndex: 1 }} />
        {/* RCB side */}
        <div style={{
          flex: 1,
          background: 'linear-gradient(90deg, #f28b82, #e53935)',
          display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 10,
          transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)',
        }}>
          <span style={{ fontSize: 10, fontWeight: 800, color: '#fff', whiteSpace: 'nowrap' }}>
            {rcbPct > 15 ? <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{rcbPct}% RCB <img src={TEAMS.RCB.logoUrl} style={{ width: 12, height: 12, objectFit: 'contain' }} alt='RCB' /></span> : null}
          </span>
        </div>
      </div>

      {/* Fan counts */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: '#fdd663' }} />
          <span style={{ fontSize: 12, color: '#fdd663', fontWeight: 700 }}>
            {(scores.cskCount || 12403).toLocaleString()}
          </span>
          <span style={{ fontSize: 11, color: '#9aa0a6' }}>CSK fans</span>
        </div>
        <span style={{ fontSize: 11, color: '#3c4043' }}>|</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 11, color: '#9aa0a6' }}>RCB fans</span>
          <span style={{ fontSize: 12, color: '#f28b82', fontWeight: 700 }}>
            {(scores.rcbCount || 9821).toLocaleString()}
          </span>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: '#f28b82' }} />
        </div>
      </div>
    </div>
  );
}

// Fan war team split progress bar
function FanWarBar({ scores, userTeam }) {
  // Animate fan counts slightly to feel alive (slow — 10s)
  const [jitter, setJitter] = useState({ csk: 0, rcb: 0 });
  const leadingTeam = scores.cskPct >= 50 ? 'CSK' : 'RCB';
  useEffect(() => {
    const id = setInterval(() => {
      setJitter(j => ({
        csk: j.csk + (leadingTeam === 'CSK' ? Math.floor(Math.random() * 3) + 1 : Math.floor(Math.random() * 2)),
        rcb: j.rcb + (leadingTeam === 'RCB' ? Math.floor(Math.random() * 3) + 1 : Math.floor(Math.random() * 2)),
      }));
    }, 10000); // slow — 10s between increments
    return () => clearInterval(id);
  }, [leadingTeam]);

  return (
    <div className="tour-fan-war-bar" style={{ background: '#1e1e1e', borderRadius: 16, padding: 16, marginBottom: 12, border: '1px solid #2a2a2a' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '1.2px', color: '#8ab4f8', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 6 }}><Swords size={12} /> Fan War</span>
        {userTeam && <span style={{ fontSize: 11, color: '#9aa0a6' }}>You: <span style={{ color: TEAMS[userTeam].color, fontWeight: 700 }}>{userTeam}</span></span>}
      </div>

      {[['CSK', '#fdd663', 'linear-gradient(90deg,#fdd663,#ffb300)'], ['RCB', '#f28b82', 'linear-gradient(90deg,#f28b82,#e53935)']].map(([team, color, grad]) => (
        <div key={team} style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color }}>{team}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color }}>{scores[team === 'CSK' ? 'cskPct' : 'rcbPct']}%</span>
          </div>
          <div style={{ height: 8, background: '#2a2a2a', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 4, background: grad,
              width: `${scores[team === 'CSK' ? 'cskPct' : 'rcbPct']}%`,
              transition: 'width 0.8s ease',
              boxShadow: `0 0 10px ${color}50`,
            }} />
          </div>
        </div>
      ))}

      <div style={{ fontSize: 11, color: '#9aa0a6', textAlign: 'center', marginTop: 4 }}>
        {((scores.cskCount || 12403) + jitter.csk).toLocaleString()} CSK fans
        &nbsp;•&nbsp;
        {((scores.rcbCount || 9821) + jitter.rcb).toLocaleString()} RCB fans
      </div>
    </div>
  );
}

// Trivia question cards
function QuestionCard({ question, userTeam, onAnswer, questionIndex, overNum }) {
  if (!question || !question.options) {
    return (
      <div style={{ background: '#1e1e1e', borderRadius: 16, padding: 24, textAlign: 'center', border: '1px solid #2a2a2a' }}>
        <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid #8ab4f860', borderTopColor: '#8ab4f8', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
        <div style={{ fontSize: 13, color: '#9aa0a6' }}><Sparkles size={12} style={{ display: "inline", marginRight: 4 }} /> Loading next prediction...</div>
      </div>
    );
  }

  const [selected, setSelected] = useState(null);
  const [timeLeft, setTimeLeft] = useState(10);
  const [expired, setExpired] = useState(false);
  const timerRef = useRef(null);
  const team = TEAMS[userTeam];

  useEffect(() => {
    setSelected(null); setTimeLeft(10); setExpired(false);
  }, [question.id]);

  useEffect(() => {
    if (selected || expired) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); setExpired(true); onAnswer(null, question.id); return 0; }
        if (t <= 4) tickSound();
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [question.id, selected, expired]); // eslint-disable-line

  const handlePick = optId => {
    if (selected || expired) return;
    clickSound(); vibrate(40);
    clearInterval(timerRef.current);
    setSelected(optId);
    setTimeout(() => onAnswer(optId, question.id), 1100);
  };

  const timerColor = timeLeft <= 3 ? '#f28b82' : '#8ab4f8';

  return (
    <div style={{
      background: '#1e1e1e', borderRadius: 16, overflow: 'hidden', marginBottom: 12,
      border: '1px solid #2a2a2a', animation: 'slideUp 0.4s cubic-bezier(0.34,1.56,0.64,1) both',
      borderTop: `3px solid ${team.color}`,
    }}>
      <div style={{ padding: '12px 16px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '1.5px', color: '#9aa0a6', textTransform: 'uppercase' }}>
            OVER {overNum} — Q{questionIndex + 1}
          </span>
          {question.isAI && (
            <span style={{
              fontSize: 10, fontWeight: 700, color: '#8ab4f8',
              background: '#8ab4f820', border: '1px solid #8ab4f840',
              borderRadius: 20, padding: '2px 7px', letterSpacing: '0.5px',
              display: 'flex', alignItems: 'center', gap: 4,
            }}><Sparkles size={10} /> AI</span>
          )}
        </div>
        <span style={{ fontSize: 13, fontWeight: 700, color: timerColor, animation: timeLeft <= 3 ? 'pulse 0.5s ease infinite' : 'none' }}>
          {timeLeft}s
        </span>
      </div>

      <div style={{ height: 3, background: '#2a2a2a', marginBottom: 12 }}>
        <div style={{ height: '100%', background: timerColor, width: `${(timeLeft / 10) * 100}%`, transition: 'width 1s linear, background 0.3s', boxShadow: `0 0 6px ${timerColor}80` }} />
      </div>

      <div style={{ padding: '0 16px 16px' }}>
        <p style={{ fontSize: 17, fontWeight: 700, color: '#e8eaed', lineHeight: 1.4, marginBottom: 14 }}>
          {question.text}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {question.options.map(opt => {
            const isSelected = selected === opt.id;
            const isCorrect = opt.id === question.correctAnswer;
            const showResult = selected !== null || expired;
            const pct = question.results[opt.id] || 0;

            let btnBg = '#2a2a2a';
            let btnBorderColor = '#3c4043';
            let pctColor = '#9aa0a6';
            let labelText = opt.text;

            if (showResult) {
              if (isCorrect) {
                btnBg = 'rgba(129, 201, 149, 0.12)';
                btnBorderColor = '#81c995';
                pctColor = '#81c995';
                labelText = `✔ ${opt.text}`;
              } else if (isSelected) {
                btnBg = 'rgba(242, 139, 130, 0.12)';
                btnBorderColor = '#f28b82';
                pctColor = '#f28b82';
                labelText = `✗ ${opt.text}`;
              }
            } else if (isSelected) {
              btnBg = `${team.color}25`;
              btnBorderColor = team.color;
            }

            return (
              <button key={opt.id} id={`answer-${opt.id}`} onClick={() => handlePick(opt.id)}
                disabled={!!selected || expired}
                style={{
                  width: '100%', padding: '11px 12px', borderRadius: 10, border: 'none',
                  background: btnBg,
                  color: '#e8eaed', fontSize: 13.5, fontWeight: 600, textAlign: 'left',
                  cursor: selected || expired ? 'default' : 'pointer', fontFamily: 'inherit',
                  position: 'relative', overflow: 'hidden',
                  borderLeft: `3px solid ${btnBorderColor}`,
                  transition: 'all 0.2s ease',
                  boxShadow: (isSelected && !showResult) ? `0 0 12px ${team.color}30` : 'none',
                }}>
                {showResult && (
                  <div style={{
                    position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct}%`,
                    background: isCorrect ? 'rgba(129, 201, 149, 0.08)' : isSelected ? 'rgba(242, 139, 130, 0.08)' : 'rgba(255,255,255,0.02)',
                    transition: 'width 0.6s ease', borderRadius: 10,
                  }} />
                )}
                <span style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {labelText}
                </span>
                {showResult && (
                  <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 11.5, color: pctColor, fontWeight: 800 }}>
                    {pct}%
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {(selected || expired) && (
          <p style={{ fontSize: 11.5, color: '#9aa0a6', marginTop: 8, textAlign: 'center', animation: 'fadeIn 0.3s ease' }}>
            {expired ? '⏰ Time up! Moving on...' : selected === question.correctAnswer ? '🎉 Brilliant! You got the stat right!' : '⚡ Wrong call! Check out the real stat.'}
          </p>
        )}
      </div>
    </div>
  );
}

// Correct stats trivia result popup
function QuestionResultCard({ question, userAnswer, rawResults, userTeam, onDone }) {
  const team = TEAMS[userTeam];

  // Stats trivia: Use question.correctAnswer
  const correctOpt = question?.correctAnswer || 'a';
  const correctText = question?.options?.find(o => o.id === correctOpt)?.text || '—';

  const acc = computeAccuracy(rawResults, correctOpt);
  const userCorrect = userAnswer === correctOpt;
  const cskWinsRound = acc.cskRightPct >= acc.rcbRightPct;
  const roundWinner = cskWinsRound ? 'CSK' : 'RCB';
  const roundWinnerColor = cskWinsRound ? '#fdd663' : '#f28b82';

  useEffect(() => {
    const t = setTimeout(onDone, 3800);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line

  const ResultBar = ({ pct, label, color }) => (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 12, color, fontWeight: 700 }}>{label}</span>
        <div style={{ display: 'flex', gap: 12 }}>
          <span style={{ fontSize: 11, color: '#81c995', fontWeight: 700 }}>{pct}% <Check size={12} style={{ display: "inline", verticalAlign: "middle", margin: "0 2px" }} /> right</span>
          <span style={{ fontSize: 11, color: '#9aa0a6' }}>{100 - pct}% ✗ wrong</span>
        </div>
      </div>
      <div style={{ height: 10, background: '#2a2a2a', borderRadius: 5, overflow: 'hidden', display: 'flex' }}>
        <div style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#81c995,#4caf50)', transition: 'width 0.9s ease', borderRadius: '5px 0 0 5px' }} />
        <div style={{ flex: 1, background: '#3c1515', borderRadius: '0 5px 5px 0' }} />
      </div>
    </div>
  );

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 150, background: 'rgba(0,0,0,0.88)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: 20, overflowY: 'auto',
      animation: 'fadeIn 0.25s ease both',
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{
          background: '#1e1e1e', borderRadius: 16, overflow: 'hidden',
          border: `1px solid ${userCorrect ? '#81c995' : '#f28b82'}40`,
          borderTop: `3px solid ${userCorrect ? '#81c995' : '#f28b82'}`,
        }}>
          <div style={{ padding: '12px 16px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '1.5px', color: '#8ab4f8', textTransform: 'uppercase' }}><Zap size={12} style={{ display: "inline", marginRight: 4 }} /> Round Result</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: userCorrect ? '#81c995' : '#f28b82' }}>
              {userAnswer === null ? '⏰ Time up!' : userCorrect ? <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Check size={14} /> You nailed it!</span> : '✗ Wrong call'}
            </span>
          </div>

          <div style={{ padding: '10px 16px 16px' }}>
            <p style={{ fontSize: 12, color: '#9aa0a6', marginBottom: 10, fontStyle: 'italic', lineHeight: 1.4 }}>{question?.text}</p>

            <div style={{ background: '#81c99520', border: '1px solid #81c99550', borderRadius: 10, padding: '7px 12px', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: '#81c995', fontWeight: 800, fontSize: 13 }}>✔ Correct Stat:</span>
              <span style={{ color: '#e8eaed', fontSize: 13, fontWeight: 600 }}>{correctText}</span>
            </div>

            <ResultBar pct={acc.cskRightPct} label={<span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><img src={TEAMS.CSK.logoUrl} style={{ width: 12, height: 12, objectFit: 'contain' }} alt='CSK' /> CSK Fans</span>} color='#fdd663' />
            <ResultBar pct={acc.rcbRightPct} label={<span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><img src={TEAMS.RCB.logoUrl} style={{ width: 12, height: 12, objectFit: 'contain' }} alt='RCB' /> RCB Fans</span>} color='#f28b82' />

            <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginBottom: 12, fontSize: 11, color: '#9aa0a6' }}>
              <span><img src={TEAMS.CSK.logoUrl} style={{ width: 12, height: 12, objectFit: "contain", marginRight: 4 }} alt="CSK" /> {acc.cskTotal.toLocaleString()} answers</span>
              <span><img src={TEAMS.RCB.logoUrl} style={{ width: 12, height: 12, objectFit: "contain", marginRight: 4 }} alt="RCB" /> {acc.rcbTotal.toLocaleString()} answers</span>
            </div>

            <div style={{ background: `${roundWinnerColor}18`, border: `1px solid ${roundWinnerColor}40`, borderRadius: 10, padding: '9px 12px', textAlign: 'center', marginBottom: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: roundWinnerColor }}>
                🏆 {roundWinner} fans were sharper this round!
              </div>
              <div style={{ fontSize: 11, color: '#9aa0a6', marginTop: 3 }}>War bar updated ↑</div>
            </div>

            <button onClick={onDone}
              style={{ width: '100%', padding: 12, borderRadius: 10, border: 'none', background: '#2a2a2a', color: '#e8eaed', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
              Continue →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Emoji reaction spam bar
function ReactionBar({ counts, userTeam, onReact }) {
  const team = TEAMS[userTeam];
  const oppTeam = userTeam === 'CSK' ? 'rcb' : 'csk';
  const myKey = userTeam.toLowerCase();

  const handleTap = useCallback(async (r) => {
    reactionSound(r.key);
    vibrate(30);
    onReact(r.key); // Handled globally now
  }, [onReact]);

  return (
    <div style={{ position: 'relative', marginBottom: 12 }}>

      <div style={{ background: '#1e1e1e', borderRadius: 16, padding: '12px 14px', border: '1px solid #2a2a2a' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '1.5px', color: '#8ab4f8', textTransform: 'uppercase' }}><Activity size={12} style={{ display: "inline", marginRight: 4 }} /> Reaction War</span>
          <span style={{ fontSize: 10, color: '#9aa0a6' }}>Tap to react • Live counts</span>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          {REACTIONS.map(r => {
            const mine = counts[`${myKey}_${r.key}`] || 0;
            const opp = counts[`${oppTeam}_${r.key}`] || 0;
            const total = mine + opp || 1;
            const myPct = Math.round(mine / total * 100);
            return (
              <button key={r.key} onClick={() => handleTap(r)}
                style={{
                  flex: 1, padding: '10px 4px', borderRadius: 12,
                  border: `1.5px solid ${team.color}30`,
                  background: '#2a2a2a', cursor: 'pointer', fontFamily: 'inherit',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                  WebkitTapHighlightColor: 'transparent',
                  transition: 'transform 0.1s, background 0.15s',
                  position: 'relative', overflow: 'hidden',
                }}>
                {/* Team share bar at bottom */}
                <div style={{
                  position: 'absolute', bottom: 0, left: 0, height: 3,
                  width: `${myPct}%`, background: team.color,
                  transition: 'width 0.6s ease', borderRadius: '0 0 0 12px',
                }} />
                <span style={{ fontSize: 22 }}>{r.emoji}</span>
                <span style={{ fontSize: 11, color: team.color, fontWeight: 800 }}>
                  {mine >= 1000 ? `${(mine / 1000).toFixed(1)}k` : mine}
                </span>
                <span style={{ fontSize: 9, color: '#9aa0a6', fontWeight: 500 }}>{r.label}</span>
              </button>
            );
          })}
        </div>

        {/* Opponent reaction summary */}
        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 10, color: '#9aa0a6' }}>{userTeam === 'CSK' ? 'RCB' : 'CSK'} fans:</span>
          {REACTIONS.map(r => (
            <span key={r.key} style={{ fontSize: 10, color: '#9aa0a6' }}>
              {r.emoji} {((counts[`${oppTeam}_${r.key}`] || 0) >= 1000
                ? `${((counts[`${oppTeam}_${r.key}`] || 0) / 1000).toFixed(1)}k`
                : counts[`${oppTeam}_${r.key}`] || 0)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// Get ready question countdown banner
function GetReadyBanner({ count, userTeam, over, qIdx }) {
  const team = TEAMS[userTeam];
  const urgent = count <= 2;

  useEffect(() => { getReadyBeep(count); }, [count]);
  useEffect(() => { if (count === 0) questionAlertSound(); }, [count]);

  return (
    <div style={{
      background: '#1e1e1e', borderRadius: 16, padding: '22px 16px',
      marginBottom: 12, border: `2px solid ${urgent ? '#f28b82' : team.color}80`,
      boxShadow: `0 0 24px ${urgent ? '#f28b82' : team.color}30`,
      textAlign: 'center', animation: 'slideUp 0.4s ease both',
      transition: 'border-color 0.3s, box-shadow 0.3s',
    }}>
      <div style={{ fontSize: 10, color: '#9aa0a6', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 10 }}>
        Q{qIdx + 1} of Over {over} — Get Ready!
      </div>
      <div style={{
        fontSize: 72, fontWeight: 900, lineHeight: 1, marginBottom: 10,
        color: urgent ? '#f28b82' : team.color,
        textShadow: `0 0 40px ${urgent ? '#f28b82' : team.color}80`,
        animation: urgent ? 'pulse 0.5s ease-in-out infinite' : 'scaleIn 0.3s ease',
      }}>
        {count}
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color: '#e8eaed', marginBottom: 5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        {count <= 2 ? <><Flame size={16} /> Question is HERE!</> : <><Zap size={16} /> Brace yourselves fans...</>}
      </div>
      <div style={{ fontSize: 12, color: '#9aa0a6', marginBottom: 14 }}>
        Over {over} • Q{qIdx + 1} of 2
      </div>
      <div style={{ height: 4, background: '#2a2a2a', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          height: '100%', borderRadius: 2,
          background: urgent ? '#f28b82' : team.color,
          width: `${(count / 5) * 100}%`,
          transition: 'width 1s linear, background 0.3s',
          boxShadow: `0 0 8px ${urgent ? '#f28b82' : team.color}80`,
        }} />
      </div>
    </div>
  );
}

// Fallback card when art is generating
const PARTICLES = Array.from({ length: 8 }, (_, i) => ({
  id: i,
  x: 10 + Math.random() * 80,
  y: 10 + Math.random() * 80,
  size: 4 + Math.random() * 6,
  delay: Math.random() * 2,
  dur: 2 + Math.random() * 2,
}));

function FallbackBattleCard({ winningTeam, team }) {
  const winner = winningTeam === 'CSK' || winningTeam === 'RCB' ? winningTeam : 'CSK';
  const displayTeam = team || TEAMS[winner] || TEAMS.CSK;
  return (
    <div style={{
      width: '100%', maxWidth: 340, height: 380, borderRadius: 20,
      background: `linear-gradient(160deg, #1c1c1e 0%, #0f0f0f 100%)`,
      border: `2px solid ${displayTeam.color}60`,
      boxShadow: `0 0 40px ${displayTeam.color}40`,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      gap: 16, position: 'relative', overflow: 'hidden',
      animation: 'scaleIn 0.5s cubic-bezier(0.34,1.56,0.64,1) 0.2s both',
    }}>
      {/* Animated particles */}
      {PARTICLES.map(p => (
        <div key={p.id} style={{
          position: 'absolute', left: `${p.x}%`, top: `${p.y}%`,
          width: p.size, height: p.size, borderRadius: '50%',
          background: p.id % 2 === 0 ? '#fdd663' : '#f28b82',
          animation: `confetti ${p.dur}s ${p.delay}s ease-in-out infinite alternate`,
          opacity: 0.6,
        }} />
      ))}
      {/* Gradient divider line */}
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: 2, background: `linear-gradient(to bottom, transparent, ${displayTeam.color}60, transparent)` }} />
      <div style={{ fontSize: 16, color: '#9aa0a6', letterSpacing: 2, textTransform: 'uppercase', fontWeight: 600 }}>Fan Battle</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, animation: 'float 2s ease-in-out infinite' }}>
        <img src={TEAMS.CSK.logoUrl} style={{ width: 64, height: 64, objectFit: "contain" }} alt="CSK" />
        <span style={{ fontSize: 24, color: '#9aa0a6', fontWeight: 900 }}>VS</span>
        <img src={TEAMS.RCB.logoUrl} style={{ width: 64, height: 64, objectFit: "contain" }} alt="RCB" />
      </div>
      <div style={{ fontSize: 20, fontWeight: 900, color: displayTeam.color, textAlign: 'center', padding: '0 24px', textShadow: `0 0 20px ${displayTeam.color}80` }}>
        {winner} ARMY WINS
      </div>
      <div style={{ fontSize: 11, color: '#9aa0a6', opacity: 0.6, marginTop: 4 }}>Epic battle decided</div>
    </div>
  );
}

// Over conclusion visual report
function OverResult({ winningTeam, userTeam, overNum, scores, onDismiss, lastQuestion }) {
  const winner = winningTeam === 'CSK' || winningTeam === 'RCB' ? winningTeam : 'CSK';
  const isWinning = winner === userTeam;
  const team = TEAMS[winner] || TEAMS.CSK;
  const [visible, setVisible] = useState(false);
  const [tauntVisible, setTauntVisible] = useState(false);
  const overlayRef = useRef(null);

  const TAUNTS = {
    CSK: ['THALA FOR A REASON 🦁', 'Whistle Podu! 🟡', 'Yellow Army Marches On 🏆'],
    RCB: ['EE SALA CUP NAMDE 🔴', 'Kohli Reigns Supreme! ⚡', 'Red Army Takes Over 🔥'],
  };
  const [taunt] = useState(() => {
    const list = TAUNTS[winner] || TAUNTS.CSK;
    return list[Math.floor(Math.random() * list.length)];
  });

  const { imageData, loading: imgLoading, failed: imgFailed, generate } = useImagenGeneration();

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    isWinning ? crowdRoar() : sadTrombone();
    vibrate([200, 100, 200, 100, 400]);
    // Kick off image generation immediately
    generate({ cskPct: scores?.cskPct ?? 62, rcbPct: scores?.rcbPct ?? 38, questionText: lastQuestion?.text || lastQuestion?.question || '' });
    // Show taunt text after a beat
    const tT = setTimeout(() => setTauntVisible(true), 600);
    const dismiss = setTimeout(onDismiss, 4500);
    return () => {
      clearTimeout(t);
      clearTimeout(tT);
      clearTimeout(dismiss);
    };
  }, []); // eslint-disable-line

  const handleShare = async () => {
    clickSound(); vibrate(40);
    try {
      if (overlayRef.current) {
        const canvas = await html2canvas(overlayRef.current, { backgroundColor: '#0f0f0f', scale: 2 });
        const link = document.createElement('a');
        link.download = `fanwar-over${overNum}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }
    } catch (e) { console.warn('[html2canvas]', e.message); }
  };

  const handleWhatsApp = () => {
    clickSound(); vibrate(40);
    const leadPct = scores?.cskPct >= 50 ? scores.cskPct : scores?.rcbPct;
    const msg = encodeURIComponent(
      `I'm fighting for ${userTeam} on FanWar! ${winningTeam} leads ${leadPct}%! fanwar.app`
    );
    window.open(`https://wa.me/?text=${msg}`, '_blank');
  };

  return (
    <div ref={overlayRef} style={{
      position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.94)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24,
      transform: visible ? 'translateY(0)' : 'translateY(100%)',
      transition: 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1)',
      overflowY: 'auto',
    }}>
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: `radial-gradient(ellipse at 50% 30%, ${team.color}25 0%, transparent 65%)` }} />

      {/* Image area */}
      <div style={{ position: 'relative', width: '100%', maxWidth: 340, marginBottom: 16 }}>
        {(imgLoading || (!imageData && !imgFailed)) ? (
          // Shimmer while loading
          <div style={{
            width: '100%', height: 380, borderRadius: 20, background: '#2a2a2a',
            border: `2px solid ${team.color}60`, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 16, position: 'relative', overflow: 'hidden',
            animation: 'scaleIn 0.5s cubic-bezier(0.34,1.56,0.64,1) 0.2s both',
          }}>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, #2a2a2a 25%, #333 50%, #2a2a2a 75%)', backgroundSize: '400px 100%', animation: 'shimmer 1.5s linear infinite' }} />
            <div style={{ width: 48, height: 48, borderRadius: '50%', border: `3px solid ${team.color}60`, borderTopColor: team.color, animation: 'spin 1s linear infinite', position: 'relative' }} />
            <div style={{ animation: "float 2s ease-in-out infinite", position: "relative", color: "#8ab4f8" }}><Zap size={28} /></div>
            <div style={{ fontSize: 12, color: '#9aa0a6', fontWeight: 600, position: 'relative' }}><Sparkles size={12} style={{ display: "inline", marginRight: 4 }} /> AI Generating Battle Art...</div>
          </div>
        ) : imageData ? (
          // Real AI image
          <div style={{ position: 'relative' }}>
            <img
              src={imageData.src}
              alt="AI Battle Art"
              style={{
                width: '100%', borderRadius: 20, display: 'block',
                boxShadow: `0 0 40px ${team.color}60, 0 0 80px ${team.color}30`,
                border: `2px solid ${team.color}80`,
                animation: 'scaleIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both',
              }}
            />
            <div style={{
              position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)',
              background: 'rgba(0,0,0,0.75)', borderRadius: 20, padding: '4px 12px',
              fontSize: 10, color: '#8ab4f8', fontWeight: 700, whiteSpace: 'nowrap',
              border: '1px solid #8ab4f840', backdropFilter: 'blur(8px)',
            }}><Sparkles size={10} style={{ display: "inline", marginRight: 4 }} /> AI Generated</div>
          </div>
        ) : (
          // CSS fallback (silent, intentional-looking)
          <FallbackBattleCard winningTeam={winningTeam} team={team} />
        )}
      </div>

      {/* Taunt — slides up */}
      <div style={{
        fontSize: 24, fontWeight: 900, color: team.color, textAlign: 'center',
        marginBottom: 6, lineHeight: 1.2,
        animation: 'warGlow 1.5s ease-in-out infinite',
        textShadow: `0 0 20px ${team.color}80`,
        opacity: tauntVisible ? 1 : 0,
        transform: tauntVisible ? 'translateY(0)' : 'translateY(16px)',
        transition: 'opacity 0.4s ease, transform 0.4s ease',
      }}>
        {taunt}
      </div>
      <div style={{ fontSize: 13, color: '#9aa0a6', textAlign: 'center', marginBottom: 20 }}>
        {winningTeam} leads the FanWar • Over {overNum}
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 340, flexWrap: 'wrap' }}>
        <button id="dismiss-result-btn" onClick={() => { clickSound(); onDismiss(); }}
          style={{ flex: 1, minWidth: 100, padding: '12px 8px', borderRadius: 12, border: 'none', background: '#2a2a2a', color: '#e8eaed', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
          Continue →
        </button>
        <button id="share-result-btn" onClick={handleShare}
          style={{ flex: 1, minWidth: 100, padding: '12px 8px', borderRadius: 12, border: 'none', background: '#3c4043', color: '#e8eaed', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
          <Download size={14} style={{ display: "inline", marginRight: 4 }} /> Save
        </button>
        <button id="wa-share-btn" onClick={handleWhatsApp}
          style={{ flex: 1, minWidth: 100, padding: '12px 8px', borderRadius: 12, border: 'none', background: '#25D366', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
          WhatsApp
        </button>
      </div>
    </div>
  );
}

// Static cricket records database
const TRIVIA_ITEMS = [
  { q: 'How many IPL titles does CSK hold?', a: '5 titles — 2010, 2011, 2018, 2021, 2023', tag: 'CSK', color: '#fdd663' },
  { q: 'What\'s RCB\'s best IPL finish?', a: 'Runners-up 3 times — 2009, 2011, 2016', tag: 'RCB', color: '#f28b82' },
  { q: 'Kohli\'s record season runs?', a: '973 runs in 2016 — IPL all-time record', tag: 'RCB', color: '#f28b82' },
  { q: 'Dhoni\'s CSK debut year?', a: '2008 — the very first IPL season', tag: 'CSK', color: '#fdd663' },
  { q: 'Highest team total in CSK vs RCB?', a: '235/1 by RCB in 2013', tag: 'RCB', color: '#f28b82' },
  { q: 'Which venue hosts most CSK home games?', a: 'MA Chidambaram Stadium, Chennai', tag: 'CSK', color: '#fdd663' },
  { q: 'Head-to-head record (till 2024)?', a: 'CSK leads 17–14 in 31 matches', tag: 'Match', color: '#8ab4f8' },
  { q: 'Youngest player to score 50 in this rivalry?', a: 'Devdutt Padikkal — 19 yrs, 254 days', tag: 'RCB', color: '#f28b82' },
];

function TriviaTab() {
  const [open, setOpen] = useState(null);
  return (
    <div>
      <div style={{ fontSize: 10, color: '#9aa0a6', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}><Brain size={12} /> CSK vs RCB Trivia</div>
      {TRIVIA_ITEMS.map((t, i) => (
        <div key={i} onClick={() => setOpen(open === i ? null : i)}
          style={{ background: '#1e1e1e', borderRadius: 12, padding: '12px 14px', marginBottom: 8, cursor: 'pointer', border: `1px solid ${open === i ? t.color + '60' : '#2a2a2a'}`, transition: 'all 0.2s' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: '#e8eaed', fontWeight: 600, flex: 1, paddingRight: 8 }}>{t.q}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              <span style={{ fontSize: 9, background: `${t.color}20`, color: t.color, borderRadius: 20, padding: '2px 7px', fontWeight: 700 }}>{t.tag}</span>
              <span style={{ color: '#9aa0a6', fontSize: 12 }}>{open === i ? '▲' : '▼'}</span>
            </div>
          </div>
          {open === i && <div style={{ marginTop: 10, fontSize: 13, color: '#81c995', fontWeight: 600, borderTop: '1px solid #2a2a2a', paddingTop: 10 }}><Check size={12} style={{ display: "inline", marginRight: 4 }} /> {t.a}</div>}
        </div>
      ))}
    </div>
  );
}

function OversSummaryTab({ overHistory }) {
  if (!overHistory.length) return (
    <div style={{ textAlign: 'center', padding: '20px 20px', color: '#9aa0a6' }}>
      <img src="/assets/faceoff.png" alt="Faceoff" style={{ width: '100%', borderRadius: 16, marginBottom: 16, border: '1px solid #1f1f1f', objectFit: 'cover' }} />
      <div style={{ fontSize: 14, fontWeight: 600 }}>No overs completed yet</div>
      <div style={{ fontSize: 12, marginTop: 6 }}>AI-generated battle art appears here after each over</div>
    </div>
  );
  return (
    <div>
      <div style={{ fontSize: 10, color: '#9aa0a6', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}><Camera size={12} /> Overs Battle Gallery</div>
      {[...overHistory].reverse().map(oh => (
        <div key={oh.over} style={{ background: '#1e1e1e', borderRadius: 16, overflow: 'hidden', marginBottom: 12, border: '1px solid #2a2a2a' }}>
          {oh.imageSrc ? (
            <div style={{ position: 'relative' }}>
              <img src={oh.imageSrc} alt={`Over ${oh.over}`} style={{ width: '100%', display: 'block', borderRadius: '16px 16px 0 0' }} />
              <div style={{ position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.75)', borderRadius: 20, padding: '3px 10px', fontSize: 10, color: '#8ab4f8', fontWeight: 700, whiteSpace: 'nowrap' }}><Sparkles size={10} style={{ display: "inline", marginRight: 4 }} /> AI Generated</div>
            </div>
          ) : (
            <div style={{ height: 160, position: 'relative' }}>
              <img src="/assets/faceoff.png" alt="Default Faceoff" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', borderRadius: '16px 16px 0 0' }} />
            </div>
          )}
          <div style={{ padding: '12px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 800, color: '#e8eaed' }}>Over {oh.over}</span>
              <span style={{ fontSize: 11, color: oh.winningTeam === 'CSK' ? '#fdd663' : '#f28b82', fontWeight: 700 }}>{oh.winningTeam} leading</span>
            </div>
            <div style={{ fontSize: 13, color: oh.winningTeam === 'CSK' ? '#fdd663' : '#f28b82', fontWeight: 700, marginBottom: 4 }}>{oh.taunt}</div>
            <div style={{ fontSize: 11, color: '#9aa0a6' }}>CSK {oh.cskPct}% · RCB {oh.rcbPct}%</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function CommentaryTab({ history }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: '#9aa0a6', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 12 }}>🎙️ Live Commentary</div>
      {history.length === 0 && <div style={{ color: '#9aa0a6', fontSize: 13, textAlign: 'center', padding: 24 }}>Commentary will appear as the match progresses...</div>}
      {history.map((c, i) => (
        <div key={i} style={{ padding: '10px 14px', marginBottom: 8, background: '#1e1e1e', borderRadius: 10, borderLeft: '3px solid #8ab4f840', animation: i === 0 ? 'slideUp 0.3s ease both' : 'none' }}>
          <span style={{ fontSize: 13, color: '#9aa0a6', fontStyle: 'italic', lineHeight: 1.5 }}>🎙️ {c}</span>
        </div>
      ))}
    </div>
  );
}

// Full innings scorecard layout
function ScorecardTab({ scorecard, loading }) {
  const [activeInn, setActiveInn] = useState(0);
  if (loading) return (
    <div style={{ padding: 32, textAlign: 'center' }}>
      <div style={{ width: 28, height: 28, borderRadius: '50%', border: '3px solid #8ab4f830', borderTopColor: '#8ab4f8', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
      <div style={{ fontSize: 12, color: '#6b7280' }}>Loading scorecard…</div>
    </div>
  );
  const { innings } = scorecard;
  const inn = innings[activeInn];
  const innColor = activeInn === 0 ? '#fdd663' : '#f28b82';
  return (
    <div>
      <div style={{ fontSize: 10, color: '#6b7280', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}><ClipboardList size={12} /> Match Scorecard</div>
      {/* Inning selector */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
        {innings.map((inn, i) => (
          <button key={i} onClick={() => setActiveInn(i)}
            style={{ flex: 1, padding: '7px 8px', borderRadius: 8, border: `1px solid ${activeInn === i ? (i === 0 ? '#fdd663' : '#f28b82') : '#1f1f1f'}`, background: activeInn === i ? (i === 0 ? '#fdd66318' : '#f28b8218') : '#141414', color: activeInn === i ? (i === 0 ? '#fdd663' : '#f28b82') : '#6b7280', fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' }}>
            {inn.inning.replace(' Inning 1', '').replace(' Inning 2', '')} {inn.total}
          </button>
        ))}
      </div>
      {/* Batting */}
      <div style={{ background: '#141414', borderRadius: 12, overflow: 'hidden', marginBottom: 10, border: '1px solid #1f1f1f' }}>
        <div style={{ padding: '8px 12px', borderBottom: '1px solid #1f1f1f', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: innColor }}>Batting</span>
          <span style={{ fontSize: 10, color: '#6b7280' }}>R  B  4s  6s  SR</span>
        </div>
        {inn.batting.map((b, i) => (
          <div key={i} style={{ padding: '8px 12px', borderBottom: i < inn.batting.length - 1 ? '1px solid #1a1a1a' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ flex: 1, minWidth: 0, marginRight: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#2a2a2a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, flexShrink: 0, fontWeight: 700, color: '#9aa0a6' }}>
                {b.name.charAt(0)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#e8eaed', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.name}</div>
                <div style={{ fontSize: 10, color: '#6b7280', marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.status}</div>
              </div>
            </div>
            <div style={{ fontSize: 12, color: '#e8eaed', fontVariantNumeric: 'tabular-nums', textAlign: 'right', whiteSpace: 'nowrap' }}>
              <span style={{ fontWeight: 700, marginRight: 8 }}>{b.r}</span>
              <span style={{ color: '#6b7280', fontSize: 11 }}>{b.b}  {b.fours}  {b.sixes}  {b.sr}</span>
            </div>
          </div>
        ))}
      </div>
      {/* Bowling */}
      <div style={{ background: '#141414', borderRadius: 12, overflow: 'hidden', border: '1px solid #1f1f1f' }}>
        <div style={{ padding: '8px 12px', borderBottom: '1px solid #1f1f1f', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: innColor }}>Bowling</span>
          <span style={{ fontSize: 10, color: '#6b7280' }}>O  M  R  W  ECO</span>
        </div>
        {inn.bowling.map((b, i) => (
          <div key={i} style={{ padding: '8px 12px', borderBottom: i < inn.bowling.length - 1 ? '1px solid #1a1a1a' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
              <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#2a2a2a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, flexShrink: 0, fontWeight: 700, color: '#9aa0a6' }}>
                {b.name.charAt(0)}
              </div>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#e8eaed', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.name}</span>
            </div>
            <span style={{ fontSize: 12, color: '#e8eaed', fontVariantNumeric: 'tabular-nums' }}>
              <span style={{ fontWeight: 700, color: b.w > 0 ? '#81c995' : '#e8eaed', marginRight: 8 }}>{b.w}W</span>
              <span style={{ color: '#6b7280', fontSize: 11 }}>{b.o}  {b.m}  {b.r}  {b.eco}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const TABS = [
  { id: 'reactions', label: 'War', icon: Zap },
  { id: 'trivia', label: 'Trivia', icon: Brain },
  { id: 'questions', label: 'Predict', icon: Target },
  { id: 'overs', label: 'Overs', icon: Camera },
  { id: 'commentary', label: 'Live', icon: Mic },
  { id: 'scorecard', label: 'Score', icon: ClipboardList },
];

// Main match screen component
export default function BattleScreen({ userTeam, userId, warScores, addAnswer, onEndMatch }) {
  const cricketData = useCricketData();
  const { scorecard, loading: scoreLoading } = useScorecardData(cricketData.matchId);
  const match = useMatchFlow();
  const { counts, react } = useReactions({ userTeam });
  const { submitAnswer, fetchResults } = useQuestionResults();
  const scores = warScores || { cskPct: 62, rcbPct: 38, cskCount: 12403, rcbCount: 9821 };

  const [activeTab, setActiveTab] = useState('reactions');
  const [resultState, setResultState] = useState(null);
  const [overHistory, setOverHistory] = useState([]);
  const [commentaryHistory, setCommentaryHistory] = useState([]);
  const [answeredQuestions, setAnsweredQuestions] = useState({});
  const [globalFloats, setGlobalFloats] = useState([]);

  // Spawn drifting floating emoji streams
  const spawnReaction = useCallback((emoji, side, count = 1) => {
    for (let i = 0; i < count; i++) {
      const id = `${side}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      // Left side (selected team) vs Right side (opponent team)
      const minX = side === 'left' ? 4 : 58;
      const maxX = side === 'left' ? 38 : 92;
      const x = minX + Math.random() * (maxX - minX);

      // Randomize sway, scale, and rotations using CSS custom variables
      const swayX = (side === 'left' ? -1 : 1) * (20 + Math.random() * 45);
      const swayXEnd = (side === 'left' ? 1 : -1) * (15 + Math.random() * 35);
      const rotMid = -20 + Math.random() * 40;
      const rotEnd = -20 + Math.random() * 40;
      const rotFinal = -20 + Math.random() * 40;
      const scale = 0.75 + Math.random() * 0.45;

      setGlobalFloats(f => [...f, {
        id,
        emoji,
        x,
        swayX,
        swayXEnd,
        rotMid,
        rotEnd,
        rotFinal,
        scale,
      }]);

      // Remove bubble once animation ends (2.5s)
      setTimeout(() => {
        setGlobalFloats(f => f.filter(fl => fl.id !== id));
      }, 2500);
    }
  }, []);

  const handleReact = useCallback(async (reactionKey) => {
    const ok = await react(reactionKey);
    if (ok) {
      const reaction = REACTIONS.find(r => r.key === reactionKey);
      if (reaction) {
        // Spawn immediate high-intensity local reaction
        spawnReaction(reaction.emoji, 'left', 2);
      }
    }
    return ok;
  }, [react, spawnReaction]);

  useEffect(() => {
    // Left side (User's team) simulated other fans
    const leftInterval = setInterval(() => {
      const r = REACTIONS[Math.floor(Math.random() * REACTIONS.length)];
      spawnReaction(r.emoji, 'left', 1);
    }, 1200 + Math.random() * 1200);

    // Right side (Opponent's team) simulated other fans
    const rightInterval = setInterval(() => {
      const r = REACTIONS[Math.floor(Math.random() * REACTIONS.length)];
      spawnReaction(r.emoji, 'right', 1);
    }, 1500 + Math.random() * 1500);

    return () => {
      clearInterval(leftInterval);
      clearInterval(rightInterval);
    };
  }, [spawnReaction]);

  // Walkthrough guide configuration
  const [{ tourRun, tourSteps }, setTourState] = useState({
    tourRun: !localStorage.getItem('tourCompleted'),
    tourSteps: [
      { target: '.tour-live-stream', content: 'Watch the live match broadcast right here while engaging with other fans!', disableBeacon: true, placement: 'bottom' },
      { target: '.tour-fan-war-bar', content: 'This bar tracks the live intensity of the Fan War. The team with the most reactions pushes the bar forward!', disableBeacon: true, placement: 'bottom' },
      { target: '.tour-tab-reactions', content: 'Spam reactions to support your team and win the Fan War!', disableBeacon: true, placement: 'top' },
      { target: '.tour-tab-questions', content: 'Answer AI-generated predictions live as the match progresses.', disableBeacon: true, placement: 'top' },
      { target: '.tour-tab-scorecard', content: 'Check the real-time scorecard at any time.', disableBeacon: true, placement: 'top' },
    ],
  });

  const handleJoyrideCallback = (data) => {
    const { status } = data;
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status)) {
      localStorage.setItem('tourCompleted', 'true');
      setTourState(prev => ({ ...prev, tourRun: false }));
    }
  };

  const { questions, loading: qLoading } = useGeminiQuestions({
    score1: cricketData.score1, score2: cricketData.score2,
    overs: String(match.over), status: cricketData.status,
  });
  const { commentary } = useGeminiCommentary({
    score: `${cricketData.score1} / ${cricketData.score2}`,
    overs: cricketData.overs, balls: cricketData.balls,
  });

  // Auto-switch to questions tab when question is coming
  useEffect(() => {
    if (match.phase === PHASE.GET_READY || match.phase === PHASE.QUESTION) setActiveTab('questions');
  }, [match.phase]);

  // Accumulate commentary history
  useEffect(() => {
    if (commentary) setCommentaryHistory(h => [commentary, ...h].slice(0, 30));
  }, [commentary]);

  useEffect(() => {
    if (match.phase === PHASE.MATCH_DONE) onEndMatch();
  }, [match.phase]); // eslint-disable-line

  const handleAnswer = useCallback(async (optId, questionId) => {
    if (answeredQuestions[questionId]) return;
    setAnsweredQuestions(prev => ({ ...prev, [questionId]: true }));
    const q = questions[match.qIdx] || questions[0];
    if (optId) {
      addAnswer({ userId, userTeam, questionId, answer: optId });
      submitAnswer({ questionId, userTeam, answer: optId }); // Fire and forget
    }
    const raw = await fetchResults(questionId);
    setResultState({ question: q, userAnswer: optId, rawResults: raw });
  }, [match.qIdx, questions, addAnswer, userId, userTeam, submitAnswer, fetchResults, answeredQuestions]);

  const handleResultDone = useCallback(() => {
    setResultState(null);
    match.onAnswered();
  }, [match]);

  // Save over to history when over-result starts
  const handleOverDismissed = useCallback((imageData, taunt) => {
    setOverHistory(h => [...h, {
      over: match.over,
      imageSrc: imageData?.src || null,
      taunt: taunt || 'An epic battle this over!',
      winningTeam: scores.cskPct >= 50 ? 'CSK' : 'RCB',
      cskPct: scores.cskPct,
      rcbPct: scores.rcbPct,
    }]);
    match.onOverDismissed();
  }, [match, scores]);

  const team = TEAMS[userTeam];
  const currentQuestion = questions[match.qIdx] || questions[0];

  return (
    <div style={{ position: 'relative', height: '100dvh', background: '#0f0f0f', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* Drifting reaction bubbles container */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 120, overflow: 'hidden' }}>
        {globalFloats.map(f => (
          <div
            key={f.id}
            style={{
              position: 'absolute',
              left: `${f.x}%`,
              bottom: 0,
              fontSize: 28,
              pointerEvents: 'none',
              animation: 'googleMeetReaction 2.5s cubic-bezier(0.1, 0.8, 0.3, 1) both',
              '--sway-x': `${f.swayX}px`,
              '--sway-x-end': `${f.swayXEnd}px`,
              '--rot-mid': `${f.rotMid}deg`,
              '--rot-end': `${f.rotEnd}deg`,
              '--rot-final': `${f.rotFinal}deg`,
              transform: `scale(${f.scale})`,
            }}
          >
            {f.emoji}
          </div>
        ))}
      </div>

      {/* ── Joyride ────────────────────────────────────────── */}
      <Joyride
        callback={handleJoyrideCallback}
        continuous
        hideCloseButton
        run={tourRun}
        scrollToFirstStep
        showProgress
        showSkipButton
        disableScrolling
        steps={tourSteps}
        styles={{
          options: {
            zIndex: 10000, primaryColor: '#fdd663',
            backgroundColor: '#1e1e1e', textColor: '#e8eaed',
            arrowColor: '#1e1e1e', overlayColor: 'rgba(0, 0, 0, 0.7)'
          },
          beaconInner: { backgroundColor: '#fdd663' },
          beaconOuter: { borderColor: '#fdd663', backgroundColor: 'rgba(253, 214, 99, 0.2)' },
          buttonNext: { color: '#000', backgroundColor: '#fdd663', fontWeight: 'bold' },
          buttonBack: { color: '#9aa0a6' },
          buttonSkip: { color: '#9aa0a6' },
          tooltipContainer: { textAlign: 'left', fontSize: 13, lineHeight: 1.5 }
        }}
      />

      {/* ── Sticky Header: Video + Match Info ──────────────── */}
      <div style={{ position: 'sticky', top: 0, zIndex: 100, background: '#0a0a0a' }}>
        {/* Video Stream */}
        <div className="tour-live-stream" style={{ width: '100%', background: '#000', position: 'relative' }}>
          <div style={{ paddingTop: '56.25%', position: 'relative' }}>
            <iframe
              src="https://www.youtube.com/embed/OmVBJBkuLzU?rel=0&modestbranding=1&playsinline=1&autoplay=1&mute=1"
              title="Demo Match Stream"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none', opacity: 0.8 }}
            />
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)' }}>
              <div style={{ background: 'rgba(0,0,0,0.6)', padding: '4px 12px', borderRadius: 20, fontSize: 10, color: '#fdd663', fontWeight: 700, border: '1px solid rgba(253,214,99,0.3)', letterSpacing: '1px', textTransform: 'uppercase' }}>Live Demo Stream</div>
            </div>
          </div>
          <div style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.75)', borderRadius: 20, padding: '4px 10px', display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#f28b82', animation: 'pulse 1.2s infinite' }} />
            <span style={{ fontSize: 10, color: '#fff', fontWeight: 700 }}>LIVE</span>
          </div>
        </div>

        {/* Compact match info */}
        <div style={{ padding: '10px 14px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#f28b82', animation: 'pulse 1.2s infinite' }} />
              <span style={{ fontSize: 11, color: '#9aa0a6', fontWeight: 600, textTransform: 'uppercase' }}>
                Over {match.over}/{match.totalOvers} · Ball {match.ballInOver}/6
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: `${team.color}20`, border: `1px solid ${team.color}40`, borderRadius: 20, padding: '3px 10px' }}>
              <span style={{ fontSize: 13 }}>{userTeam === 'CSK' ? <img src={TEAMS.CSK.logoUrl} style={{ width: 16, height: 16, objectFit: 'contain' }} alt='CSK' /> : <img src={TEAMS.RCB.logoUrl} style={{ width: 16, height: 16, objectFit: 'contain' }} alt='RCB' />}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: team.color }}>{userTeam}</span>
            </div>
          </div>

          {/* Over progress dots */}
          <div style={{ display: 'flex', gap: 3, marginBottom: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 9, color: '#9aa0a6', marginRight: 4 }}>Overs:</span>
            {Array.from({ length: match.totalOvers }, (_, i) => (
              <div key={i} style={{
                width: i < match.over - 1 ? 12 : 7, height: 5, borderRadius: 3, flexShrink: 0,
                background: i < match.over - 1 ? team.color : i === match.over - 1 ? team.color + '80' : '#2a2a2a',
                transition: 'all 0.4s ease',
              }} />
            ))}
          </div>

          <ScoreBar match={cricketData} />
          {/* Mini Fans Live Attendance Bar */}
          <div style={{ marginTop: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 9, fontWeight: 800, color: '#f28b82', display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#f28b82', display: 'inline-block', animation: 'pulse 1.2s ease-in-out infinite' }} />
                LIVE FAN ATTENDANCE
              </span>
              <span style={{ fontSize: 9, color: '#9aa0a6', fontWeight: 600 }}>
                {((scores.cskCount || 12403) + (scores.rcbCount || 9821)).toLocaleString()} fans warring
              </span>
            </div>
            <div style={{ display: 'flex', width: '100%', height: 16, borderRadius: 8, overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.08)', position: 'relative' }}>
              {/* CSK side */}
              <div style={{
                width: `${scores.cskPct}%`,
                background: 'linear-gradient(90deg, #ffb300, #fdd663)',
                display: 'flex', alignItems: 'center', paddingLeft: 6,
                transition: 'width 1s cubic-bezier(0.4,0,0.2,1)',
              }}>
                <span style={{ fontSize: 8, fontWeight: 900, color: '#0f0f0f', whiteSpace: 'nowrap' }}>
                  CSK {scores.cskPct}%
                </span>
              </div>
              {/* Divider */}
              <div style={{ width: 1, background: '#0f0f0f', flexShrink: 0 }} />
              {/* RCB side */}
              <div style={{
                flex: 1,
                background: 'linear-gradient(90deg, #f28b82, #e53935)',
                display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 6,
                transition: 'width 1s cubic-bezier(0.4,0,0.2,1)',
              }}>
                <span style={{ fontSize: 8, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>
                  {scores.rcbPct}% RCB
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tab Content ─────────────────────────────────── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px 16px' }}>

        {activeTab === 'reactions' && <ReactionBar counts={counts} userTeam={userTeam} onReact={handleReact} />}

        {activeTab === 'trivia' && <TriviaTab />}

        {activeTab === 'questions' && (
          <>
            {match.phase === PHASE.GET_READY && (
              <GetReadyBanner count={match.getReadyCount} userTeam={userTeam} over={match.over} qIdx={match.qIdx} />
            )}
            {match.phase === PHASE.QUESTION && (
              <div>
                <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '1.5px', color: '#8ab4f8', textTransform: 'uppercase', marginBottom: 10 }}>
                  <Zap size={12} style={{ display: "inline", marginRight: 4 }} /> Over {match.over} — Q{match.qIdx + 1} of 2
                </div>
                {qLoading ? (
                  <div style={{ background: '#1e1e1e', borderRadius: 16, padding: 24, textAlign: 'center', border: '1px solid #2a2a2a' }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid #8ab4f860', borderTopColor: '#8ab4f8', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
                    <div style={{ fontSize: 13, color: '#9aa0a6' }}><Sparkles size={12} style={{ display: "inline", marginRight: 4 }} /> AI generating question...</div>
                  </div>
                ) : answeredQuestions[currentQuestion?.id] ? (
                  <div style={{ background: '#1e1e1e', borderRadius: 16, padding: 24, textAlign: 'center', border: '1px solid #2a2a2a' }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid #8ab4f860', borderTopColor: '#8ab4f8', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
                    <div style={{ fontSize: 13, color: '#9aa0a6' }}>Waiting for other fans...</div>
                  </div>
                ) : (
                  <QuestionCard key={currentQuestion?.id} question={currentQuestion} userTeam={userTeam} onAnswer={handleAnswer} questionIndex={match.qIdx} overNum={match.over} />
                )}
              </div>
            )}
            {match.phase === PHASE.BATTING && (
              <div style={{ textAlign: 'center', padding: '32px 16px', color: '#9aa0a6' }}>
                <div style={{ marginBottom: 10, color: "#9aa0a6" }}><Activity size={28} /></div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#e8eaed' }}>Match in progress...</div>
                <div style={{ fontSize: 12, marginTop: 6 }}>Next question on ball {match.ballInOver < 1 ? 1 : 4} of over {match.over}</div>
                <CommentaryLine text={commentary} />
              </div>
            )}
          </>
        )}

        {activeTab === 'overs' && <OversSummaryTab overHistory={overHistory} />}

        {activeTab === 'commentary' && <CommentaryTab history={commentaryHistory} />}

        {activeTab === 'scorecard' && <ScorecardTab scorecard={scorecard} loading={scoreLoading} />}
      </div>

      {/* ── Bottom Fixed Bar: Tabs + Skip Button ────────── */}
      <div style={{ position: 'sticky', bottom: 0, left: 0, right: 0, background: 'rgba(10,10,10,0.95)', borderTop: '1px solid #1f1f1f', zIndex: 99, flexShrink: 0 }}>
        {/* Tab Selector */}
        <div className="no-scrollbar" style={{ display: 'flex', overflowX: 'auto' }}>
          {TABS.map(t => {
            const isActive = activeTab === t.id;
            const needsAttention = (t.id === 'questions') && (match.phase === PHASE.GET_READY || match.phase === PHASE.QUESTION);
            return (
              <button key={t.id} className={`tour-tab-${t.id}`} onClick={() => { clickSound(); setActiveTab(t.id); }}
                style={{
                  flex: '1 0 auto', padding: '12px 10px', border: 'none', background: 'transparent',
                  color: isActive ? team.color : '#6b7280', fontSize: 12, fontWeight: isActive ? 800 : 600,
                  cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap',
                  borderBottom: isActive ? `3px solid ${team.color}` : '3px solid transparent',
                  position: 'relative', transition: 'all 0.2s',
                }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <t.icon size={14} />
                  {t.label}
                </div>
                {needsAttention && !isActive && (
                  <span style={{ position: 'absolute', top: 8, right: 4, width: 6, height: 6, borderRadius: '50%', background: '#f28b82', animation: 'pulse 1s infinite' }} />
                )}
              </button>
            );
          })}
        </div>
        {/* Skip button */}
        <div style={{ padding: '8px 14px 14px' }}>
          <button id="end-match-btn" onClick={() => { clickSound(); onEndMatch(); }}
            style={{ width: '100%', padding: 10, borderRadius: 10, border: '1px solid #1f1f1f', background: '#141414', color: '#9aa0a6', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            Skip to Post-Match <FastForward size={14} />
          </button>
        </div>
      </div>

      {/* ── Fixed overlays ──────────────────────────────── */}
      {resultState && (
        <QuestionResultCard question={resultState.question} userAnswer={resultState.userAnswer} rawResults={resultState.rawResults} userTeam={userTeam} onDone={handleResultDone} />
      )}
      {match.phase === PHASE.OVER_RESULT && (
        <OverResult
          winningTeam={scores.cskPct >= 50 ? 'CSK' : 'RCB'} userTeam={userTeam}
          overNum={match.over} scores={scores}
          onDismiss={handleOverDismissed}
          lastQuestion={currentQuestion}
        />
      )}
    </div>
  );
}

