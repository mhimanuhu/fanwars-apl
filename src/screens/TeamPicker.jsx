import React, { useState, useEffect, useRef } from 'react';
import { Swords, Shield, Flame, Sparkles, ArrowRight, Activity, Info } from 'lucide-react';
import { TEAMS } from '../data.js';
import { clickSound, hornSound, vibrate } from '../sounds.js';
import { db } from '../firebase.js';
import { doc, setDoc } from 'firebase/firestore';

const styles = {
  screen: {
    minHeight: '100dvh', display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', padding: '24px 20px',
    background: 'linear-gradient(rgba(10,10,10,0.85), rgba(10,10,10,0.95)), url(/assets/stadium.png) center/cover no-repeat',
    position: 'relative', overflow: 'hidden',
  },
  title: {
    fontSize: '14px', fontWeight: 600, letterSpacing: '1px',
    color: '#8ab4f8', textTransform: 'uppercase', marginBottom: '8px',
    opacity: 0.9,
  },
  matchTitle: {
    fontSize: '22px', fontWeight: 700, color: '#e8eaed',
    textAlign: 'center', marginBottom: '6px',
    textShadow: '0 2px 20px rgba(138,180,248,0.3)',
  },
  liveChip: {
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    background: '#f28b8220', border: '1px solid #f28b8260',
    borderRadius: '20px', padding: '4px 12px', fontSize: '12px',
    color: '#f28b82', fontWeight: 600, marginBottom: '40px',
  },
  liveDot: {
    width: '6px', height: '6px', borderRadius: '50%', background: '#f28b82',
    animation: 'pulse 1.2s ease-in-out infinite',
  },
  cardsRow: {
    display: 'flex', gap: '14px', width: '100%', marginBottom: '24px',
  },
  card: {
    flex: 1, background: '#1e1e1e', borderRadius: '20px',
    padding: '24px 16px', display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'flex-end', gap: '12px', cursor: 'pointer',
    border: '2px solid transparent', transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)',
    position: 'relative', overflow: 'hidden', userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    minHeight: '280px',
  },
  crestWrapper: {
    width: '72px', height: '72px', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '32px', fontWeight: 900,
  },
  teamShort: {
    fontSize: '28px', fontWeight: 900, letterSpacing: '-1px',
    zIndex: 2,
  },
  vsText: {
    fontSize: '12px', color: '#9aa0a6', fontWeight: 600,
    alignSelf: 'center', flexShrink: 0,
  },
  joinBtn: {
    width: '100%', padding: '16px', borderRadius: '14px',
    border: 'none', fontSize: '16px', fontWeight: 700,
    cursor: 'pointer', display: 'flex', alignItems: 'center',
    justifyContent: 'center', gap: '8px', letterSpacing: '0.3px',
    fontFamily: 'inherit', transition: 'all 0.2s',
    animation: 'scaleIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both',
  },
  hint: {
    fontSize: '12px', color: '#9aa0a6', marginTop: '16px', textAlign: 'center',
  },
};

function TeamCrest({ team, size = 72 }) {
  const isCSK = team.id === 'CSK';
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: isCSK
        ? 'radial-gradient(circle, #fdd66330 0%, #1a1200 100%)'
        : 'radial-gradient(circle, #f28b8230 0%, #1a0000 100%)',
      border: `2px solid ${team.color}40`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: `0 0 20px ${team.color}30`,
      overflow: 'hidden', zIndex: 2,
    }}>
      <img src={team.logoUrl} alt={team.shortName} style={{ width: '75%', height: '75%', objectFit: 'contain' }} />
    </div>
  );
}


export default function TeamPicker({ onJoin, onViewFeatures }) {
  const [selected, setSelected] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [fanCount, setFanCount] = useState(12403);
  const [celebrating, setCelebrating] = useState(null);

  useEffect(() => {
    const id = setInterval(() => setFanCount(c => c + Math.floor(Math.random() * 3) + 1), 8000);
    return () => clearInterval(id);
  }, []);

  const userId = useRef(`user_${Date.now()}_${Math.random().toString(36).slice(2)}`);

  const handleSelect = (teamId) => { clickSound(); vibrate(60); setSelected(teamId); };

  const handleJoin = () => {
    if (!selected) return;
    clickSound(); hornSound(); vibrate([100, 50, 100]);
    setDoc(doc(db, 'fans', userId.current), {
      team: selected, joinedAt: Date.now(), matchId: 'ipl2025_csk_rcb_16',
    }).catch(e => console.warn('Firestore write failed:', e.message));
    setCelebrating(selected);
    setTimeout(() => onJoin(selected, userId.current), 2200);
  };

  const teams = Object.values(TEAMS);

  const celebTeam = celebrating ? TEAMS[celebrating] : null;

  return (
    <div className="screen-enter" style={styles.screen}>
      {/* Team explosion overlay */}
      {celebrating && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 999,
          background: `linear-gradient(160deg, ${celebTeam.color}ee 0%, ${celebTeam.color}bb 100%)`,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          animation: 'teamExplode 0.4s ease both',
        }}>
          {/* Floating particles */}
          {[...Array(12)].map((_, i) => (
            <div key={i} style={{
              position: 'absolute',
              left: `${Math.random() * 90 + 5}%`,
              top: `${Math.random() * 90 + 5}%`,
              animation: `confetti ${1 + Math.random()}s ${Math.random() * 0.5}s ease both`,
              pointerEvents: 'none',
              color: celebTeam.color,
            }}>
              <Sparkles size={18 + Math.random() * 20} />
            </div>
          ))}
          <div style={{ animation: 'bounceIn 0.6s cubic-bezier(0.34,1.56,0.64,1) 0.15s both', filter: `drop-shadow(0 0 30px ${celebTeam.color})` }}>
            <img src={celebTeam.logoUrl} alt={celebTeam.shortName} style={{ width: 140, height: 140, objectFit: 'contain' }} />
          </div>
          <div style={{ fontSize: 44, fontWeight: 900, color: '#0a0a0a', marginTop: 8, letterSpacing: -1 }}>
            {celebrating}
          </div>
          <div style={{ fontSize: 16, color: '#0a0a0acc', marginTop: 6, fontWeight: 700 }}>
            {celebTeam.tagline}
          </div>
          <div style={{
            marginTop: 28, fontSize: 13, color: '#0a0a0a', fontWeight: 800,
            letterSpacing: '3px', textTransform: 'uppercase',
            animation: 'pulse 0.8s ease-in-out infinite',
          }}>Joining the War…</div>
        </div>
      )}

      {/* Features Button */}
      <button 
        onClick={onViewFeatures} 
        style={{
          position: 'absolute', top: 20, right: 20, zIndex: 10,
          background: 'rgba(20,20,20,0.8)', border: '1px solid #333',
          color: '#9aa0a6', padding: '8px 12px', borderRadius: '20px',
          display: 'flex', alignItems: 'center', gap: '6px',
          fontSize: '12px', fontWeight: 600, cursor: 'pointer',
          fontFamily: 'inherit', transition: 'all 0.2s'
        }}
      >
        <Info size={14} /> Features
      </button>

      <div style={{ position: 'relative', zIndex: 1, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ ...styles.title, display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Swords size={16} /> FanWar
        </div>
        <h1 style={styles.matchTitle}>CSK vs RCB</h1>
        <div style={styles.liveChip}>
          <span style={styles.liveDot} />
          IPL 2025 • Live Now
        </div>

        <p style={{ color: '#9aa0a6', fontSize: '14px', marginBottom: '8px', fontWeight: 500 }}>
          Pick your army. Fight every over.
        </p>
        <div style={{ fontSize: '12px', color: '#8ab4f860', marginBottom: '24px', fontWeight: 600, transition: 'all 0.5s ease', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Activity size={14} /> {fanCount.toLocaleString()} fans ready to battle
        </div>

        <div style={styles.cardsRow}>
          {teams.map((team, idx) => {
            const isSelected = selected === team.id;
            const isOther = selected && selected !== team.id;
            return (
              <React.Fragment key={team.id}>
                {idx === 1 && <div style={styles.vsText}>VS</div>}
                <div
                  style={{
                    ...styles.card,
                    borderColor: isSelected ? team.color : hoveredCard === team.id ? team.color + '60' : '#2a2a2a',
                    boxShadow: isSelected
                      ? `0 0 0 1px ${team.color}40, 0 0 30px ${team.color}30, 0 0 60px ${team.color}15`
                      : 'none',
                    transform: isSelected ? 'scale(1.04)' : isOther ? 'scale(0.97)' : 'scale(1)',
                    opacity: isOther ? 0.6 : 1,
                    background: isSelected ? `linear-gradient(160deg, ${team.color}12 0%, #1e1e1e 60%)` : '#1e1e1e',
                  }}
                  onClick={() => handleSelect(team.id)}
                  onMouseEnter={() => setHoveredCard(team.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  {/* Glow shimmer overlay */}
                  {isSelected && (
                    <div style={{
                      position: 'absolute', inset: 0, borderRadius: '18px',
                      background: `radial-gradient(ellipse at 50% 0%, ${team.color}18, transparent 70%)`,
                      pointerEvents: 'none',
                    }} />
                  )}

                  <img src={team.playerUrl} alt={team.playerName} style={{
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                    objectFit: 'cover', opacity: isSelected ? 0.55 : 0.3,
                    pointerEvents: 'none', zIndex: 0, mixBlendMode: 'luminosity',
                    transition: 'all 0.3s ease'
                  }} />

                  <TeamCrest team={team} />

                  <div style={{ ...styles.teamShort, color: team.color, zIndex: 2 }}>
                    {team.shortName}
                  </div>

                  {isSelected && (
                    <div style={{
                      marginTop: '4px', fontSize: '11px', fontWeight: 700,
                      color: team.color, letterSpacing: '1px',
                      textTransform: 'uppercase', animation: 'fadeIn 0.3s ease',
                    }}>
                      ✓ Selected
                    </div>
                  )}
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {selected && (
          <button
            id="join-war-btn"
            onClick={handleJoin}
            style={{
              ...styles.joinBtn,
              background: TEAMS[selected].color,
              color: '#0f0f0f',
              boxShadow: `0 8px 32px ${TEAMS[selected].color}50`,
            }}
          >
            Join the War <ArrowRight size={20} />
          </button>
        )}

        <p style={styles.hint}>
          {selected ? `You're joining ${TEAMS[selected].name}` : 'Tap a team to begin'}
        </p>
      </div>
    </div>
  );
}
