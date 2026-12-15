(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  const saved = localStorage.getItem('theme');
  if (saved) root.dataset.theme = saved;
  const toggleTheme = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', root.dataset.theme);
  };
  $('#themeBtn').onclick = toggleTheme;
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Live experience durations ----------
     data-exp-since="YYYY-MM-DD" → "2.7+ years" (or the counter value for [data-count])
     data-dur-since="YYYY-MM[-DD]" → "2 yrs 9 mos"
     Both count full months elapsed; a month-only date counts calendar months. */
  const monthsSince = s => {
    const [y, m, d] = s.split('-').map(Number), now = new Date();
    let mo = (now.getFullYear() - y) * 12 + now.getMonth() - (m - 1);
    if (d && now.getDate() < d) mo--;
    return Math.max(0, mo);
  };
  const yearsSince = s => (Math.floor(monthsSince(s) / 12 * 10) / 10).toFixed(1);
  const fmtDur = mo => {
    const y = Math.floor(mo / 12), m = mo % 12, out = [];
    if (y) out.push(y + (y === 1 ? ' yr' : ' yrs'));
    if (m || !y) out.push(m + (m === 1 ? ' mo' : ' mos'));
    return out.join(' ');
  };
  $$('[data-exp-since]').forEach(el => {
    const v = yearsSince(el.dataset.expSince);
    if ('count' in el.dataset) { el.dataset.count = v; el.textContent = v + (el.dataset.suffix || ''); }
    else el.textContent = v + '+ years';
  });
  $$('[data-dur-since]').forEach(el => { el.textContent = fmtDur(monthsSince(el.dataset.durSince)); });

  /* ---------- Mobile nav ---------- */
  $('#burger').onclick = () => $('#links').classList.toggle('open');
  $$('#links a').forEach(a => a.onclick = () => $('#links').classList.remove('open'));

  /* ---------- Scroll progress, nav state, scroll-spy ---------- */
  const secs = $$('main section[id]');
  const navLinks = $$('#links a');
  addEventListener('scroll', () => {
    const h = document.documentElement;
    $('#progress').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
    $('#nav').classList.toggle('scrolled', h.scrollTop > 20);
    let cur = '';
    secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s.id; });
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  }, { passive: true });

  /* ---------- Cursor glow ---------- */
  const glow = $('#cursorGlow');
  addEventListener('pointermove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- Typed roles ---------- */
  const roles = ['Data Engineer', 'AI Data Engineer', 'Databricks Certified Professional'];
  const typed = $('#typed');
  let ri = 0, ci = 0, del = false;
  (function tick() {
    const w = roles[ri];
    if (reduce) { typed.textContent = w; return; }
    typed.textContent = w.slice(0, ci += del ? -1 : 1);
    let t = del ? 35 : 75;
    if (!del && ci === w.length) { del = true; t = 1500; }
    else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; t = 350; }
    setTimeout(tick, t);
  })();

  /* ---------- Count-up stats ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    const t0 = performance.now();
    (function step(t) {
      const p = Math.min((t - t0) / 1400, 1), v = to * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
    cio.unobserve(el);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- Hero canvas: data flowing through Bronze → Silver → Gold ---------- */
  const cv = $('#bg'), ctx = cv.getContext('2d');
  let W, H, parts = [], mouse = { x: -1e3, y: -1e3 };
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const zones = () => [
    { c: '208,138,78', x: 0.55 },   // bronze
    { c: '182,194,217', x: 0.75 }, // silver
    { c: '245,197,66', x: 0.92 }   // gold
  ];
  function resize() {
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(110, Math.floor(W * H / 14000));
    parts = Array.from({ length: n }, () => spawn(true));
  }
  function spawn(init) {
    return { x: init ? Math.random() * W : -10, y: Math.random() * H, v: 0.3 + Math.random() * 0.8, r: 1 + Math.random() * 1.8, ph: Math.random() * 6.28 };
  }
  function colorFor(x) {
    const z = zones(), p = x / W;
    if (p < z[0].x) return '91,140,255';
    if (p < z[1].x) return z[0].c;
    if (p < z[2].x) return z[1].c;
    return z[2].c;
  }
  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    parts.forEach((p, i) => {
      p.x += p.v; p.y += Math.sin(t / 900 + p.ph) * 0.25;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 110) { p.x += dx / d * 1.6; p.y += dy / d * 1.6; }
      if (p.x > W + 10) Object.assign(p, spawn(false));
      const col = colorFor(p.x);
      ctx.fillStyle = `rgba(${col},.85)`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
      for (let j = i + 1; j < parts.length; j++) {
        const q = parts[j], dd = Math.hypot(p.x - q.x, p.y - q.y);
        if (dd < 95) { ctx.strokeStyle = `rgba(${col},${0.16 * (1 - dd / 95)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      }
    });
    if (!reduce) requestAnimationFrame(frame);
  }
  addEventListener('resize', resize);
  cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  resize(); requestAnimationFrame(frame);

  /* ---------- Interactive pipeline (SVG) ---------- */
  const NODES = [
    { id: 'src', t: 'Sources', s: 'SQL Server · SharePoint', c: '#5b8cff', d: 'On-prem SQL Server, SharePoint files and ADLS Gen2 Delta tables — the raw, varied inputs from operations across multiple countries.' },
    { id: 'orch', t: 'ADF + Airflow', s: 'ingest & orchestrate', c: '#c06bff', d: 'Azure Data Factory handles ingestion; Apache Airflow orchestrates dependencies, retries and scheduling, with everything Git-versioned.' },
    { id: 'br', t: 'Bronze', s: 'raw · Delta', c: '#d08a4e', d: 'Raw data landed as-is in Delta Lake on ADLS Gen2 — an auditable, replayable copy of every source.' },
    { id: 'si', t: 'Silver', s: 'cleaned · conformed', c: '#b6c2d9', d: 'PySpark transformations clean, deduplicate and conform the data. Legacy SSIS / T-SQL logic is progressively migrated here.' },
    { id: 'go', t: 'Gold', s: 'governed · Unity Catalog', c: '#f5c542', d: 'Business-ready, governed tables in Unity Catalog — CO₂ reduction metrics and emission trends ready for reporting.' },
    { id: 'bi', t: 'Power BI', s: 'consumption', c: '#38f2c0', d: 'Reporting teams consume Gold tables. I validate they meet report requirements, without owning the PBI layer.' }
  ];
  const svg = $('#pipeSvg'), NS = 'http://www.w3.org/2000/svg';
  const bw = 124, bh = 66, gap = (1000 - NODES.length * bw) / (NODES.length - 1), y = 92;
  const mk = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); (parent || svg).appendChild(e); return e; };
  NODES.forEach((n, i) => { n.x = i * (bw + gap); });
  NODES.slice(0, -1).forEach((n, i) => {
    const a = n.x + bw, b = NODES[i + 1].x, cy = y + bh / 2;
    const path = mk('path', { class: 'edge', d: `M${a} ${cy} L${b} ${cy}`, id: 'e' + i });
    if (!reduce) for (let k = 0; k < 2; k++) {
      const c = mk('circle', { r: 4.5, fill: NODES[i + 1].c, opacity: .95 });
      const am = mk('animateMotion', { dur: '2.4s', repeatCount: 'indefinite', begin: (k * 1.2 + i * 0.3) + 's' }, c);
      mk('mpath', { href: '#e' + i }, am);
    }
  });
  const detail = $('#pipeDetail');
  function show(n) {
    $$('.node', svg).forEach(g => g.classList.toggle('on', g.dataset.id === n.id));
    detail.style.borderColor = n.c;
    detail.innerHTML = `<h4 style="color:${n.c}">${n.t}</h4><p>${n.d}</p>`;
  }
  NODES.forEach(n => {
    const g = mk('g', { class: 'node', 'data-id': n.id, tabindex: 0, role: 'button', style: `--c:${n.c}` });
    mk('rect', { x: n.x, y, width: bw, height: bh, rx: 12 }, g);
    const t = mk('text', { x: n.x + bw / 2, y: y + 29 }, g); t.textContent = n.t;
    const s = mk('text', { x: n.x + bw / 2, y: y + 47, class: 's' }, g); s.textContent = n.s;
    g.addEventListener('click', () => show(n));
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(n); } });
  });
  // layer labels above Medallion nodes
  const lab = mk('text', { x: NODES[2].x, y: 58, fill: '#8e9ab5', 'font-size': 11, 'font-family': 'JetBrains Mono, monospace' });
  lab.textContent = '— Medallion architecture —';
  lab.setAttribute('x', (NODES[2].x + NODES[4].x + bw) / 2); lab.setAttribute('text-anchor', 'middle');
  mk('path', { d: `M${NODES[2].x} 70 H${NODES[4].x + bw}`, stroke: '#1f2840', 'stroke-width': 2, fill: 'none' });
  show(NODES[2]);
  // auto-cycle until the user interacts
  let auto = !reduce, ai = 2;
  svg.addEventListener('pointerdown', () => auto = false);
  setInterval(() => { if (auto) { ai = (ai + 1) % NODES.length; show(NODES[ai]); } }, 3500);

  /* ---------- Code typing in terminal ---------- */
  const code = [
    ['c', '# whoami.py — a quick intro'],
    ['k', 'from ', '', 'datetime ', 'k', 'import ', '', 'date'],
    ['', ''],
    ['k', 'class ', 'f', 'Krishna', '', ':'],
    ['', '    role    = ', 's', '"Data Engineer"'],
    ['', '    company = ', 's', '"Diggibyte Technologies"'],
    ['', '    since   = ', 'f', 'date', '', '(', 'n', '2024', '', ', ', 'n', '3', '', ', ', 'n', '4', '', ')'],
    ['', '    stack   = [', 's', '"Azure"', '', ', ', 's', '"Databricks"', '', ', ', 's', '"PySpark"', '', ','],
    ['', '               ', 's', '"Delta Lake"', '', ', ', 's', '"Unity Catalog"', '', ','],
    ['', '               ', 's', '"Airflow"', '', ', ', 's', '"SQL"', '', ']'],
    ['', '    certs   = [', 's', '"Databricks DE Professional"', '', ','],
    ['', '               ', 's', '"Databricks DE Associate"', '', ']'],
    ['', ''],
    ['', '    ', 'k', 'def ', 'f', 'motto', '', '(', 'k', 'self', '', '):'],
    ['', '        ', 'k', 'return ', 's', '"Bronze → Silver → Gold, governed."'],
    ['', ''],
    ['', 'me = ', 'f', 'Krishna', '', '()'],
    ['f', 'print', '', '(', 's', 'f"{me.role} @ {me.company}"', '', ')'],
    ['c', '# → Data Engineer @ Diggibyte Technologies'],
    ['c', '# ✓ open to new opportunities']
  ];  const html = code.map(line => {
    let o = '';
    for (let i = 0; i < line.length; i += 2) {
      const cls = line[i], txt = (line[i + 1] || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
      o += cls ? `<span class="${cls}">${txt}</span>` : txt;
    }
    return o;
  }).join('\n');
  const pre = $('#code');
  const cio2 = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return;
    cio2.disconnect();
    if (reduce) { pre.innerHTML = html; return; }
    // reveal progressively while preserving markup
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    const total = tmp.textContent.length; let n = 0;
    const iv = setInterval(() => {
      n += 3;
      pre.innerHTML = clip(html, n);
      if (n >= total) { clearInterval(iv); pre.innerHTML = html; }
    }, 18);
  }, { threshold: 0.4 });
  cio2.observe(pre);
  function clip(h, n) { // clip HTML to n visible chars
    let out = '', vis = 0, inTag = false;
    for (let i = 0; i < h.length && vis < n; i++) {
      const ch = h[i]; out += ch;
      if (ch === '<') inTag = true;
      else if (ch === '>') inTag = false;
      else if (!inTag) vis++;
    }
    return out + '<span class="caret">▍</span>';
  }

  /* ---------- Experience tabs ---------- */
  $$('.tab').forEach(b => b.onclick = () => {
    $$('.tab').forEach(x => x.classList.toggle('active', x === b));
    $$('.panel').forEach(p => p.classList.toggle('active', p.dataset.panel === b.dataset.tab));
  });

  /* ---------- Skills ---------- */
  const SKILLS = [
    ['Python', 'Languages', 90], ['SQL', 'Languages', 92], ['T-SQL', 'Languages', 85],
    ['Apache Spark', 'Processing', 88], ['PySpark', 'Processing', 90], ['Delta Lake', 'Processing', 88],
    ['Databricks Workflows', 'Orchestration', 88], ['Medallion Architecture', 'Orchestration', 92], ['Azure Data Factory', 'Orchestration', 88], ['Airflow', 'Orchestration', 82], ['ETL / ELT', 'Orchestration', 90],
    ['Azure (ADF, Blob)', 'Cloud', 88],['Blob / ADLS Gen2', 'Cloud', 85], ['Azure Synapse', 'Cloud', 70], ['Azure DevOps', 'Cloud', 75],
    ['Databricks Asset Bundles', 'DevOps', 78], ['GitHub Actions', 'DevOps', 72], ['CI/CD', 'DevOps', 78], ['Git', 'DevOps', 85],
    ['SQL Server', 'Databases', 90], ['MySQL', 'Databases', 75],
    ['Unity Catalog', 'Platforms', 85], ['Power BI', 'Platforms', 65], ['SSIS', 'Platforms', 80], ['SSMS', 'Platforms', 85], ['VS Code', 'Platforms', 88]
  ];
  const cats = ['All', ...new Set(SKILLS.map(s => s[1]))];
  const fWrap = $('#filters'), grid = $('#skillGrid');
  cats.forEach((c, i) => {
    const b = document.createElement('button'); b.textContent = c; if (!i) b.classList.add('active');
    b.onclick = () => { $$('button', fWrap).forEach(x => x.classList.toggle('active', x === b)); render(c); };
    fWrap.appendChild(b);
  });
  function render(cat) {
    grid.innerHTML = '';
    SKILLS.filter(s => cat === 'All' || s[1] === cat).forEach((s, i) => {
      const d = document.createElement('div'); d.className = 'skill'; d.style.animationDelay = i * 25 + 'ms';
      d.innerHTML = `<b>${s[0]}</b><small>${s[1]}</small><div class="bar"><i></i></div>`;
      grid.appendChild(d);
      requestAnimationFrame(() => requestAnimationFrame(() => d.querySelector('i').style.width = s[2] + '%'));
    });
  }
  render('All');

  /* ---------- 3D tilt on cards ---------- */
  $$('.tilt').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(900px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg) translateY(-4px)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });

  /* ---------- Command palette (Ctrl/Cmd+K) ---------- */
  const pal = $('#palette'), inp = $('#palInput'), list = $('#palList');
  const CMDS = [
    ['Go to About', 'section', () => go('#about')],
    ['Go to Experience', 'section', () => go('#experience')],
    ['Go to Pipeline (How I work)', 'section', () => go('#pipeline')],
    ['Go to Skills', 'section', () => go('#skills')],
    ['Go to Certified', 'section', () => go('#certified')],
    ['Go to Built (Projects)', 'section', () => go('#projects')],
    ['Go to Contact', 'section', () => go('#contact')],
    ['Toggle dark / light theme', 'action', toggleTheme],
    ['Download résumé (PDF)', 'action', () => { const a = document.createElement('a'); a.href = 'Krishna_Bhandari_Resume.pdf'; a.download = ''; a.click(); }],
    ['Open LinkedIn', 'link', () => open('https://www.linkedin.com/in/ibhandarikrishna/', '_blank', 'noopener')],
    ['Open GitHub', 'link', () => open('https://github.com/ibhandarikrishna', '_blank', 'noopener')],
    ['Send email', 'link', () => location.href = 'mailto:ibhandarikrishna@gmail.com']
  ];
  let sel = 0, shown = CMDS;
  const go = h => $(h).scrollIntoView({ behavior: 'smooth' });
  function draw() {
    list.innerHTML = '';
    shown.forEach((c, i) => {
      const li = document.createElement('li'); if (i === sel) li.className = 'sel';
      li.innerHTML = `${c[0]}<small>${c[1]}</small>`;
      li.onclick = () => run(c); list.appendChild(li);
    });
  }
  function run(c) { closePal(); c[2](); }
  function openPal() { pal.hidden = false; inp.value = ''; shown = CMDS; sel = 0; draw(); inp.focus(); }
  function closePal() { pal.hidden = true; }
  $('#paletteBtn').onclick = openPal;
  pal.onclick = e => { if (e.target === pal) closePal(); };
  inp.oninput = () => { const q = inp.value.toLowerCase(); shown = CMDS.filter(c => c[0].toLowerCase().includes(q)); sel = 0; draw(); };
  inp.onkeydown = e => {
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, shown.length - 1); draw(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); draw(); e.preventDefault(); }
    else if (e.key === 'Enter' && shown[sel]) run(shown[sel]);
  };
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPal() : closePal(); }
    else if (e.key === 'Escape') closePal();
  });

  /* ---------- Konami easter egg ---------- */
  const K = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let ki = 0;
  addEventListener('keydown', e => {
    ki = e.key === K[ki] ? ki + 1 : (e.key === K[0] ? 1 : 0);
    if (ki === K.length) { ki = 0; burst(); }
  });
  function burst() {
    const emojis = ['🥉', '🥈', '🥇', '⚡', '📊', '🔥'];
    for (let i = 0; i < 40; i++) {
      const s = document.createElement('span');
      s.textContent = emojis[i % emojis.length];
      s.style.cssText = `position:fixed;left:${Math.random() * 100}vw;top:-30px;font-size:${18 + Math.random() * 22}px;z-index:300;pointer-events:none;transition:transform ${2 + Math.random() * 2}s linear,opacity 3s;`;
      document.body.appendChild(s);
      requestAnimationFrame(() => { s.style.transform = `translateY(${innerHeight + 60}px) rotate(${Math.random() * 720}deg)`; s.style.opacity = 0; });
      setTimeout(() => s.remove(), 4200);
    }
  }
})();
