import React, { useState, useRef, useEffect } from 'react';
import { Trophy, Flame, Sparkles, Zap, Camera, Share2, BarChart2, Image as ImageIcon, RotateCcw, PartyPopper, Frown } from 'lucide-react';
import { TEAMS } from '../data.js';
import { clickSound, vibrate } from '../sounds.js';
import { useGeminiRoast } from '../hooks/useGeminiRoast.js';
import { useImagenGeneration } from '../hooks/useImagenGeneration.js';

function StatCard({ label, value, color = '#8ab4f8' }) {
  return (
    <div style={{
      flex: 1, background: '#2a2a2a', borderRadius: '12px',
      padding: '14px 10px', textAlign: 'center',
    }}>
      <div style={{ fontSize: '24px', fontWeight: 900, color }}>{value}</div>
      <div style={{ fontSize: '11px', color: '#9aa0a6', marginTop: '4px', fontWeight: 500 }}>{label}</div>
    </div>
  );
}

export default function PostMatch({ userTeam, onRestart, warScores }) {
  const winningTeam = warScores?.cskPct >= 50 ? 'CSK' : 'RCB';
  const losingTeam = winningTeam === 'CSK' ? 'RCB' : 'CSK';
  const winPct = warScores?.cskPct >= 50 ? (warScores?.cskPct || 68) : (warScores?.rcbPct || 68);
  const losePct = 100 - winPct;
  const cskPct = warScores?.cskPct || 68;
  const rcbPct = warScores?.rcbPct || 32;

  const { roast, isAI, loading: roastLoading } = useGeminiRoast({
    winner: winningTeam, loser: losingTeam, winPct, losePct,
  });

  const { imageData, loading: imgLoading, failed: imgFailed, generate } = useImagenGeneration();

  useEffect(() => {
    generate({ cskPct, rcbPct, questionText: 'Final Match Victory' });
  }, []);

  const winTeam = TEAMS[winningTeam];
  const userWon = userTeam === winningTeam;
  const containerRef = useRef(null);

  const [confetti] = useState(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 2,
      dur: Math.random() * 2 + 2,
      color: ['#fdd663', '#f28b82', '#81c995', '#8ab4f8'][Math.floor(Math.random() * 4)],
      size: Math.random() * 8 + 4,
    }))
  );

  const handleShare = async () => {
    clickSound();
    vibrate(40);
    // TODO Phase 2: html2canvas(containerRef.current) and share
    alert('Share via html2canvas — coming in Phase 2!');
  };

  return (
    <div className="screen-enter" ref={containerRef} style={{
      minHeight: '100dvh', background: '#0f0f0f',
      padding: '24px 20px 40px', position: 'relative', overflow: 'hidden',
    }}>
      {/* Confetti */}
      {userWon && confetti.map(c => (
        <div key={c.id} style={{
          position: 'fixed', left: `${c.x}%`, top: '-20px',
          width: c.size, height: c.size, borderRadius: '2px',
          background: c.color, opacity: 0.85,
          animation: `confetti ${c.dur}s ${c.delay}s linear both`,
          pointerEvents: 'none', zIndex: 0,
        }} />
      ))}

      {/* Background glow */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
        background: `radial-gradient(ellipse at 50% 0%, ${winTeam.color}15 0%, transparent 60%)`,
      }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Trophy */}
        <div style={{ textAlign: 'center', marginBottom: '8px' }}>
          <div style={{ animation: 'float 2.5s ease-in-out infinite', display: 'inline-block', color: winTeam.color }}>
            <Trophy size={64} />
          </div>
        </div>

        {/* Headline */}
        <h1 style={{
          fontSize: '30px', fontWeight: 900, textAlign: 'center',
          color: winTeam.color, marginBottom: '6px', lineHeight: 1.1,
          textShadow: `0 0 30px ${winTeam.color}80`,
          animation: 'warGlow 2s ease-in-out infinite',
        }}>
          {winningTeam} WINS THE FANWAR <Trophy size={28} style={{ display: 'inline', verticalAlign: 'middle' }} />
        </h1>

        {/* User result */}
        <p style={{
          textAlign: 'center', fontSize: '14px', marginBottom: '24px',
          color: userWon ? '#81c995' : '#f28b82', fontWeight: 600,
        }}>
          {userWon ? <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}><PartyPopper size={16} /> You backed the right army!</span> : <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}><Frown size={16} /> Next time, {userTeam}!</span>}
        </p>

        {/* War Score */}
        <div style={{
          background: '#1e1e1e', borderRadius: '16px', padding: '20px',
          marginBottom: '16px', border: `1px solid ${winTeam.color}30`,
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '11px', color: '#9aa0a6', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '12px' }}>
            Final War Score
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginBottom: '16px' }}>
            <div>
              <div style={{ fontSize: '44px', fontWeight: 900, color: '#fdd663' }}>{cskPct}%</div>
              <div style={{ fontSize: '13px', color: '#fdd663', fontWeight: 700 }}>CSK</div>
            </div>
            <div style={{ fontSize: '20px', color: '#9aa0a6' }}>—</div>
            <div>
              <div style={{ fontSize: '44px', fontWeight: 900, color: '#f28b82' }}>{rcbPct}%</div>
              <div style={{ fontSize: '13px', color: '#f28b82', fontWeight: 700 }}>RCB</div>
            </div>
          </div>

          <div style={{ height: '8px', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
            <div style={{ width: `${cskPct}%`, background: 'linear-gradient(90deg,#fdd663,#ffb300)', transition: 'width 1s ease' }} />
            <div style={{ flex: 1, background: 'linear-gradient(90deg,#f28b82,#e53935)' }} />
          </div>
        </div>

        {/* Roast */}
        <div style={{ background: '#1e1e1e', borderRadius: '16px', padding: '16px', marginBottom: '16px', borderLeft: `3px solid ${winTeam.color}` }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
            <span style={{ fontSize:10, color:'#9aa0a6', fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', display:'flex', alignItems:'center', gap:4 }}><Flame size={12} /> Winning Roast</span>
            {isAI && <span style={{ fontSize:10, fontWeight:700, color:'#8ab4f8', background:'#8ab4f820', border:'1px solid #8ab4f840', borderRadius:20, padding:'2px 7px', display:'flex', alignItems:'center', gap:4 }}><Sparkles size={10} /> AI</span>}
          </div>
          {roastLoading ? (
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <div style={{ width:16, height:16, borderRadius:'50%', border:'2px solid #8ab4f860', borderTopColor:'#8ab4f8', animation:'spin 1s linear infinite' }} />
              <span style={{ fontSize:13, color:'#9aa0a6' }}>Generating roast...</span>
            </div>
          ) : (
            <p style={{ fontSize:15, color:'#e8eaed', fontStyle:'italic', lineHeight:1.5 }}>{roast}</p>
          )}
        </div>

        {/* User Stats — TODO Phase 2: real per-user stats from Firestore */}
        <div style={{ background:'#1e1e1e', borderRadius:16, padding:16, marginBottom:16, border:'1px solid #2a2a2a' }}>
          <div style={{ fontSize:10, color:'#9aa0a6', fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', marginBottom:12, display:'flex', alignItems:'center', gap:4 }}><BarChart2 size={12} /> Your Stats</div>
          <div style={{ display:'flex', gap:8 }}>
            <StatCard label="Answered" value={6} color="#8ab4f8" />
            <StatCard label="Correct" value={4} color="#81c995" />
            <StatCard label={<span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:2 }}>Streak <Flame size={10} /></span>} value={3} color="#fdd663" />
          </div>
        </div>

        {/* Battle Art placeholder */}
        <div style={{
          background: '#1e1e1e', borderRadius: '16px', padding: '16px',
          marginBottom: '24px', border: '1px solid #2a2a2a',
        }}>
          <div style={{ fontSize: '10px', color: '#9aa0a6', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '12px', display:'flex', alignItems:'center', gap:6 }}>
            <ImageIcon size={12} /> Best Battle Art
          </div>
          <div style={{
            height: '180px', borderRadius: '12px', background: '#2a2a2a',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            gap: '8px', border: `1px solid ${winTeam.color}40`, overflow: 'hidden', position: 'relative'
          }}>
            {imgLoading ? (
              <>
                <div style={{ width:24, height:24, borderRadius:'50%', border:`2px solid ${winTeam.color}40`, borderTopColor:winTeam.color, animation:'spin 1s linear infinite' }} />
                <div style={{ fontSize: '13px', color: '#9aa0a6' }}>AI generating final art...</div>
              </>
            ) : imgFailed ? (
              <img src="/assets/post_match_fanwar_art.png" alt="Battle Art" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : imageData ? (
              <img src={imageData.src} alt="Battle Art" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : null}
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            id="share-final-btn"
            onClick={handleShare}
            style={{
              width: '100%', padding: '16px', borderRadius: '14px', border: 'none',
              background: winTeam.color, color: '#0f0f0f', fontSize: '16px',
              fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: `0 8px 24px ${winTeam.color}40`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            }}>
            <Share2 size={16} /> Share Result Card
          </button>
          <button
            id="play-again-btn"
            onClick={() => { clickSound(); vibrate(60); onRestart(); }}
            style={{
              width: '100%', padding: '14px', borderRadius: '14px',
              border: '1px solid #2a2a2a', background: 'transparent',
              color: '#9aa0a6', fontSize: '14px', fontWeight: 600,
              cursor: 'pointer', fontFamily: 'inherit', display:'flex', alignItems:'center', justifyContent:'center', gap:8
            }}>
            <RotateCcw size={14} /> Play Another FanWar
          </button>
        </div>
      </div>
    </div>
  );
}
