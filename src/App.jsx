import React, { useState } from 'react';
import './App.css';
import TeamPicker from './screens/TeamPicker.jsx';
import BattleScreen from './screens/BattleScreen.jsx';
import PostMatch from './screens/PostMatch.jsx';
import Features from './screens/Features.jsx';
import { useFirestoreWarScore } from './hooks/useFirestoreWarScore.js';

// Screens: 'picker' | 'battle' | 'postmatch'
export default function App() {
  const [screen, setScreen] = useState('picker');
  const [userTeam, setUserTeam] = useState(null);
  const [userId, setUserId] = useState(null);

  // Global war scores — shared between Battle and PostMatch
  const { scores: warScores, addAnswer } = useFirestoreWarScore();

  const handleJoin = (team, uid) => {
    setUserTeam(team);
    setUserId(uid);
    setScreen('battle');
  };

  const handleEndMatch = () => setScreen('postmatch');

  const handleRestart = () => {
    setUserTeam(null);
    setUserId(null);
    setScreen('picker');
  };

  const handleViewFeatures = () => setScreen('features');
  const handleBackToApp = () => setScreen('picker');

  return (
    <div className="app-shell">
      {screen === 'picker' && (
        <>
          <div className="desktop-disclaimer-banner">
            📢 <b>Desktop Detected</b>: For the ultimate experience with real stadium <b>haptic vibrations</b> and interactive <b>sound effects (SFX)</b>, please open this app on your <b>mobile phone</b>!
          </div>
          <TeamPicker onJoin={handleJoin} onViewFeatures={handleViewFeatures} />
        </>
      )}
      {screen === 'battle' && (
        <BattleScreen
          userTeam={userTeam}
          userId={userId}
          warScores={warScores}
          addAnswer={addAnswer}
          onEndMatch={handleEndMatch}
        />
      )}
      {screen === 'postmatch' && (
        <PostMatch
          userTeam={userTeam}
          warScores={warScores}
          onRestart={handleRestart}
        />
      )}
      {screen === 'features' && (
        <Features onBack={handleBackToApp} />
      )}
    </div>
  );
}
