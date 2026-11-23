const fs = require('fs');
const path = require('path');

const flagsDir = path.join(__dirname, '..', 'public', 'flags');
if (!fs.existsSync(flagsDir)) {
  fs.mkdirSync(flagsDir, { recursive: true });
}

const flags = {
  in: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="200" fill="#FF9933"/><rect y="200" width="900" height="200" fill="#FFFFFF"/><rect y="400" width="900" height="200" fill="#128807"/><circle cx="450" cy="300" r="65" fill="none" stroke="#000080" stroke-width="12"/><circle cx="450" cy="300" r="16" fill="#000080"/></svg>',
  ae: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600"><rect width="1200" height="200" fill="#00732f"/><rect y="200" width="1200" height="200" fill="#ffffff"/><rect y="400" width="1200" height="200" fill="#000000"/><rect width="300" height="600" fill="#ff0000"/></svg>',
  us: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 7410 3900"><rect width="7410" height="3900" fill="#b22234"/><path d="M0,450H7410M0,1050H7410M0,1650H7410M0,2250H7410M0,2850H7410M0,3450H7410" stroke="#fff" stroke-width="300"/><rect width="2964" height="2100" fill="#3c3b6e"/></svg>',
  gb: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 30"><clipPath id="s"><path d="M0,0 v30 h60 v-30 z"/></clipPath><clipPath id="t"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath><g clip-path="url(#s)"><path d="M0,0 v30 h60 v-30 z" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#t)" stroke="#C8102E" stroke-width="4"/><path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/></g></svg>',
  sg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 96"><rect width="144" height="48" fill="#ED2939"/><rect y="48" width="144" height="48" fill="#FFFFFF"/><circle cx="38" cy="24" r="16" fill="#FFFFFF"/><circle cx="43" cy="24" r="14" fill="#ED2939"/></svg>',
  th: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="600" fill="#A51931"/><rect y="100" width="900" height="400" fill="#F4F5F8"/><rect y="200" width="900" height="200" fill="#2D2A4A"/></svg>',
  my: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 700"><rect width="1400" height="700" fill="#cc0000"/><path d="M0,50H1400M0,150H1400M0,250H1400M0,350H1400M0,450H1400M0,550H1400M0,650H1400" stroke="#fff" stroke-width="50"/><rect width="700" height="400" fill="#000066"/><circle cx="350" cy="200" r="130" fill="#ffcc00"/><circle cx="390" cy="200" r="130" fill="#000066"/></svg>',
  id: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="300" fill="#FF0000"/><rect y="300" width="900" height="300" fill="#FFFFFF"/></svg>',
  sa: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="600" fill="#006C35"/><rect x="250" y="360" width="400" height="20" fill="#FFFFFF"/></svg>',
  qa: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 600"><rect width="1400" height="600" fill="#8D1B3D"/><path d="M0,0H400L500,33.3L400,66.6L500,100L400,133.3L500,166.6L400,200L500,233.3L400,266.6L500,300L400,333.3L500,366.6L400,400L500,433.3L400,466.6L500,500L400,533.3L500,566.6L400,600H0Z" fill="#FFFFFF"/></svg>',
  om: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600"><rect width="1200" height="200" fill="#FFFFFF"/><rect y="200" width="1200" height="200" fill="#C8102E"/><rect y="400" width="1200" height="200" fill="#008000"/><rect width="300" height="600" fill="#C8102E"/></svg>',
  au: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600"><rect width="1200" height="600" fill="#00008B"/><path d="M0,0H600V300H0Z" fill="#012169"/><circle cx="900" cy="150" r="15" fill="#FFFFFF"/><circle cx="1000" cy="240" r="15" fill="#FFFFFF"/><circle cx="900" cy="450" r="15" fill="#FFFFFF"/><circle cx="800" cy="350" r="15" fill="#FFFFFF"/></svg>',
  ca: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600"><rect width="300" height="600" fill="#FF0000"/><rect x="300" width="600" height="600" fill="#FFFFFF"/><rect x="900" width="300" height="600" fill="#FF0000"/><path d="M600,150L630,270L720,240L670,330L750,370L650,400L660,450L600,430L540,450L550,400L450,370L530,330L480,240L570,270Z" fill="#FF0000"/></svg>',
  fr: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="300" height="600" fill="#002654"/><rect x="300" width="300" height="600" fill="#FFFFFF"/><rect x="600" width="300" height="600" fill="#CE1126"/></svg>',
  de: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="200" fill="#000000"/><rect y="200" width="900" height="200" fill="#DD0000"/><rect y="400" width="900" height="200" fill="#FFCE00"/></svg>',
  it: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="300" height="600" fill="#009246"/><rect x="300" width="300" height="600" fill="#FFFFFF"/><rect x="600" width="300" height="600" fill="#CE2B37"/></svg>',
  es: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="150" fill="#AA151B"/><rect y="150" width="900" height="300" fill="#F1BF00"/><rect y="450" width="900" height="150" fill="#AA151B"/></svg>',
  ch: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="#D52B1E"/><rect x="250" y="120" width="100" height="360" fill="#FFFFFF"/><rect x="120" y="250" width="360" height="100" fill="#FFFFFF"/></svg>',
  jp: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="600" fill="#FFFFFF"/><circle cx="450" cy="300" r="180" fill="#BC002D"/></svg>',
  kr: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="600" fill="#FFFFFF"/><circle cx="450" cy="300" r="150" fill="#C60C30"/><path d="M300,300A150,150 0 0,0 600,300A75,75 0 0,1 450,300A75,75 0 0,0 300,300Z" fill="#003478"/></svg>',
  mv: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="600" fill="#D21034"/><rect x="150" y="100" width="600" height="400" fill="#007E3A"/><circle cx="480" cy="300" r="100" fill="#FFFFFF"/><circle cx="520" cy="300" r="100" fill="#007E3A"/></svg>',
  lk: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600"><rect width="1200" height="600" fill="#FFBE29"/><rect x="50" y="50" width="150" height="500" fill="#00534E"/><rect x="220" y="50" width="150" height="500" fill="#EB7400"/><rect x="400" y="50" width="750" height="500" fill="#8D153A"/></svg>',
  np: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 600"><path d="M0,0L400,280H150L450,600H0Z" fill="#DC143C" stroke="#003893" stroke-width="30"/></svg>',
  vn: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="600" fill="#DA251D"/><polygon points="450,120 492,250 626,250 518,330 559,460 450,380 341,460 382,330 274,250 408,250" fill="#FFFF00"/></svg>',
  tr: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="600" fill="#E30A17"/><circle cx="350" cy="300" r="150" fill="#FFFFFF"/><circle cx="388" cy="300" r="120" fill="#E30A17"/><polygon points="500,300 560,320 540,260 580,210 520,230 480,180 480,240 430,270 490,280 490,340" fill="#FFFFFF"/></svg>',
  za: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="300" fill="#E03C31"/><rect y="300" width="900" height="300" fill="#001489"/><path d="M0,0L450,300L0,600Z" fill="#000000"/><path d="M0,0L450,300L900,300L900,200L500,200L300,0Z" fill="#007749"/></svg>',
  nz: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600"><rect width="1200" height="600" fill="#00247D"/><path d="M0,0H600V300H0Z" fill="#012169"/><circle cx="900" cy="150" r="15" fill="#CC142B"/><circle cx="1000" cy="240" r="15" fill="#CC142B"/><circle cx="900" cy="450" r="15" fill="#CC142B"/><circle cx="800" cy="350" r="15" fill="#CC142B"/></svg>',
  nl: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="200" fill="#AE1C28"/><rect y="200" width="900" height="200" fill="#FFFFFF"/><rect y="400" width="900" height="200" fill="#21468B"/></svg>',
  eg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="200" fill="#CE1126"/><rect y="200" width="900" height="200" fill="#FFFFFF"/><rect y="400" width="900" height="200" fill="#000000"/><circle cx="450" cy="300" r="35" fill="#C09A35"/></svg>',
  mu: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="150" fill="#EA2839"/><rect y="150" width="900" height="150" fill="#1A2061"/><rect y="300" width="900" height="150" fill="#FFD700"/><rect y="450" width="900" height="150" fill="#00A551"/></svg>'
};

for (const [iso, svg] of Object.entries(flags)) {
  fs.writeFileSync(path.join(flagsDir, `${iso}.svg`), svg, 'utf8');
}

console.log(`Generated ${Object.keys(flags).length} flag SVGs in ${flagsDir}`);
