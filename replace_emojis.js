const fs = require('fs');
const path = '/Users/manisharunkumawat/Documents/AgenticAIManu/fanwar/src/screens/BattleScreen.jsx';
let content = fs.readFileSync(path, 'utf8');

content = content.replace(/🔴 Live/g, '<Flame size={12} style={{ display:"inline", marginRight: 4 }} /> Live');
content = content.replace(/🦁 CSK \$\{cskPct\}%/g, '<Shield size={12} style={{ display:"inline", marginRight: 4 }} /> CSK ${cskPct}%');
content = content.replace(/\$\{rcbPct\}% RCB 🔴/g, '${rcbPct}% RCB <Flame size={12} style={{ display:"inline", marginLeft: 4 }} />');
content = content.replace(/\{pct\}% ✓ right/g, '{pct}% <Check size={12} style={{ display:"inline", verticalAlign:"middle", margin:"0 2px" }} /> right');
content = content.replace(/⚡ Round Result/g, '<Zap size={12} style={{ display:"inline", marginRight: 4 }} /> Round Result');
content = content.replace(/✓ You nailed it!/g, '<Check size={14} style={{ display:"inline", verticalAlign:"middle", marginRight: 4 }} >You nailed it!</Check>');
content = content.replace(/🦁 CSK Fans/g, '<Shield size={12} style={{ display:"inline", marginRight: 4 }} /> CSK Fans');
content = content.replace(/🔴 RCB Fans/g, '<Flame size={12} style={{ display:"inline", marginRight: 4 }} /> RCB Fans');
content = content.replace(/🦁 \{acc\.cskTotal\.toLocaleString\(\)\} answers/g, '<Shield size={12} style={{ display:"inline", marginRight: 4 }} /> {acc.cskTotal.toLocaleString()} answers');
content = content.replace(/🔴 \{acc\.rcbTotal\.toLocaleString\(\)\} answers/g, '<Flame size={12} style={{ display:"inline", marginRight: 4 }} /> {acc.rcbTotal.toLocaleString()} answers');
content = content.replace(/⚡ Reaction War/g, '<Activity size={12} style={{ display:"inline", marginRight: 4 }} /> Reaction War');

// AI generating stuff
content = content.replace(/<div style=\{\{ fontSize:22, animation:'float 2s ease-in-out infinite', position:'relative' \}\}>⚡<\/div>/g, '<div style={{ animation:"float 2s ease-in-out infinite", position:"relative", color:"#8ab4f8" }}><Zap size={28} /></div>');
content = content.replace(/✦ AI Generating Battle Art\.\.\./g, '<Sparkles size={12} style={{ display:"inline", marginRight:4 }} /> AI Generating Battle Art...');
content = content.replace(/✦ AI Generated/g, '<Sparkles size={10} style={{ display:"inline", marginRight:4 }} /> AI Generated');
content = content.replace(/✦ AI generating question\.\.\./g, '<Sparkles size={12} style={{ display:"inline", marginRight:4 }} /> AI generating question...');

// Save button
content = content.replace(/📸 Save/g, '<Camera size={14} style={{ display:"inline", marginRight: 4 }} /> Save');

// Trivia answer
content = content.replace(/✓ \{t\.a\}/g, '<Check size={12} style={{ display:"inline", marginRight: 4 }} /> {t.a}');

// User Team icon in header
content = content.replace(/\{userTeam==='CSK'\?'🦁':'🔴'\}/g, "{userTeam==='CSK'? <Shield size={14} /> : <Flame size={14} />}");

// Over indicator
content = content.replace(/⚡ Over \{match\.over\}/g, '<Zap size={12} style={{ display:"inline", marginRight: 4 }} /> Over {match.over}');

// Match in progress icon
content = content.replace(/<div style=\{\{ fontSize:28, marginBottom:10 \}\}>🏏<\/div>/g, '<div style={{ marginBottom:10, color:"#9aa0a6" }}><Activity size={28} /></div>');

fs.writeFileSync(path, content, 'utf8');
console.log('Replaced successfully');
