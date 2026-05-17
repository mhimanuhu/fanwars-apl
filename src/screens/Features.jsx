import React from 'react';
import { ArrowLeft, Zap, Tv, BarChart3, MessageSquare, Volume2, Gamepad2 } from 'lucide-react';

export default function Features({ onBack }) {
  return (
    <div style={{
      minHeight: '100dvh', background: '#0a0a0a', color: '#e8eaed',
      padding: '24px 20px 48px', fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <button onClick={onBack} style={{
        background: 'transparent', border: 'none', color: '#9aa0a6',
        display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
        fontSize: '14px', fontWeight: 600, padding: 0, marginBottom: '24px',
        transition: 'color 0.2s',
      }} onMouseEnter={(e) => e.target.style.color = '#fff'} onMouseLeave={(e) => e.target.style.color = '#9aa0a6'}>
        <ArrowLeft size={16} /> Back to App
      </button>

      <h1 style={{ fontSize: '26px', fontWeight: 900, marginBottom: '8px', color: '#fff', letterSpacing: '-0.5px' }}>Project Features</h1>
      <p style={{ fontSize: '13.5px', color: '#9aa0a6', marginBottom: '32px', lineHeight: 1.5 }}>
        A concise overview of the core technologies and features powering FanWar Live.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        <FeatureCard 
          icon={<Zap size={20} color="#fdd663" />} 
          title="Real-Time Fan War"
          desc="Live state synchronization powered by Firebase Firestore. Fans tap aggressively to boost their team's presence, visualizing global crowd sentiment instantly."
          bgImage="/assets/csk_yellow_neon_bg.png"
        />

        <FeatureCard 
          icon={<Tv size={20} color="#f28b82" />} 
          title="Interactive Live Streaming"
          desc="Watch matches and stream highlight clips seamlessly alongside premium, integrated high-density live scorecards and over-by-over trackers."
          bgImage="/assets/rcb_red_neon_bg.png"
        />

        <FeatureCard 
          icon={<BarChart3 size={20} color="#fdd663" />} 
          title="4-Option Live Stats Trivia"
          desc="Real-time stats-based cricket trivia and prediction questions with live, interactive correct/incorrect visual feedback and majority crowd metrics."
          bgImage="/assets/csk_yellow_neon_bg.png"
        />

        <FeatureCard 
          icon={<MessageSquare size={20} color="#f28b82" />} 
          title="Google Meet Reaction Wars"
          desc="Drifting, floating live reaction bubbles streaming across the screen. Tap reactions to instantly spawn larger custom animated items from both fan bases."
          bgImage="/assets/rcb_red_neon_bg.png"
        />

        <FeatureCard 
          icon={<Volume2 size={20} color="#fdd663" />} 
          title="Sound FX & Haptics Engine"
          desc="Premium audio-tactile response featuring realistic crowd cheers, buzzers, click clicks, and customized haptic vibrations designed specifically for mobile screens."
          bgImage="/assets/csk_yellow_neon_bg.png"
        />

        <FeatureCard 
          icon={<Gamepad2 size={20} color="#f28b82" />} 
          title="Interactive Onboarding Tour"
          desc="Built-in step-by-step React Joyride guide smoothly introducing first-time users to the scoreboard, prediction deck, and reaction tabs."
          bgImage="/assets/rcb_red_neon_bg.png"
        />

      </div>
    </div>
  );
}

function FeatureCard({ icon, title, desc, bgImage }) {
  const cardStyle = {
    position: 'relative',
    borderRadius: '16px',
    padding: '20px 16px',
    display: 'flex',
    gap: '16px',
    alignItems: 'flex-start',
    overflow: 'hidden',
    border: '1px solid rgba(255,255,255,0.06)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
  };

  if (bgImage) {
    cardStyle.background = `linear-gradient(135deg, rgba(10, 10, 10, 0.88) 0%, rgba(10, 10, 10, 0.6) 100%), url(${bgImage})`;
    cardStyle.backgroundSize = 'cover';
    cardStyle.backgroundPosition = 'center';
  } else {
    cardStyle.background = '#141414';
  }

  return (
    <div style={cardStyle}>
      {/* Dark Vignette type shadow overlay */}
      {bgImage && (
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle, transparent 20%, rgba(0, 0, 0, 0.88) 95%)',
          pointerEvents: 'none',
          zIndex: 0,
        }} />
      )}
      
      <div style={{
        position: 'relative',
        zIndex: 1,
        background: 'rgba(30, 30, 30, 0.75)',
        padding: '10px',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1px solid rgba(255,255,255,0.08)',
        backdropFilter: 'blur(8px)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
      }}>
        {icon}
      </div>
      
      <div style={{ position: 'relative', zIndex: 1, flex: 1 }}>
        <h3 style={{
          fontSize: '15.5px',
          fontWeight: 800,
          color: '#fff',
          marginBottom: '6px',
          marginTop: 0,
          textShadow: '0 2px 4px rgba(0,0,0,0.9)',
          letterSpacing: '0.2px',
        }}>{title}</h3>
        <p style={{
          fontSize: '12.5px',
          color: '#e8eaed', // Extremely contrast worthy high-legibility color
          lineHeight: 1.5,
          margin: 0,
          textShadow: '0 1px 3px rgba(0,0,0,0.9)',
          fontWeight: 500,
        }}>{desc}</p>
      </div>
    </div>
  );
}
