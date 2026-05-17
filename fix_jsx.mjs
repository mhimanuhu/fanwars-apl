import fs from 'fs';
const path = './src/screens/BattleScreen.jsx';
let content = fs.readFileSync(path, 'utf8');

content = content.replace(
  /\{cskPct > 15 \? `.*?alt="CSK" \/> CSK \$\{cskPct\}%` : ''\}/g,
  "{cskPct > 15 ? <span style={{ display:'flex', alignItems:'center', gap:4 }}><img src={TEAMS.CSK.logoUrl} style={{ width:12, height:12, objectFit:'contain' }} alt='CSK' /> CSK {cskPct}%</span> : null}"
);

content = content.replace(
  /\{rcbPct > 15 \? `\$\{rcbPct\}% RCB .*?alt="RCB" \/>` : ''\}/g,
  "{rcbPct > 15 ? <span style={{ display:'flex', alignItems:'center', gap:4 }}>{rcbPct}% RCB <img src={TEAMS.RCB.logoUrl} style={{ width:12, height:12, objectFit:'contain' }} alt='RCB' /></span> : null}"
);

content = content.replace(
  /<ResultBar pct=\{acc\.cskRightPct\} label="<img.*?alt="CSK" \/> CSK Fans" color="#fdd663" \/>/g,
  "<ResultBar pct={acc.cskRightPct} label={<span style={{ display:'flex', alignItems:'center', gap:4 }}><img src={TEAMS.CSK.logoUrl} style={{ width:12, height:12, objectFit:'contain' }} alt='CSK' /> CSK Fans</span>} color='#fdd663' />"
);

content = content.replace(
  /<ResultBar pct=\{acc\.rcbRightPct\} label="<img.*?alt="RCB" \/> RCB Fans" color="#f28b82" \/>/g,
  "<ResultBar pct={acc.rcbRightPct} label={<span style={{ display:'flex', alignItems:'center', gap:4 }}><img src={TEAMS.RCB.logoUrl} style={{ width:12, height:12, objectFit:'contain' }} alt='RCB' /> RCB Fans</span>} color='#f28b82' />"
);

fs.writeFileSync(path, content, 'utf8');
console.log('Fixed JSX');
