/* ═══════════════════════════════════════════════
   AION Premium Case Study — script.js
═══════════════════════════════════════════════ */

/* ── CUSTOM CURSOR ── */
const cursor = document.getElementById('cursor');
const cursorTrail = document.getElementById('cursorTrail');
let mx = -100, my = -100, tx = -100, ty = -100;
document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursor.style.left = mx + 'px'; cursor.style.top = my + 'px';
});
(function trailLoop() {
  tx += (mx - tx) * 0.15; ty += (my - ty) * 0.15;
  cursorTrail.style.left = tx + 'px'; cursorTrail.style.top = ty + 'px';
  requestAnimationFrame(trailLoop);
})();

/* ── SCROLL PROGRESS ── */
const progressBar = document.getElementById('scrollProgress');
window.addEventListener('scroll', () => {
  const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
  progressBar.style.width = pct + '%';
}, { passive: true });

/* ═══════════════════════════════════════════════
   NEURAL NETWORK BACKGROUND CANVAS
═══════════════════════════════════════════════ */
const bgCanvas = document.getElementById('neuralBg');
const bgCtx = bgCanvas.getContext('2d');
let nodes = [], W, H;

function resizeBg() {
  W = bgCanvas.width = window.innerWidth;
  H = bgCanvas.height = window.innerHeight;
}

function initNodes() {
  nodes = [];
  const count = Math.floor((W * H) / 14000);
  for (let i = 0; i < count; i++) {
    nodes.push({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: 1.5 + Math.random() * 2,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.01 + Math.random() * 0.02,
    });
  }
}

let scrollFrac = 0;
window.addEventListener('scroll', () => {
  scrollFrac = window.scrollY / (document.body.scrollHeight - window.innerHeight);
}, { passive: true });

function drawNeural(ts) {
  bgCtx.clearRect(0, 0, W, H);

  // Colour temperature shifts with scroll
  const r = Math.round(0 + scrollFrac * 60);
  const g = Math.round(201 - scrollFrac * 80);
  const b = Math.round(255 - scrollFrac * 120);
  const nodeColor = `rgb(${r},${g},${b})`;

  nodes.forEach(n => {
    n.x += n.vx; n.y += n.vy;
    n.pulse += n.pulseSpeed;
    if (n.x < 0 || n.x > W) n.vx *= -1;
    if (n.y < 0 || n.y > H) n.vy *= -1;

    // connections
    nodes.forEach(m => {
      const dx = n.x - m.x, dy = n.y - m.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 140) {
        bgCtx.beginPath();
        bgCtx.moveTo(n.x, n.y);
        bgCtx.lineTo(m.x, m.y);
        bgCtx.strokeStyle = `rgba(${r},${g},${b},${0.12 * (1 - dist / 140)})`;
        bgCtx.lineWidth = 0.6;
        bgCtx.stroke();
      }
    });
  });

  nodes.forEach(n => {
    const alpha = 0.4 + 0.3 * Math.sin(n.pulse);
    bgCtx.beginPath();
    bgCtx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    bgCtx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
    bgCtx.fill();
  });

  // Animated data-flow particle on random edge
  if (Math.random() < 0.04) {
    const a = nodes[Math.floor(Math.random() * nodes.length)];
    const b2 = nodes[Math.floor(Math.random() * nodes.length)];
    const dx = b2.x - a.x, dy = b2.y - a.y;
    if (Math.sqrt(dx * dx + dy * dy) < 140) {
      const t = (ts * 0.001 % 1);
      bgCtx.beginPath();
      bgCtx.arc(a.x + dx * t, a.y + dy * t, 2.5, 0, Math.PI * 2);
      bgCtx.fillStyle = nodeColor;
      bgCtx.fill();
    }
  }

  requestAnimationFrame(drawNeural);
}

resizeBg(); initNodes(); requestAnimationFrame(drawNeural);
window.addEventListener('resize', () => { resizeBg(); initNodes(); });

/* ── TICK COUNTER ── */
let tickCount = 0;
setInterval(() => {
  tickCount++;
  document.getElementById('navTick').textContent = 'TICK ' + String(tickCount).padStart(6, '0');
}, 80);

/* ═══════════════════════════════════════════════
   HERO TYPEWRITER
═══════════════════════════════════════════════ */
const heroDesc = document.getElementById('heroDesc');
const heroText = "A 100-node sensor network that doesn't just report what's happening — it decides how to change itself to perform better.";
let charIdx = 0;
setTimeout(() => {
  const typeInterval = setInterval(() => {
    heroDesc.textContent = heroText.slice(0, ++charIdx);
    if (charIdx >= heroText.length) clearInterval(typeInterval);
  }, 22);
}, 900);

/* ═══════════════════════════════════════════════
   TITLE SCRAMBLE on load
═══════════════════════════════════════════════ */
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%';
function scrambleText(el, finalText, duration = 900) {
  const dataText = el.getAttribute('data-text') || finalText;
  let frame = 0;
  const totalFrames = duration / 40;
  const interval = setInterval(() => {
    el.textContent = dataText.split('').map((c, i) => {
      if (frame / totalFrames > i / dataText.length) return c;
      return chars[Math.floor(Math.random() * chars.length)];
    }).join('');
    el.setAttribute('data-text', el.textContent);
    if (++frame >= totalFrames) {
      el.textContent = finalText;
      el.setAttribute('data-text', finalText);
      clearInterval(interval);
    }
  }, 40);
}
setTimeout(() => {
  const glitch = document.querySelector('.glitch');
  if (glitch) scrambleText(glitch, 'AION', 1200);
}, 300);

/* ═══════════════════════════════════════════════
   SCROLL REVEAL (IntersectionObserver)
═══════════════════════════════════════════════ */
const revealEls = document.querySelectorAll('.reveal-up, .reveal-card');
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = entry.target.dataset.delay ? parseInt(entry.target.dataset.delay) : 0;
      setTimeout(() => entry.target.classList.add('in'), delay);
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
revealEls.forEach(el => revealObs.observe(el));

/* ═══════════════════════════════════════════════
   COUNTER ANIMATIONS
═══════════════════════════════════════════════ */
function animateCounter(el) {
  const target = parseFloat(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const duration = 1800;
  let start = null;
  const isFloat = !Number.isInteger(target);

  function step(ts) {
    if (!start) start = ts;
    const p = Math.min((ts - start) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 4);
    const val = target * ease;
    el.textContent = (isFloat ? val.toFixed(1) : Math.floor(val)) + suffix;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const counterObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      animateCounter(e.target);
      counterObs.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.hm-num, .hm-num-sm, .vs-num').forEach(el => {
  if (el.dataset.target) counterObs.observe(el);
});

/* ═══════════════════════════════════════════════
   GAUGE ANIMATION
═══════════════════════════════════════════════ */
const gaugeObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const path = document.getElementById('gaugePath1');
      if (path) {
        const total = 157;
        // 93% of the arc
        setTimeout(() => {
          path.style.transition = 'stroke-dashoffset 1.8s cubic-bezier(.25,.1,.25,1)';
          path.style.strokeDashoffset = total - (total * 0.93 * 0.93);
        }, 400);
      }
      gaugeObs.disconnect();
    }
  });
}, { threshold: 0.3 });
const heroMetrics = document.querySelector('.hero-metrics');
if (heroMetrics) gaugeObs.observe(heroMetrics);

/* ═══════════════════════════════════════════════
   RESULTS BARS ANIMATION
═══════════════════════════════════════════════ */
const barRows = document.querySelectorAll('.rbar-row');
const barObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      barRows.forEach((row, i) => {
        const pct = parseFloat(row.dataset.pct);
        const color = row.dataset.color;
        const fill = row.querySelector('.rbar-fill');
        fill.style.background = color;
        fill.style.boxShadow = `0 0 8px ${color}66`;
        setTimeout(() => {
          fill.style.width = ((pct - 60) / 40 * 100) + '%';
        }, i * 120);
      });
      barObs.disconnect();
    }
  });
}, { threshold: 0.3 });
const barsContainer = document.querySelector('.results-bars');
if (barsContainer) barObs.observe(barsContainer);

/* ═══════════════════════════════════════════════
   PIPE NODE COLORS
═══════════════════════════════════════════════ */
document.querySelectorAll('.pipe-node').forEach(node => {
  const color = node.dataset.color;
  const dot = node.querySelector('.pn-dot');
  const label = node.querySelector('.pn-label');
  if (dot) { dot.style.background = color; dot.style.boxShadow = `0 0 8px ${color}`; }
  if (label) label.style.color = color;
});

/* ═══════════════════════════════════════════════
   PARTICLE ARROWS (pipeline)
═══════════════════════════════════════════════ */
document.querySelectorAll('.particle-arrow').forEach(c => {
  const color = c.dataset.color;
  c.width = c.offsetWidth || 60;
  c.height = 40;
  const pctx = c.getContext('2d');
  let particles = [{ x: 0, speed: 1 + Math.random() }];

  function drawArrow() {
    pctx.clearRect(0, 0, c.width, c.height);
    const cy = c.height / 2;

    // line
    pctx.beginPath();
    pctx.moveTo(4, cy); pctx.lineTo(c.width - 4, cy);
    pctx.strokeStyle = 'rgba(255,255,255,0.1)';
    pctx.lineWidth = 1; pctx.stroke();

    // arrowhead
    pctx.beginPath();
    pctx.moveTo(c.width - 10, cy - 4);
    pctx.lineTo(c.width - 2, cy);
    pctx.lineTo(c.width - 10, cy + 4);
    pctx.strokeStyle = 'rgba(255,255,255,0.2)';
    pctx.lineWidth = 1.5; pctx.stroke();

    // particles
    particles.forEach((p, i) => {
      p.x += p.speed;
      if (p.x > c.width) { p.x = 0; p.speed = 0.8 + Math.random() * 1.2; }
      const alpha = 0.6 + 0.4 * Math.sin(p.x / c.width * Math.PI);
      pctx.beginPath();
      pctx.arc(p.x, cy, 2.5, 0, Math.PI * 2);
      pctx.fillStyle = color.replace(')', `,${alpha})`).replace('rgb', 'rgba');
      pctx.fill();
    });

    requestAnimationFrame(drawArrow);
  }
  // stagger start
  setTimeout(drawArrow, Math.random() * 800);
});

/* ═══════════════════════════════════════════════
   FEDERATED CHART
═══════════════════════════════════════════════ */
const fedCtx = document.getElementById('fedChart');
if (fedCtx) {
  new Chart(fedCtx, {
    type: 'line',
    data: {
      labels: ['Round 1', 'Round 2', 'Round 3', 'Round 4', 'Round 5'],
      datasets: [{
        label: 'Detection Rate %',
        data: [89.6, 89.0, 92.8, 89.4, 93.0],
        borderColor: '#00e676',
        backgroundColor: 'rgba(0,230,118,0.07)',
        pointBackgroundColor: (ctx) => ctx.dataIndex === 4 ? '#00e676' : '#0d1220',
        pointBorderColor: '#00e676',
        pointRadius: (ctx) => ctx.dataIndex === 4 ? 7 : 5,
        pointHoverRadius: 9,
        tension: 0.4,
        fill: true,
        borderWidth: 2,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1600, easing: 'easeInOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: { label: ctx => ` ${ctx.parsed.y}%` },
          backgroundColor: '#0a0e1a',
          borderColor: '#00e676',
          borderWidth: 1,
          titleColor: '#e8f0ff',
          bodyColor: '#00e676',
          padding: 12,
        }
      },
      scales: {
        x: { ticks: { color: '#8090b0', font: { family: 'JetBrains Mono', size: 10 } }, grid: { color: 'rgba(255,255,255,0.04)' }, border: { color: 'transparent' } },
        y: { min: 85, max: 96, ticks: { color: '#8090b0', font: { family: 'JetBrains Mono', size: 10 }, callback: v => v + '%' }, grid: { color: 'rgba(255,255,255,0.04)' }, border: { color: 'transparent' } }
      }
    }
  });
}

/* ═══════════════════════════════════════════════
   HOLO CARD TILT
═══════════════════════════════════════════════ */
document.querySelectorAll('.holo-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
    // moving shimmer
    card.style.setProperty('--mx', (x + 0.5) * 100 + '%');
    card.style.setProperty('--my', (y + 0.5) * 100 + '%');
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

/* ═══════════════════════════════════════════════
   ACTIVE NAV HIGHLIGHT
═══════════════════════════════════════════════ */
const navLinks = document.querySelectorAll('.nav-links a');
const sectionEls = document.querySelectorAll('section[id]');
const navObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
      });
    }
  });
}, { threshold: 0.4 });
sectionEls.forEach(s => navObs.observe(s));

/* ═══════════════════════════════════════════════
   PHASES DRAG SCROLL
═══════════════════════════════════════════════ */
const track = document.getElementById('phasesTrack');
if (track) {
  let isDragging = false, startX, scrollLeft;
  track.addEventListener('mousedown', e => { isDragging = true; startX = e.pageX - track.parentElement.offsetLeft; scrollLeft = track.parentElement.scrollLeft; track.style.cursor = 'grabbing'; });
  document.addEventListener('mouseup', () => { isDragging = false; track.style.cursor = ''; });
  track.addEventListener('mousemove', e => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - track.parentElement.offsetLeft;
    track.parentElement.scrollLeft = scrollLeft - (x - startX);
  });
  // Touch
  track.addEventListener('touchstart', e => { startX = e.touches[0].pageX; scrollLeft = track.parentElement.scrollLeft; }, { passive: true });
  track.addEventListener('touchmove', e => { track.parentElement.scrollLeft = scrollLeft - (e.touches[0].pageX - startX); }, { passive: true });
}
