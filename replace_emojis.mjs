import fs from 'fs';
const path = './src/screens/BattleScreen.jsx';
let content = fs.readFileSync(path, 'utf8');

// Live icon
content = content.replace(/🔴 Live/g, '<img src={TEAMS.RCB.logoUrl} style={{ width:12, height:12, objectFit:"contain", marginRight:4 }} alt="RCB" /> Live');

// FanWar Bar
content = content.replace(/🦁 CSK \$\{cskPct\}%/g, '<img src={TEAMS.CSK.logoUrl} style={{ width:12, height:12, objectFit:"contain", marginRight:4 }} alt="CSK" /> CSK ${cskPct}%');
content = content.replace(/\$\{rcbPct\}% RCB 🔴/g, '${rcbPct}% RCB <img src={TEAMS.RCB.logoUrl} style={{ width:12, height:12, objectFit:"contain", marginLeft:4 }} alt="RCB" />');

// ResultBar
content = content.replace(/🦁 CSK Fans/g, '<img src={TEAMS.CSK.logoUrl} style={{ width:12, height:12, objectFit:"contain", marginRight:4 }} alt="CSK" /> CSK Fans');
content = content.replace(/🔴 RCB Fans/g, '<img src={TEAMS.RCB.logoUrl} style={{ width:12, height:12, objectFit:"contain", marginRight:4 }} alt="RCB" /> RCB Fans');
content = content.replace(/🦁 \{acc\.cskTotal\.toLocaleString\(\)\} answers/g, '<img src={TEAMS.CSK.logoUrl} style={{ width:12, height:12, objectFit:"contain", marginRight:4 }} alt="CSK" /> {acc.cskTotal.toLocaleString()} answers');
content = content.replace(/🔴 \{acc\.rcbTotal\.toLocaleString\(\)\} answers/g, '<img src={TEAMS.RCB.logoUrl} style={{ width:12, height:12, objectFit:"contain", marginRight:4 }} alt="RCB" /> {acc.rcbTotal.toLocaleString()} answers');

// Big banner
content = content.replace(/<Shield size=\{48\} color="#fdd663" \/>/g, '<img src={TEAMS.CSK.logoUrl} style={{ width:64, height:64, objectFit:"contain" }} alt="CSK" />');
content = content.replace(/<Flame size=\{48\} color="#f28b82" \/>/g, '<img src={TEAMS.RCB.logoUrl} style={{ width:64, height:64, objectFit:"contain" }} alt="RCB" />');

// Result check marks
content = content.replace(/\{pct\}% ✓ right/g, '{pct}% <Check size={12} style={{ display:"inline", verticalAlign:"middle", margin:"0 2px" }} /> right');
content = content.replace(/⚡ Round Result/g, '<Zap size={12} style={{ display:"inline", marginRight: 4 }} /> Round Result');
content = content.replace(/✓ You nailed it!/g, '<Check size={14} style={{ display:"inline", verticalAlign:"middle", marginRight: 4 }} /> You nailed it!');
content = content.replace(/⚡ Reaction War/g, '<Activity size={12} style={{ display:"inline", marginRight: 4 }} /> Reaction War');
content = content.replace(/✓ \{t\.a\}/g, '<Check size={12} style={{ display:"inline", marginRight: 4 }} /> {t.a}');

// AI texts
content = content.replace(/<div style=\{\{ fontSize:22, animation:'float 2s ease-in-out infinite', position:'relative' \}\}>⚡<\/div>/g, '<div style={{ animation:"float 2s ease-in-out infinite", position:"relative", color:"#8ab4f8" }}><Zap size={28} /></div>');
content = content.replace(/✦ AI Generating Battle Art\.\.\./g, '<Sparkles size={12} style={{ display:"inline", marginRight:4 }} /> AI Generating Battle Art...');
content = content.replace(/✦ AI Generated/g, '<Sparkles size={10} style={{ display:"inline", marginRight:4 }} /> AI Generated');
content = content.replace(/✦ AI generating question\.\.\./g, '<Sparkles size={12} style={{ display:"inline", marginRight:4 }} /> AI generating question...');

// Save button
content = content.replace(/📸 Save/g, '<Download size={14} style={{ display:"inline", marginRight: 4 }} /> Save');

// User Team icon in header
content = content.replace(/\{userTeam==='CSK'\?'🦁':'🔴'\}/g, "{userTeam==='CSK'? <img src={TEAMS.CSK.logoUrl} style={{ width:16, height:16, objectFit:'contain' }} alt='CSK'/> : <img src={TEAMS.RCB.logoUrl} style={{ width:16, height:16, objectFit:'contain' }} alt='RCB'/>}");

// Over indicator
content = content.replace(/⚡ Over \{match\.over\}/g, '<Zap size={12} style={{ display:"inline", marginRight: 4 }} /> Over {match.over}');

// Match in progress icon
content = content.replace(/<div style=\{\{ fontSize:28, marginBottom:10 \}\}>🏏<\/div>/g, '<div style={{ marginBottom:10, color:"#9aa0a6" }}><Activity size={28} /></div>');

fs.writeFileSync(path, content, 'utf8');
console.log('Replaced successfully');
