document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'devnull_red_custom_entries_v1';
  const baseData = window.PORTFOLIO_DATA || { projects: [], writeups: [] };

  const loadCustom = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { projects: [], writeups: [] };
      const parsed = JSON.parse(raw);
      return {
        projects: Array.isArray(parsed.projects) ? parsed.projects : [],
        writeups: Array.isArray(parsed.writeups) ? parsed.writeups : []
      };
    } catch {
      return { projects: [], writeups: [] };
    }
  };

  let custom = loadCustom();
  const getAllData = () => ({
    projects: [...custom.projects, ...baseData.projects],
    writeups: [...custom.writeups, ...baseData.writeups]
  });
  const saveCustom = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(custom));

  const el = (tag, cls, txt) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (txt !== undefined) node.textContent = txt;
    return node;
  };

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const updateStats = () => {
    const d = getAllData();
    const sp = document.getElementById('statProjects');
    const sw = document.getElementById('statWriteups');
    const st = document.getElementById('statTools');
    if (sp) sp.textContent = d.projects.length;
    if (sw) sw.textContent = d.writeups.length;
    if (st) st.textContent = d.projects.filter(p => p.category === 'Herramienta').length;
  };

  // Modal Detalle
  const detailModal = document.getElementById('detailModal');
  const openDetail = (item, type) => {
    if (!detailModal) return;
    document.getElementById('detailBadge').textContent = type === 'project' ? (item.category || 'Proyecto') : (item.difficulty || 'Writeup');
    document.getElementById('detailTitle').textContent = item.title;
    document.getElementById('detailMeta').textContent = [item.platform, item.date].filter(Boolean).join(' • ');
    document.getElementById('detailSummary').textContent = item.summary || '';
    const notesBox = document.getElementById('detailNotes');
    if (item.notes) { notesBox.textContent = item.notes; notesBox.style.display = 'block'; }
    else { notesBox.style.display = 'none'; }
    const tagsEl = document.getElementById('detailTags');
    tagsEl.innerHTML = '';
    (item.tags || []).forEach(t => tagsEl.appendChild(el('span', '', t)));
    const linkEl = document.getElementById('detailLink');
    if (item.url) { linkEl.href = item.url; linkEl.style.display = 'inline-flex'; }
    else { linkEl.style.display = 'none'; }
    detailModal.hidden = false;
  };
  const closeDetailBtn = document.getElementById('closeDetailBtn');
  if (closeDetailBtn && detailModal) {
    closeDetailBtn.addEventListener('click', () => detailModal.hidden = true);
    detailModal.addEventListener('click', e => { if (e.target === detailModal) detailModal.hidden = true; });
  }

  // Proyectos (solo en proyectos.html)
  let activeProjCat = 'all';
  let projQuery = '';
  const projectsGrid = document.getElementById('projectsGrid');
  const renderProjects = () => {
    if (!projectsGrid) return;
    const items = getAllData().projects.filter(p => {
      const catOk = activeProjCat === 'all' || p.category === activeProjCat;
      const hay = `${p.title} ${p.summary} ${(p.tags || []).join(' ')} ${p.platform || ''}`.toLowerCase();
      return catOk && (!projQuery || hay.includes(projQuery));
    });
    projectsGrid.innerHTML = '';
    if (!items.length) { projectsGrid.appendChild(el('p', 'muted', 'No hay proyectos que coincidan con el filtro.')); return; }
    items.forEach(p => {
      const card = el('article', 'card clickable');
      const top = el('div', 'card-top');
      top.appendChild(el('span', 'chip', p.category || 'Proyecto'));
      top.appendChild(el('span', 'card-meta', p.date || p.platform || ''));
      card.appendChild(top);
      card.appendChild(el('h3', '', p.title));
      card.appendChild(el('p', '', p.summary));
      const pills = el('div', 'pills');
      (p.tags || []).forEach(t => pills.appendChild(el('span', '', t)));
      card.appendChild(pills);
      card.addEventListener('click', () => openDetail(p, 'project'));
      projectsGrid.appendChild(card);
    });
  };

  if (projectsGrid) {
    document.querySelectorAll('#projectFilters .filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#projectFilters .filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeProjCat = btn.dataset.cat;
        renderProjects();
      });
    });
    const searchEl = document.getElementById('projectSearch');
    if (searchEl) searchEl.addEventListener('input', e => { projQuery = e.target.value.trim().toLowerCase(); renderProjects(); });
  }

  // Writeups (solo en writeups.html)
  let activeDiff = 'all';
  const writeupsGrid = document.getElementById('writeupsGrid');
  const renderWriteups = () => {
    if (!writeupsGrid) return;
    const items = getAllData().writeups.filter(w => activeDiff === 'all' || w.difficulty === activeDiff);
    writeupsGrid.innerHTML = '';
    if (!items.length) { writeupsGrid.appendChild(el('p', 'muted', 'Sin writeups en esta dificultad todavía.')); return; }
    items.forEach(w => {
      const card = el('article', 'card clickable');
      const top = el('div', 'card-top');
      top.appendChild(el('span', 'chip', w.difficulty || 'Lab'));
      top.appendChild(el('span', 'card-meta', w.platform || w.date || ''));
      card.appendChild(top);
      card.appendChild(el('h3', '', w.title));
      card.appendChild(el('p', '', w.summary));
      const pills = el('div', 'pills');
      (w.tags || []).forEach(t => pills.appendChild(el('span', '', t)));
      card.appendChild(pills);
      card.addEventListener('click', () => openDetail(w, 'writeup'));
      writeupsGrid.appendChild(card);
    });
  };

  if (writeupsGrid) {
    document.querySelectorAll('#writeupFilters .filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#writeupFilters .filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeDiff = btn.dataset.diff;
        renderWriteups();
      });
    });
  }

  // Exportar data.js
  const exportBtn = document.getElementById('exportDataBtn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const content = `window.PORTFOLIO_DATA = ${JSON.stringify(getAllData(), null, 2)};\n`;
      const blob = new Blob([content], { type: 'application/javascript;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'data.js';
      a.click();
      URL.revokeObjectURL(a.href);
    });
  }

  // Modal Subir Entrada (disponible en todas las páginas)
  const uploadModal = document.getElementById('uploadModal');
  const entryType = document.getElementById('entryType');
  const catLabel = document.getElementById('catLabel');
  const diffLabel = document.getElementById('diffLabel');
  if (uploadModal && entryType) {
    const syncTypeUI = () => {
      const isProj = entryType.value === 'project';
      catLabel.hidden = !isProj;
      diffLabel.hidden = isProj;
    };
    entryType.addEventListener('change', syncTypeUI);
    document.getElementById('openUploadBtn').addEventListener('click', () => { syncTypeUI(); uploadModal.hidden = false; });
    document.getElementById('closeUploadBtn').addEventListener('click', () => uploadModal.hidden = true);
    document.getElementById('cancelUploadBtn').addEventListener('click', () => uploadModal.hidden = true);
    uploadModal.addEventListener('click', e => { if (e.target === uploadModal) uploadModal.hidden = true; });
    document.getElementById('entryForm').addEventListener('submit', e => {
      e.preventDefault();
      const type = entryType.value;
      const today = new Date().toISOString().slice(0, 7);
      const tags = document.getElementById('entryTags').value.split(',').map(s => s.trim()).filter(Boolean);
      const common = {
        id: `${type}-${Date.now()}`,
        title: document.getElementById('entryTitle').value.trim(),
        platform: document.getElementById('entryPlatform').value.trim() || 'Propio',
        summary: document.getElementById('entrySummary').value.trim(),
        notes: document.getElementById('entryNotes').value.trim(),
        tags,
        url: document.getElementById('entryUrl').value.trim(),
        date: today
      };
      if (type === 'project') custom.projects.unshift({ ...common, category: document.getElementById('entryCat').value });
      else custom.writeups.unshift({ ...common, difficulty: document.getElementById('entryDiff').value });
      saveCustom();
    
  // v4: Efecto de decodificación (cirílico + 0 y 1) en textos
  const GLYPHS = '01АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмнопрстуфхцчшщ';
  const decodeQueue = new WeakSet();

  function runDecode(elNode, duration = 680) {
    if (!elNode || elNode.dataset.decoding === '1') return;
    const original = elNode.dataset.origText || elNode.textContent;
    if (!original || !original.trim()) return;
    elNode.dataset.origText = original;
    elNode.dataset.decoding = '1';

    const start = performance.now();
    const len = original.length;

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const revealed = Math.floor(t * len);
      let out = '';
      for (let i = 0; i < len; i++) {
        const ch = original[i];
        if (ch === ' ' || ch === '\n' || ch === '\t') {
          out += ch;
        } else if (i < revealed) {
          out += ch;
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      elNode.textContent = out;
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        elNode.textContent = original;
        elNode.dataset.decoding = '0';
      }
    }
    requestAnimationFrame(frame);
  }

  function collectTextTargets(root = document.body) {
    const targets = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent) continue;
      if (parent.closest('script, style, noscript, textarea, input, select, #termOut, .code-box, .cmd-caret, .cursor')) continue;
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      if (parent.children.length === 0) {
        targets.push(parent);
      }
    }
    return Array.from(new Set(targets));
  }

  const allTargets = collectTextTargets();
  allTargets.slice(0, 120).forEach((elNode, idx) => {
    setTimeout(() => runDecode(elNode, 520 + (idx % 6) * 65), Math.min(600, idx * 14));
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !decodeQueue.has(entry.target)) {
          decodeQueue.add(entry.target);
          runDecode(entry.target, 560);
        }
      });
    }, { threshold: 0.15 });
    allTargets.forEach((t) => io.observe(t));
  }

  updateStats();
      renderProjects();
      renderWriteups();
      e.target.reset();
      uploadModal.hidden = true;
    });
  }

  // Terminal interactiva (solo en terminal.html)
  const termOut = document.getElementById('termOut');
  const termInput = document.getElementById('termInput');
  const termBody = document.getElementById('termBody');
  if (termOut && termInput && termBody) {
    const print = (txt, cls = '') => {
      termOut.appendChild(el('div', `t-line ${cls}`, txt));
      termBody.scrollTop = termBody.scrollHeight;
    };
    print('devnull-red.github.io — consola lista. Escribe "help" para ver comandos.', 'ok');
    termBody.addEventListener('click', () => termInput.focus());
    termInput.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      const raw = termInput.value.trim();
      termInput.value = '';
      if (!raw) return;
      print(`┌──(devnull㉿red)-[~] └─$ ${raw}`);
      const cmd = raw.toLowerCase();
      const d = getAllData();
      if (cmd === 'clear') { termOut.innerHTML = ''; return; }
      if (cmd === 'help') print('Comandos: help, whoami, ls, projects, writeups, github, linkedin, clear', 'ok');
      else if (cmd === 'whoami') print('devnull-red | Ciberseguridad, Pentesting y Desarrollo Web', 'ok');
      else if (cmd === 'ls') print('index.html  arsenal.html  proyectos.html  writeups.html  terminal.html  contacto.html  data.js', 'ok');
      else if (cmd === 'projects') print(d.projects.map((p, i) => `${i + 1}. [${p.category}] ${p.title}`).join('\n'), 'ok');
      else if (cmd === 'writeups') print(d.writeups.map((w, i) => `${i + 1}. [${w.difficulty}] ${w.title}`).join('\n'), 'ok');
      else if (cmd === 'github') print('https://github.com/devnull-red', 'ok');
      else if (cmd === 'linkedin') print('https://www.linkedin.com/in/devnull-red', 'ok');
      else print(`zsh: command not found: ${raw}`, 'err');
    });
  }

  // Fondo interactivo de puntos y líneas en rojo
  const canvas = document.getElementById('netCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, pts = [];
    const mouse = { x: null, y: null, r: 140 };
    window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });
    const init = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const n = Math.min(76, Math.floor((w * h) / 15500));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.5) * 0.45,
        s: Math.random() * 1.8 + 0.8
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 36, 66, 0.85)';
        ctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(217, 20, 43, ${(1 - d / 120) * 0.34})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
        if (mouse.x !== null && mouse.y !== null) {
          const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
          if (md < mouse.r) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(255, 36, 66, ${(1 - md / mouse.r) * 0.55})`;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    };
    window.addEventListener('resize', init);
    init();
    draw();
  }

  updateStats();
  renderProjects();
  renderWriteups();
});
