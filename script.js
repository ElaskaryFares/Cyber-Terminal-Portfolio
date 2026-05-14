/* ═══════════════════════════════════════════════
   HACKER TERMINAL PORTFOLIO
   Author: Fares | Version: 4.2.0
   ═══════════════════════════════════════════════ */

// ── State
const state = {
  muted: true,
  history: [],
  historyIndex: -1,
  booted: false,
  fps: 60,
  frameCount: 0,
  lastFpsTime: performance.now(),
  cpu: 0, ram: 0, net: 0,
  konamiProgress: 0,
  matrixActive: false
};

const KONAMI = [38,38,40,40,37,39,37,39,66,65];

// ── All commands
const COMMANDS = [
  'help','about','skills','projects','contact','resume','socials',
  'clear','whoami','education','experience','stack','github',
  'achievements','certificates','hireme','matrix','hack','system',
  'exit','sudo','ls','pwd','neofetch','banner','secret','lore'
];

// ── Cursor
const cursor     = document.getElementById('cursor');
const cursorTrail= document.getElementById('cursor-trail');
let mouseX=0, mouseY=0, trailX=0, trailY=0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX; mouseY = e.clientY;
  cursor.style.left = mouseX+'px';
  cursor.style.top  = mouseY+'px';
});

(function animTrail() {
  trailX += (mouseX - trailX) * 0.15;
  trailY += (mouseY - trailY) * 0.15;
  cursorTrail.style.left = trailX+'px';
  cursorTrail.style.top  = trailY+'px';
  requestAnimationFrame(animTrail);
})();

// ── Noise canvas
(function initNoise() {
  const c = document.getElementById('noise');
  const ctx = c.getContext('2d');
  function drawNoise() {
    const img = ctx.createImageData(200,200);
    for(let i=0;i<img.data.length;i+=4) {
      const v = Math.random()*255|0;
      img.data[i]=img.data[i+1]=img.data[i+2]=v;
      img.data[i+3]=255;
    }
    ctx.putImageData(img,0,0);
    c.style.backgroundImage = `url(${c.toDataURL()})`;
  }
  drawNoise();
  setInterval(drawNoise, 100);
  c.style.width='100%'; c.style.height='100%';
  c.style.backgroundSize='200px 200px';
})();

// ── Matrix rain (background)
const matrixCanvas = document.getElementById('matrixCanvas');
const mCtx = matrixCanvas.getContext('2d');
let matrixCols=[], matrixDrops=[];

function initMatrix() {
  matrixCanvas.width  = window.innerWidth;
  matrixCanvas.height = window.innerHeight;
  const colW = 16;
  const cols = Math.floor(matrixCanvas.width / colW);
  matrixDrops = Array(cols).fill(1);
}

function drawMatrix() {
  mCtx.fillStyle = 'rgba(0,0,0,0.05)';
  mCtx.fillRect(0,0,matrixCanvas.width,matrixCanvas.height);
  mCtx.fillStyle = '#00ff88';
  mCtx.font = '14px Share Tech Mono';
  const chars = 'ｦｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃ0123456789ABCDEF<>{}[]/\\|';
  for(let i=0;i<matrixDrops.length;i++) {
    const c = chars[Math.floor(Math.random()*chars.length)];
    const x = i*16, y = matrixDrops[i]*16;
    mCtx.globalAlpha = Math.random()*0.5+0.3;
    mCtx.fillText(c, x, y);
    mCtx.globalAlpha = 1;
    if(y > matrixCanvas.height && Math.random()>0.975) matrixDrops[i]=0;
    matrixDrops[i]++;
  }
}

// ── Particles
const pCanvas = document.getElementById('particlesCanvas');
const pCtx = pCanvas.getContext('2d');
let particles = [];

function initParticles() {
  pCanvas.width  = window.innerWidth;
  pCanvas.height = window.innerHeight;
  particles = Array.from({length:60}, () => ({
    x: Math.random()*pCanvas.width,
    y: Math.random()*pCanvas.height,
    vx: (Math.random()-0.5)*0.4,
    vy: (Math.random()-0.5)*0.4,
    r: Math.random()*2+0.5,
    alpha: Math.random()*0.5+0.1
  }));
}

function drawParticles() {
  pCtx.clearRect(0,0,pCanvas.width,pCanvas.height);
  particles.forEach(p => {
    p.x += p.vx; p.y += p.vy;
    if(p.x<0) p.x=pCanvas.width;
    if(p.x>pCanvas.width) p.x=0;
    if(p.y<0) p.y=pCanvas.height;
    if(p.y>pCanvas.height) p.y=0;
    pCtx.beginPath();
    pCtx.arc(p.x,p.y,p.r,0,Math.PI*2);
    pCtx.fillStyle = `rgba(0,255,136,${p.alpha})`;
    pCtx.fill();
  });
  // Connect nearby
  particles.forEach((a,i) => {
    particles.slice(i+1).forEach(b => {
      const d = Math.hypot(a.x-b.x, a.y-b.y);
      if(d<100) {
        pCtx.beginPath();
        pCtx.moveTo(a.x,a.y);
        pCtx.lineTo(b.x,b.y);
        pCtx.strokeStyle = `rgba(0,255,136,${0.05*(1-d/100)})`;
        pCtx.lineWidth = 0.5;
        pCtx.stroke();
      }
    });
  });
}

// ── Animation loop
let lastFull = 0;
function mainLoop(ts) {
  state.frameCount++;
  if(ts - state.lastFpsTime >= 1000) {
    state.fps = state.frameCount;
    state.frameCount = 0;
    state.lastFpsTime = ts;
    document.getElementById('hudFps').textContent = state.fps;
  }
  drawMatrix();
  drawParticles();
  requestAnimationFrame(mainLoop);
}

window.addEventListener('resize', () => { initMatrix(); initParticles(); });

// ── HUD clock & stats
function updateHUD() {
  const now = new Date();
  document.getElementById('hudTime').textContent =
    now.toTimeString().slice(0,8);

  state.cpu = Math.min(100, state.cpu + (Math.random()*10-5));
  if(state.cpu<10) state.cpu=10;
  if(state.cpu>90) state.cpu=80;
  state.ram = Math.min(100, state.ram + (Math.random()*6-3));
  if(state.ram<40) state.ram=40;
  if(state.ram>85) state.ram=80;
  state.net = Math.max(0, state.net + (Math.random()*50-25));
  if(state.net>999) state.net=500;

  const cpu = Math.round(state.cpu), ram = Math.round(state.ram);
  document.getElementById('hudCpu').textContent = cpu;
  document.getElementById('hudRam').textContent = ram;
  document.getElementById('sbCpu').textContent   = cpu+'%';
  document.getElementById('sbCpuBar').style.width = cpu+'%';
  document.getElementById('sbRam').textContent   = ram+'%';
  document.getElementById('sbRamBar').style.width = ram+'%';
  document.getElementById('sbNet').textContent   = Math.round(state.net)+' KB/s';
}

// ── BOOT sequence
const bootLines = [
  {txt:'BIOS v4.2.0 initialized...', cls:'boot-info', delay:0},
  {txt:'Loading kernel modules...', cls:'', delay:300},
  {txt:'[  OK  ] Mounting /dev/darknet', cls:'boot-ok', delay:600},
  {txt:'[  OK  ] Starting firewall daemon', cls:'boot-ok', delay:900},
  {txt:'[ WARN ] Anonymous session detected', cls:'boot-warn', delay:1200},
  {txt:'Initializing secure environment...', cls:'boot-info', delay:1500},
  {txt:'Connecting to darknet node 7f:a3:9b:2d:e1:88...', cls:'', delay:1800},
  {txt:'[  OK  ] TOR relay established', cls:'boot-ok', delay:2100},
  {txt:'Encrypting session AES-256-GCM...', cls:'boot-info', delay:2400},
  {txt:'[  OK  ] Session encrypted', cls:'boot-ok', delay:2700},
  {txt:'Running system diagnostics...', cls:'', delay:3000},
  {txt:'[  OK  ] Memory integrity: PASSED', cls:'boot-ok', delay:3200},
  {txt:'[  OK  ] CPU: Intel Core i9-13900K @ 5.8GHz', cls:'boot-ok', delay:3400},
  {txt:' ', cls:'', delay:3600},
  {txt:'ACCESS GRANTED.', cls:'boot-ok', delay:3700},
  {txt:'Welcome back, Fares.', cls:'boot-info', delay:3900},
];

async function runBoot() {
  const log = document.getElementById('bootLog');
  const bar = document.getElementById('bootBarFill');

  initMatrix(); initParticles();
  requestAnimationFrame(mainLoop);

  for(let i=0; i<bootLines.length; i++) {
    await sleep(bootLines[i].delay - (i>0?bootLines[i-1].delay:0));
    const d = document.createElement('div');
    d.className = 'boot-line ' + bootLines[i].cls;
    d.style.animationDelay = '0s';
    d.textContent = bootLines[i].txt;
    log.appendChild(d);
    bar.style.width = ((i+1)/bootLines.length*100)+'%';
    playBeep();
  }

  await sleep(600);
  bar.style.width = '100%';
  await sleep(500);

  // Transition
  document.getElementById('bootScreen').style.transition = 'opacity 0.8s ease';
  document.getElementById('bootScreen').style.opacity = '0';
  await sleep(800);
  document.getElementById('bootScreen').style.display = 'none';

  const term = document.getElementById('mainTerminal');
  term.style.display = 'flex';
  term.style.opacity = '0';
  term.style.transition = 'opacity 0.6s ease';
  await sleep(50);
  term.style.opacity = '1';

  state.booted = true;
  setInterval(updateHUD, 1000);

  // Welcome
  await sleep(300);
  printWelcome();
  focusInput();
}

function printWelcome() {
  printLines([
    {html:`<pre class="ascii-art">
 ███████╗ █████╗ ██████╗ ███████╗███████╗
 ██╔════╝██╔══██╗██╔══██╗██╔════╝██╔════╝
 █████╗  ███████║██████╔╝█████╗  ███████╗
 ██╔══╝  ██╔══██║██╔══██╗██╔══╝  ╚════██║
 ██║     ██║  ██║██║  ██║███████╗███████║
 ╚═╝     ╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝╚══════╝</pre>`},
    {html:`<span class="out-dim">// Full-Stack Developer & Creative Coder</span>`},
    {html:`<span class="out-dim">// Type <span class="out-green">help</span> to see available commands</span>`},
    {html:`<span class="out-dim">// Session: <span class="out-cyan">ENCRYPTED</span> | Node: <span class="out-green">ACTIVE</span> | User: <span class="out-orange">fares</span></span>`},
    {html:`&nbsp;`},
  ]);
}

// ── Terminal output
const outputEl = document.getElementById('terminalOutput');

function printLines(lines) {
  lines.forEach((l, i) => {
    setTimeout(() => {
      const d = document.createElement('div');
      d.className = 'output-line';
      if(l.html) d.innerHTML = l.html;
      else d.textContent = l.text || '';
      outputEl.appendChild(d);
      outputEl.scrollTop = outputEl.scrollHeight;
    }, i*30);
  });
}

function printPromptLine(cmd) {
  const d = document.createElement('div');
  d.className = 'output-line prompt-line';
  d.innerHTML = `<span class="prompt-user">fares</span><span class="prompt-at">@</span><span class="prompt-host">darknet</span><span style="color:var(--dim-green)">:</span><span class="prompt-dir">~</span><span class="prompt-sym">$</span> <span class="prompt-cmd">${escHtml(cmd)}</span>`;
  outputEl.appendChild(d);
  outputEl.scrollTop = outputEl.scrollHeight;
}

function printError(msg) {
  const d = document.createElement('div');
  d.className = 'output-line';
  d.innerHTML = `<span style="color:var(--red)">bash: ${escHtml(msg)}: command not found</span>`;
  outputEl.appendChild(d);
  outputEl.scrollTop = outputEl.scrollHeight;
}

function printBlock(label, html, delay=50) {
  return new Promise(res => {
    setTimeout(() => {
      const d = document.createElement('div');
      d.className = 'output-line';
      const block = document.createElement('div');
      block.className = 'output-block';
      if(label) block.setAttribute('data-label', label);
      block.innerHTML = html;
      d.appendChild(block);
      outputEl.appendChild(d);
      outputEl.scrollTop = outputEl.scrollHeight;
      res();
    }, delay);
  });
}

// ── Command execution
async function runCommand(input) {
  const raw = input.trim();
  if(!raw) return;

  const cmd = raw.toLowerCase().split(' ')[0];
  const args = raw.slice(cmd.length).trim();

  state.history.unshift(raw);
  state.historyIndex = -1;

  printPromptLine(raw);
  hideSuggestions();
  document.getElementById('terminalInput').value = '';
  playBeep();

  await sleep(80);

  switch(cmd) {
    case 'help':       cmdHelp(); break;
    case 'about':      cmdAbout(); break;
    case 'skills':     cmdSkills(); break;
    case 'projects':   cmdProjects(); break;
    case 'contact':    cmdContact(); break;
    case 'resume':     cmdResume(); break;
    case 'socials':    cmdSocials(); break;
    case 'clear':      outputEl.innerHTML=''; printWelcome(); break;
    case 'whoami':     cmdWhoami(); break;
    case 'education':  cmdEducation(); break;
    case 'experience': cmdExperience(); break;
    case 'stack':      cmdStack(); break;
    case 'github':     cmdGithub(); break;
    case 'achievements': cmdAchievements(); break;
    case 'certificates': cmdCerts(); break;
    case 'hireme':     cmdHireMe(); break;
    case 'matrix':     enterMatrix(); break;
    case 'hack':       cmdHack(); break;
    case 'system':     cmdSystem(); break;
    case 'exit':       cmdExit(); break;
    case 'sudo':       cmdSudo(args); break;
    case 'ls':         cmdLs(); break;
    case 'pwd':        printLines([{html:`<span class="out-green">/home/fares/portfolio</span>`}]); break;
    case 'neofetch':   cmdNeofetch(); break;
    case 'banner':     printWelcome(); break;
    case 'secret':     cmdSecret(); break;
    case 'lore':       cmdLore(); break;
    default:
      if(raw === 'rm -rf /') { cmdSudo('rm -rf /'); break; }
      printError(raw);
  }
}

// ═══════════════ COMMANDS ═══════════════

function cmdHelp() {
  printBlock('HELP', `
    <div class="out-title">AVAILABLE COMMANDS</div>
    <div style="margin-bottom:12px">
      <div class="help-row"><span class="help-cmd">help</span><span class="help-desc">Show this help menu</span></div>
      <div class="help-row"><span class="help-cmd">about</span><span class="help-desc">Developer profile & introduction</span></div>
      <div class="help-row"><span class="help-cmd">skills</span><span class="help-desc">Technical skills & proficiency</span></div>
      <div class="help-row"><span class="help-cmd">projects</span><span class="help-desc">Interactive project explorer</span></div>
      <div class="help-row"><span class="help-cmd">experience</span><span class="help-desc">Work history & timeline</span></div>
      <div class="help-row"><span class="help-cmd">education</span><span class="help-desc">Academic background</span></div>
      <div class="help-row"><span class="help-cmd">stack</span><span class="help-desc">Full technology stack</span></div>
      <div class="help-row"><span class="help-cmd">contact</span><span class="help-desc">Contact terminal form</span></div>
      <div class="help-row"><span class="help-cmd">socials</span><span class="help-desc">Social media links</span></div>
      <div class="help-row"><span class="help-cmd">resume</span><span class="help-desc">View & download CV</span></div>
      <div class="help-row"><span class="help-cmd">github</span><span class="help-desc">GitHub profile</span></div>
      <div class="help-row"><span class="help-cmd">achievements</span><span class="help-desc">Awards & milestones</span></div>
      <div class="help-row"><span class="help-cmd">certificates</span><span class="help-desc">Professional certifications</span></div>
      <div class="help-row"><span class="help-cmd">hireme</span><span class="help-desc">Hire me CTA</span></div>
      <div class="help-row"><span class="help-cmd">whoami</span><span class="help-desc">Identity card output</span></div>
      <div class="help-row"><span class="help-cmd">system</span><span class="help-desc">System diagnostics</span></div>
      <div class="help-row"><span class="help-cmd">matrix</span><span class="help-desc">Enter the matrix</span></div>
      <div class="help-row"><span class="help-cmd">hack</span><span class="help-desc">Initiate hacking sequence</span></div>
      <div class="help-row"><span class="help-cmd">clear</span><span class="help-desc">Clear terminal output</span></div>
      <div class="help-row"><span class="help-cmd">exit</span><span class="help-desc">Exit session</span></div>
    </div>
    <div class="out-dim" style="font-size:11px;">TIP: Use TAB for autocomplete, ↑↓ for history</div>
  `);
}

function cmdAbout() {
  printBlock('ABOUT', `
    <div class="out-title">FARES</div>
    <div class="out-sub">// Full-Stack Developer & Creative Coder</div>
    <div class="out-text" style="margin-bottom:16px;">
      A passionate developer obsessed with building beautiful, high-performance digital experiences.
      I live at the intersection of engineering precision and creative design — crafting everything
      from blazing-fast web apps to cinematic interactive interfaces.
    </div>
    <div class="out-text" style="margin-bottom:16px;">
      <span class="out-cyan">∷ Specialties:</span> React ecosystems, Node.js APIs, UI/UX engineering,
      real-time applications, and pushing the limits of what the browser can do.
    </div>
    <div class="out-text">
      <span class="out-cyan">∷ Philosophy:</span> Code is craft. Every pixel, every function, every interaction
      should feel intentional. I don't just build software — I build <span class="out-green">experiences</span>.
    </div>
    <hr class="divider">
    <div style="display:flex;gap:20px;flex-wrap:wrap;">
      <div><div class="out-dim" style="font-size:10px;margin-bottom:4px;">LOCATION</div><div class="out-green">Cairo, Egypt 🌍</div></div>
      <div><div class="out-dim" style="font-size:10px;margin-bottom:4px;">AVAILABLE</div><div style="color:#00ff88">● Freelance / Full-Time</div></div>
      <div><div class="out-dim" style="font-size:10px;margin-bottom:4px;">LANGUAGES</div><div class="out-text">Arabic, English</div></div>
    </div>
  `);
}

function cmdSkills() {
  const skills = {
    Frontend: [
      {n:'React / Next.js', v:92, t:'frontend'},
      {n:'TypeScript',       v:88, t:'frontend'},
      {n:'HTML5 / CSS3',    v:95, t:'frontend'},
      {n:'Three.js / WebGL', v:75, t:'frontend'},
      {n:'GSAP / Animation', v:82, t:'frontend'},
    ],
    Backend: [
      {n:'Node.js / Express', v:88, t:'backend'},
      {n:'Python / FastAPI',  v:80, t:'backend'},
      {n:'PostgreSQL',        v:78, t:'backend'},
      {n:'MongoDB',           v:82, t:'backend'},
      {n:'Redis',             v:70, t:'backend'},
    ],
    'Tools & DevOps': [
      {n:'Git / GitHub',   v:92, t:'tools'},
      {n:'Docker',         v:76, t:'tools'},
      {n:'Linux / Bash',   v:84, t:'tools'},
      {n:'AWS / Cloud',    v:70, t:'tools'},
      {n:'CI/CD Pipelines',v:72, t:'tools'},
    ],
    Security: [
      {n:'Penetration Testing', v:68, t:'cyber'},
      {n:'OWASP / Sec Audit',   v:72, t:'cyber'},
      {n:'Cryptography',        v:65, t:'cyber'},
      {n:'Network Analysis',    v:60, t:'cyber'},
    ],
  };

  let html = `<div class="out-title">SKILLS MATRIX</div>`;
  Object.entries(skills).forEach(([cat, list]) => {
    html += `<div class="out-cyan" style="font-size:11px;letter-spacing:2px;margin:14px 0 10px;">// ${cat}</div>`;
    list.forEach(s => {
      html += `<div class="skill-row">
        <div class="skill-name">${s.n}</div>
        <div class="skill-track"><div class="skill-fill ${s.t}" data-pct="${s.v}"></div></div>
        <div class="skill-pct">${s.v}%</div>
      </div>`;
    });
  });

  printBlock('SKILLS', html).then(() => {
    document.querySelectorAll('.skill-fill[data-pct]').forEach(el => {
      setTimeout(() => { el.style.width = el.dataset.pct + '%'; }, 100);
    });
  });
}

function cmdProjects() {
  const projects = [
    {
      tag:'WEB APP', name:'CyberShop',
      desc:'Full-stack e-commerce platform with real-time inventory, AI recommendations, and payment gateway integration.',
      tech:['React','Node.js','MongoDB','Stripe','Redis'],
      demo:'#', gh:'#'
    },
    {
      tag:'API', name:'NeuralAPI',
      desc:'REST & GraphQL API framework with automatic documentation, rate limiting, and JWT auth out of the box.',
      tech:['Express','TypeScript','PostgreSQL','GraphQL','Docker'],
      demo:'#', gh:'#'
    },
    {
      tag:'CREATIVE', name:'PortalUI',
      desc:'Open-source UI component library with 80+ components, dark mode, animations, and full accessibility.',
      tech:['React','GSAP','CSS','Storybook','npm'],
      demo:'#', gh:'#'
    },
    {
      tag:'GAME', name:'HexStrategy',
      desc:'Browser-based strategy game built with Three.js featuring procedural terrain, pathfinding AI, and multiplayer.',
      tech:['Three.js','WebGL','Socket.io','Node.js'],
      demo:'#', gh:'#'
    },
    {
      tag:'TOOL', name:'DevDash',
      desc:'Developer productivity dashboard aggregating GitHub activity, deployments, metrics, and code health in one view.',
      tech:['Next.js','GitHub API','Chart.js','Prisma'],
      demo:'#', gh:'#'
    },
    {
      tag:'AI', name:'CodeSage',
      desc:'AI-powered code review tool that analyzes PRs for bugs, security issues, and style consistency.',
      tech:['Python','OpenAI','FastAPI','React','Docker'],
      demo:'#', gh:'#'
    },
  ];

  let html = `<div class="out-title">PROJECT EXPLORER</div><div class="project-grid">`;
  projects.forEach(p => {
    const tech = p.tech.map(t=>`<span class="tech-badge">${t}</span>`).join('');
    html += `<div class="project-card">
      <div class="project-tag">${p.tag}</div>
      <div class="project-name">${p.name}</div>
      <div class="project-desc">${p.desc}</div>
      <div class="project-tech">${tech}</div>
      <div class="project-links">
        <a href="${p.demo}" class="proj-btn live" target="_blank">▶ DEMO</a>
        <a href="${p.gh}" class="proj-btn" target="_blank">⌥ GITHUB</a>
      </div>
    </div>`;
  });
  html += `</div>`;
  printBlock('PROJECTS', html);
}

function cmdContact() {
  printBlock('CONTACT', `
    <div class="out-title">CONTACT TERMINAL</div>
    <div class="out-sub" style="margin-bottom:20px;">// Send a secure message</div>
    <div class="contact-field">
      <div class="contact-label">// NAME</div>
      <input class="contact-input" id="cName" type="text" placeholder="Your name...">
    </div>
    <div class="contact-field">
      <div class="contact-label">// EMAIL</div>
      <input class="contact-input" id="cEmail" type="email" placeholder="your@email.com">
    </div>
    <div class="contact-field">
      <div class="contact-label">// MESSAGE</div>
      <textarea class="contact-input textarea" id="cMsg" placeholder="Your message..."></textarea>
    </div>
    <button class="send-btn" onclick="sendContact()">[ TRANSMIT MESSAGE ]</button>
    <div id="contactStatus" style="margin-top:10px;font-size:12px;"></div>
  `);
}

window.sendContact = async function() {
  const name  = document.getElementById('cName')?.value;
  const email = document.getElementById('cEmail')?.value;
  const msg   = document.getElementById('cMsg')?.value;
  const status= document.getElementById('contactStatus');
  if(!name||!email||!msg) { status.innerHTML='<span class="out-red">// ERROR: All fields required</span>'; return; }
  status.innerHTML='<span class="out-dim">// Encrypting message...</span>';
  await sleep(600);
  status.innerHTML='<span class="out-dim">// Transmitting to server...</span>';
  await sleep(800);
  status.innerHTML='<span class="out-green">// MESSAGE TRANSMITTED SUCCESSFULLY ✓</span>';
};

function cmdResume() {
  printBlock('RESUME', `
    <div class="out-title">CURRICULUM VITAE</div>
    <div class="out-sub">// Fares — Full-Stack Developer</div>
    <div class="out-text" style="margin-bottom:16px;">
      PDF resume available for download. Includes detailed work history, project portfolio,
      skills matrix, and references.
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      <a href="#" class="proj-btn live" target="_blank">⬇ DOWNLOAD CV (PDF)</a>
      <a href="#" class="proj-btn" target="_blank">👁 VIEW ONLINE</a>
    </div>
    <hr class="divider">
    <div class="out-dim" style="font-size:11px;">Last updated: May 2025 · 2 pages · ATS-optimized</div>
  `);
}

function cmdSocials() {
  printBlock('SOCIALS', `
    <div class="out-title">SOCIAL LINKS</div>
    <div class="social-links">
      <a href="https://github.com" target="_blank" class="social-link">
        <span class="social-icon">⌥</span> GitHub
      </a>
      <a href="https://linkedin.com" target="_blank" class="social-link">
        <span class="social-icon">◈</span> LinkedIn
      </a>
      <a href="https://twitter.com" target="_blank" class="social-link">
        <span class="social-icon">𝕏</span> Twitter/X
      </a>
      <a href="#" class="social-link">
        <span class="social-icon">◉</span> Discord
      </a>
    </div>
  `);
}

function cmdWhoami() {
  printLines([{html:`
    <div class="id-card">
      <div class="id-row"><div class="id-key">NAME</div><div class="id-val out-green">Fares</div></div>
      <div class="id-row"><div class="id-key">ROLE</div><div class="id-val">Full-Stack Developer</div></div>
      <div class="id-row"><div class="id-key">CLEARANCE</div><div class="id-val out-cyan">LEVEL-5 DEVELOPER</div></div>
      <div class="id-row"><div class="id-key">LOCATION</div><div class="id-val">Cairo, Egypt</div></div>
      <div class="id-row"><div class="id-key">NODE ID</div><div class="id-val out-dim">7f:a3:9b:2d:e1:88</div></div>
      <div class="id-row"><div class="id-key">SESSION</div><div class="id-val out-green">● ACTIVE / ENCRYPTED</div></div>
      <div class="id-row"><div class="id-key">THREAT LEVEL</div><div class="id-val out-orange">CREATIVE CHAOS</div></div>
    </div>
  `}]);
}

function cmdEducation() {
  printBlock('EDUCATION', `
    <div class="out-title">ACADEMIC BACKGROUND</div>
    <div class="timeline-item">
      <div class="tl-date">2020 — 2024</div>
      <div class="tl-role">B.Sc. Computer Science</div>
      <div class="tl-company">Cairo University, Faculty of Computers & AI</div>
      <div class="tl-desc">Focus on software engineering, algorithms, data structures, and distributed systems.
      Graduated with honors. Final project: Real-time collaborative code editor with WebSocket and CRDT.</div>
    </div>
    <div class="timeline-item">
      <div class="tl-date">2023</div>
      <div class="tl-role">Full-Stack Web Development Bootcamp</div>
      <div class="tl-company">The Odin Project / freeCodeCamp</div>
      <div class="tl-desc">Intensive self-directed program covering MERN stack, REST APIs, authentication, and deployment.</div>
    </div>
  `);
}

function cmdExperience() {
  printBlock('EXPERIENCE', `
    <div class="out-title">WORK HISTORY</div>
    <div class="timeline-item">
      <div class="tl-date">2024 — PRESENT</div>
      <div class="tl-role">Senior Frontend Developer</div>
      <div class="tl-company">TechNova Solutions — Cairo, Egypt</div>
      <div class="tl-desc">Leading frontend architecture for SaaS platform serving 50K+ users.
      Built component library, improved Lighthouse score from 62 to 98, reduced bundle size by 40%.</div>
    </div>
    <div class="timeline-item">
      <div class="tl-date">2022 — 2024</div>
      <div class="tl-role">Full-Stack Developer</div>
      <div class="tl-company">Freelance / Remote</div>
      <div class="tl-desc">Delivered 15+ projects for international clients including e-commerce platforms,
      SaaS dashboards, mobile APIs, and creative agency websites.</div>
    </div>
    <div class="timeline-item">
      <div class="tl-date">2021 — 2022</div>
      <div class="tl-role">Junior Web Developer</div>
      <div class="tl-company">StartupHub Cairo</div>
      <div class="tl-desc">React and Node.js development for fintech startup.
      Implemented real-time payment tracking dashboard and bank API integrations.</div>
    </div>
  `);
}

function cmdStack() {
  printBlock('STACK', `
    <div class="out-title">TECHNOLOGY STACK</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-top:10px;">
      ${[
        ['FRONTEND','React, Next.js, TypeScript, Tailwind, GSAP, Three.js, Vite'],
        ['BACKEND','Node.js, Express, FastAPI, Python, GraphQL, REST'],
        ['DATABASE','PostgreSQL, MongoDB, Redis, Prisma, Mongoose'],
        ['DEVOPS','Docker, GitHub Actions, AWS, Vercel, Nginx, Linux'],
        ['TOOLS','Git, Figma, Postman, VS Code, Vim, tmux'],
        ['TESTING','Jest, Cypress, Playwright, Vitest, RTL'],
      ].map(([cat,list]) => `
        <div style="border:1px solid var(--border);padding:12px;background:var(--panel);">
          <div style="font-size:9px;letter-spacing:2px;color:var(--dim-green);margin-bottom:8px;">${cat}</div>
          <div style="font-size:11px;color:var(--text);line-height:1.8;">${list}</div>
        </div>
      `).join('')}
    </div>
  `);
}

function cmdGithub() {
  printBlock('GITHUB', `
    <div class="out-title">GITHUB PROFILE</div>
    <div class="out-sub">// github.com/fares</div>
    <div style="display:flex;gap:16px;margin:16px 0;flex-wrap:wrap;">
      ${[['Repos','42'],['Stars','187'],['Followers','340'],['Contributions','1,842']].map(([k,v])=>`
        <div style="text-align:center;border:1px solid var(--border);padding:12px 20px;">
          <div style="font-family:'Orbitron',monospace;font-size:22px;color:var(--green);text-shadow:var(--glow);">${v}</div>
          <div style="font-size:10px;color:var(--dim-green);margin-top:4px;">${k}</div>
        </div>
      `).join('')}
    </div>
    <a href="https://github.com" target="_blank" class="proj-btn live">→ VISIT GITHUB</a>
  `);
}

function cmdAchievements() {
  const items = [
    {icon:'🏆', title:'Hackathon Winner', desc:'1st place — Cairo Tech Hackathon 2023, AI category'},
    {icon:'⭐', title:'Open Source Contributor', desc:'Merged PRs into 5 major open source projects (10K+ stars)'},
    {icon:'📈', title:'Performance Champion', desc:'Reduced client app load time by 65% through code splitting & caching'},
    {icon:'🚀', title:'Product Launch', desc:'Launched SaaS product to 10K users in first month'},
    {icon:'🎓', title:'Top Graduate', desc:'Ranked top 5% in Computer Science cohort, 2024'},
    {icon:'🔐', title:'Security Researcher', desc:'Reported 3 CVEs responsibly disclosed to major platforms'},
  ];
  let html = `<div class="out-title">ACHIEVEMENTS</div>`;
  items.forEach(a => {
    html += `<div style="display:flex;gap:14px;margin-bottom:14px;padding:10px;border:1px solid rgba(0,255,136,0.08);border-radius:2px;">
      <div style="font-size:22px;flex-shrink:0;">${a.icon}</div>
      <div>
        <div style="color:var(--green);font-size:13px;margin-bottom:4px;">${a.title}</div>
        <div style="color:var(--dim-green);font-size:12px;">${a.desc}</div>
      </div>
    </div>`;
  });
  printBlock('ACHIEVEMENTS', html);
}

function cmdCerts() {
  const certs = [
    {name:'AWS Certified Developer',          issuer:'Amazon Web Services',   year:'2024', status:'ACTIVE'},
    {name:'Meta Front-End Developer',          issuer:'Meta / Coursera',       year:'2023', status:'ACTIVE'},
    {name:'Google UX Design Certificate',      issuer:'Google / Coursera',     year:'2023', status:'ACTIVE'},
    {name:'Certified Ethical Hacker (CEH)',    issuer:'EC-Council',            year:'2024', status:'ACTIVE'},
    {name:'Node.js Application Developer',     issuer:'OpenJS Foundation',     year:'2023', status:'ACTIVE'},
  ];
  let html = `<div class="out-title">CERTIFICATIONS</div>`;
  certs.forEach(c => {
    html += `<div style="display:flex;align-items:center;gap:16px;margin-bottom:10px;padding:10px 14px;border:1px solid var(--border);background:var(--panel);">
      <div style="color:var(--green);font-size:20px;">◉</div>
      <div style="flex:1;">
        <div style="color:var(--text);font-size:13px;">${c.name}</div>
        <div style="color:var(--dim-green);font-size:11px;">${c.issuer} · ${c.year}</div>
      </div>
      <div style="font-size:10px;letter-spacing:2px;padding:3px 10px;border:1px solid rgba(0,255,136,0.3);color:var(--green);">${c.status}</div>
    </div>`;
  });
  printBlock('CERTS', html);
}

function cmdHireMe() {
  printBlock('HIRE ME', `
    <div class="out-title">OPEN TO OPPORTUNITIES</div>
    <div class="out-text" style="margin:16px 0;line-height:2;">
      I'm currently available for <span class="out-green">full-time positions</span>,
      <span class="out-cyan">freelance projects</span>, and
      <span class="out-orange">consulting engagements</span>.
      <br><br>
      Whether you need a <strong>frontend architect</strong>, a <strong>full-stack engineer</strong>,
      or a <strong>creative developer</strong> who can turn your wildest UI idea into reality —
      I'm your person.
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      <a href="mailto:fares@dev.io" class="send-btn" style="text-decoration:none;">[ EMAIL ME ]</a>
      <a href="#" onclick="runCommand('contact')" class="proj-btn live">[ CONTACT FORM ]</a>
      <a href="#" onclick="runCommand('resume')" class="proj-btn">[ VIEW RESUME ]</a>
    </div>
    <hr class="divider">
    <div class="out-dim" style="font-size:11px;">Response time: &lt; 24 hours · Time zone: UTC+2 · Remote-friendly</div>
  `);
}

async function cmdHack() {
  const lines = [
    '<span class="out-red">INITIATING INTRUSION SEQUENCE...</span>',
    '<span class="out-dim">Scanning target network 192.168.0.0/24...</span>',
    '<span class="out-dim">Found 247 active hosts.</span>',
    '<span class="out-orange">Running port scan...</span>',
    '<span class="out-dim">Port 22 (SSH)   : OPEN</span>',
    '<span class="out-dim">Port 80 (HTTP)  : OPEN</span>',
    '<span class="out-dim">Port 443 (HTTPS): OPEN</span>',
    '<span class="out-dim">Port 3306 (MySQL): FILTERED</span>',
    '<span class="out-orange">Attempting authentication bypass...</span>',
    '<span class="out-dim">Trying wordlist: rockyou.txt [148 KB]</span>',
    '<span class="out-dim">Progress: ▓▓▓▓▓▓▓▓░░ 78% — 18,432 attempts</span>',
    '<span class="out-green">PASSWORD CRACKED: ******* [4.7 seconds]</span>',
    '<span class="out-red">Uploading payload...</span>',
    '<span class="out-dim">Establishing reverse shell...</span>',
    '<span class="out-green">SHELL OBTAINED: root@target:~#</span>',
    '<span class="out-orange">Exfiltrating data...</span>',
    '<span class="out-dim">Files encrypted. Ransom note deployed.</span>',
    '<span class="out-green">HACK COMPLETE. ACCESS GRANTED.</span>',
    '<span class="out-dim" style="font-size:10px;">[DISCLAIMER: This is purely fictional. Unauthorized access is illegal.]</span>',
  ];

  for(let l of lines) {
    await sleep(220);
    printLines([{html:l}]);
    playBeep();
  }
}

function cmdSystem() {
  const uptime = Math.floor((Date.now() - performance.timeOrigin) / 1000);
  const hh = String(Math.floor(uptime/3600)).padStart(2,'0');
  const mm = String(Math.floor((uptime%3600)/60)).padStart(2,'0');
  const ss = String(uptime%60).padStart(2,'0');

  printBlock('SYSTEM', `
    <div class="out-title">SYSTEM DIAGNOSTICS</div>
    <div class="sys-grid">
      <div class="sys-card">
        <div class="sys-label">CPU USAGE</div>
        <div class="sys-value">${Math.round(state.cpu)}<span class="sys-unit">%</span></div>
        <div style="margin-top:8px;height:3px;background:rgba(0,255,136,0.1);border-radius:1px;overflow:hidden;">
          <div style="height:100%;width:${Math.round(state.cpu)}%;background:var(--green);box-shadow:0 0 6px var(--green);"></div>
        </div>
      </div>
      <div class="sys-card">
        <div class="sys-label">MEMORY</div>
        <div class="sys-value">${Math.round(state.ram)}<span class="sys-unit">%</span></div>
        <div style="margin-top:8px;height:3px;background:rgba(0,255,136,0.1);border-radius:1px;overflow:hidden;">
          <div style="height:100%;width:${Math.round(state.ram)}%;background:var(--cyan);box-shadow:0 0 6px var(--cyan);"></div>
        </div>
      </div>
      <div class="sys-card">
        <div class="sys-label">UPTIME</div>
        <div class="sys-value" style="font-size:18px;">${hh}:${mm}:${ss}</div>
      </div>
      <div class="sys-card">
        <div class="sys-label">FRAME RATE</div>
        <div class="sys-value">${state.fps}<span class="sys-unit"> fps</span></div>
      </div>
      <div class="sys-card">
        <div class="sys-label">NETWORK I/O</div>
        <div class="sys-value" style="font-size:16px;">${Math.round(state.net)}<span class="sys-unit"> KB/s</span></div>
      </div>
      <div class="sys-card">
        <div class="sys-label">SESSION STATUS</div>
        <div class="sys-value" style="font-size:14px;color:var(--green);">SECURE</div>
        <div style="font-size:10px;color:var(--dim-green);margin-top:4px;">AES-256-GCM</div>
      </div>
    </div>
    <hr class="divider">
    <div class="out-dim" style="font-size:11px;">Platform: Linux x86_64 | Node: 7f:a3:9b | Kernel: 6.8.0-darknet</div>
  `);
}

async function cmdExit() {
  printLines([
    {html:`<span class="out-dim">Closing secure session...</span>`},
    {html:`<span class="out-dim">Flushing memory buffers...</span>`},
  ]);
  await sleep(800);
  printLines([{html:`<span class="out-green">Session terminated. Goodbye, Fares.</span>`}]);
  await sleep(1000);
  document.getElementById('mainTerminal').style.transition='opacity 1.5s ease';
  document.getElementById('mainTerminal').style.opacity='0';
  await sleep(1500);
  document.getElementById('mainTerminal').innerHTML = `
    <div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;">
      <div style="text-align:center;">
        <div style="font-family:'Orbitron',monospace;font-size:32px;color:var(--green);text-shadow:var(--glow);letter-spacing:6px;">SESSION ENDED</div>
        <div style="color:var(--dim-green);margin-top:12px;font-size:13px;">Reload to reconnect.</div>
      </div>
    </div>`;
  document.getElementById('mainTerminal').style.opacity='1';
}

function cmdSudo(args) {
  if(args.includes('rm -rf')) {
    fakeDelete();
  } else {
    printLines([{html:`<span class="out-red">sudo: Access denied. This incident will be reported.</span>`}]);
  }
}

async function fakeDelete() {
  const files = ['/etc/passwd','/var/log/syslog','/home/fares/.bashrc','/usr/bin/python3','/boot/grub.cfg'];
  for(let f of files) {
    await sleep(150);
    printLines([{html:`<span class="out-red">rm: removing '${f}'...</span>`}]);
  }
  await sleep(300);
  printLines([{html:`<span class="out-red">KERNEL PANIC — not syncing: Attempted to kill init!</span>`}]);
  await sleep(400);
  // screen shake
  document.body.style.animation='none';
  document.body.style.transform='translateX(5px)';
  setTimeout(()=>document.body.style.transform='none',100);
  await sleep(600);
  printLines([{html:`<span class="out-green">Just kidding. This is a portfolio. 😈</span>`}]);
}

function cmdLs() {
  printLines([{html:`
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:4px;font-size:13px;">
      ${['about.md','skills.json','projects/','contact.sh','resume.pdf','socials.txt','experience.log','education.cert','stack.yml','.secrets/','README.md'].map(f=>
        `<span style="color:${f.endsWith('/')?'var(--cyan)':f.startsWith('.')?'var(--orange)':'var(--text)'}">${f}</span>`
      ).join('')}
    </div>
  `}]);
}

function cmdNeofetch() {
  printLines([{html:`
    <div style="display:flex;gap:24px;flex-wrap:wrap;">
      <pre class="ascii-art" style="font-size:9px;">
   ___  
  |   | 
  |   | 
  |___| 
  |   | 
  |___| </pre>
      <div style="font-size:12px;line-height:1.9;">
        <span class="out-green">fares</span><span class="out-dim">@</span><span class="out-green">darknet</span><br>
        <span class="out-dim">OS:</span> <span class="out-text">Linux 6.8.0-darknet x86_64</span><br>
        <span class="out-dim">Shell:</span> <span class="out-text">zsh 5.9</span><br>
        <span class="out-dim">Editor:</span> <span class="out-text">Neovim 0.10</span><br>
        <span class="out-dim">WM:</span> <span class="out-text">i3-gaps</span><br>
        <span class="out-dim">Font:</span> <span class="out-text">JetBrains Mono Nerd</span><br>
        <span class="out-dim">Theme:</span> <span class="out-text">Catppuccin Mocha</span><br>
        <span class="out-dim">CPU:</span> <span class="out-text">Intel Core i9-13900K</span><br>
        <span class="out-dim">RAM:</span> <span class="out-text">32 GB DDR5</span><br>
        <span class="out-dim">Uptime:</span> <span class="out-text">just enough</span>
      </div>
    </div>
  `}]);
}

function cmdSecret() {
  printLines([
    {html:`<span class="out-red">ACCESS RESTRICTED</span>`},
    {html:`<span class="out-dim">Hint: Try the Konami code on your keyboard...</span>`},
    {html:`<span class="out-dim">↑ ↑ ↓ ↓ ← → ← → B A</span>`},
  ]);
}

function cmdLore() {
  printBlock('LORE', `
    <div class="out-title">DEVELOPER LORE</div>
    <div class="out-text" style="line-height:2.2;">
      In the year 2019, a teenager in Cairo discovered that you could make
      things move on screen with a few lines of JavaScript. That was the end of sleep.<br><br>
      <span class="out-dim">// First website:</span> <span class="out-green">A blinking "Hello World" in Comic Sans.</span><br>
      <span class="out-dim">// Current website:</span> <span class="out-cyan">This hacker terminal abomination.</span><br><br>
      The journey from Comic Sans to cyberpunk terminals took approximately
      <span class="out-orange">5 years</span>, <span class="out-orange">∞ Stack Overflow tabs</span>,
      and more coffee than medically advisable.<br><br>
      <span class="out-green">$ echo "The code must go on."</span>
    </div>
  `);
}

// ── Matrix fullscreen
let matrixFullInterval = null;
function enterMatrix() {
  const overlay = document.getElementById('matrixOverlay');
  const canvas  = document.getElementById('matrixFullCanvas');
  overlay.style.display='flex';
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  const cols = Math.floor(canvas.width/14);
  const drops = Array(cols).fill(1);
  const chars='ｦｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃ0123456789ABCDEF<>{}[]/\\|';
  state.matrixActive=true;

  matrixFullInterval = setInterval(()=>{
    ctx.fillStyle='rgba(0,0,0,0.05)';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    drops.forEach((d,i)=>{
      const c=chars[Math.floor(Math.random()*chars.length)];
      ctx.fillStyle=`hsl(${Math.random()*30+140},100%,${Math.random()*30+40}%)`;
      ctx.font='14px Share Tech Mono';
      ctx.fillText(c,i*14,d*14);
      if(d*14>canvas.height&&Math.random()>0.975) drops[i]=0;
      drops[i]++;
    });
  },33);

  printLines([{html:`<span class="out-green">Entering the Matrix... Press [EXIT MATRIX] to return.</span>`}]);
}

window.exitMatrix = function() {
  clearInterval(matrixFullInterval);
  document.getElementById('matrixOverlay').style.display='none';
  state.matrixActive=false;
};

// ── Input handling
const input = document.getElementById('terminalInput');
const suggestionsEl = document.getElementById('suggestions');

input.addEventListener('keydown', e => {
  if(e.key==='Tab') {
    e.preventDefault();
    autocomplete();
    return;
  }
  if(e.key==='Enter') {
    runCommand(input.value);
    return;
  }
  if(e.key==='ArrowUp') {
    e.preventDefault();
    if(state.historyIndex < state.history.length-1) {
      state.historyIndex++;
      input.value = state.history[state.historyIndex] || '';
    }
    return;
  }
  if(e.key==='ArrowDown') {
    e.preventDefault();
    if(state.historyIndex > 0) {
      state.historyIndex--;
      input.value = state.history[state.historyIndex] || '';
    } else {
      state.historyIndex=-1; input.value='';
    }
    return;
  }
  if(e.key==='l' && e.ctrlKey) { e.preventDefault(); outputEl.innerHTML=''; printWelcome(); return; }

  setTimeout(()=>updateSuggestions(input.value), 10);
  playKey();
});

input.addEventListener('input', ()=>updateSuggestions(input.value));

function updateSuggestions(val) {
  if(!val) { hideSuggestions(); return; }
  const matches = COMMANDS.filter(c=>c.startsWith(val.toLowerCase()) && c!==val.toLowerCase());
  if(!matches.length) { hideSuggestions(); return; }
  suggestionsEl.innerHTML = matches.slice(0,5).map(m=>
    `<div class="suggestion-item" onclick="input.value='${m}';hideSuggestions();input.focus();">${m}</div>`
  ).join('');
  const rect = document.getElementById('inputRow').getBoundingClientRect();
  suggestionsEl.style.bottom = (window.innerHeight - rect.top + 4)+'px';
  suggestionsEl.style.left   = '20px';
  suggestionsEl.style.display= 'block';
}

function hideSuggestions() { suggestionsEl.style.display='none'; }

function autocomplete() {
  const val = input.value.toLowerCase();
  const match = COMMANDS.find(c=>c.startsWith(val));
  if(match) { input.value=match; hideSuggestions(); }
}

function focusInput() { input.focus(); }
document.getElementById('mainTerminal').addEventListener('click', ()=>input.focus());

// ── Konami code
document.addEventListener('keydown', e => {
  if(e.keyCode === KONAMI[state.konamiProgress]) {
    state.konamiProgress++;
    if(state.konamiProgress === KONAMI.length) {
      state.konamiProgress=0;
      konamiEasterEgg();
    }
  } else {
    state.konamiProgress=0;
  }
});

async function konamiEasterEgg() {
  printLines([
    {html:`<span class="out-orange">🕹 KONAMI CODE DETECTED</span>`},
    {html:`<span class="out-green">GODMODE ACTIVATED — ALL ACCESS GRANTED</span>`},
    {html:`<span class="out-dim">Secret achievement unlocked: "You know the code"</span>`},
    {html:`<span class="out-cyan">Tip: There's one more secret. Try: sudo rm -rf /</span>`},
  ]);
  document.documentElement.style.filter='hue-rotate(30deg) saturate(1.5)';
  await sleep(2000);
  document.documentElement.style.filter='';
}

// ── Mute
window.toggleMute = function() {
  state.muted = !state.muted;
  document.getElementById('muteBtn').textContent = state.muted ? '🔇 MUTE' : '🔊 SOUND';
};

// ── Sounds
function playBeep() {
  if(state.muted) return;
  try {
    const ctx = new (window.AudioContext||window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.frequency.value=880;
    o.type='square';
    g.gain.setValueAtTime(0.05,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.08);
    o.start(); o.stop(ctx.currentTime+0.08);
  } catch(e){}
}

function playKey() {
  if(state.muted) return;
  try {
    const ctx = new (window.AudioContext||window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.frequency.value=440+Math.random()*220;
    o.type='square';
    g.gain.setValueAtTime(0.02,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.04);
    o.start(); o.stop(ctx.currentTime+0.04);
  } catch(e){}
}

// ── Helpers
function sleep(ms) { return new Promise(r=>setTimeout(r,ms)); }
function escHtml(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// ── Start
runBoot();