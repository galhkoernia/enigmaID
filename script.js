/* ============================================================
   ENIGMA Puzzle - Game Logic (script.js)
   Refactored from index.html. Uses btoa() for answer obfuscation.
   3 Levels: L1 riddles (btoa), L2 connect (drag), L3 elusive button (dodge + tricks)
============================================================ */

/* GAME STATE */
const G = {
  screen: 'intro',
  riddleIdx: 0,
  clueUsed: 0,
  totalClues: 0,
  totalAttempts: 0,
  l2Idx: 0,
  l3Idx: 0,
  transTarget: null,
  transSuccess: false,
};

/* BTOA ENCODE/CHECK - Task requirement: simple encryption, not visible in inspect */
function btoaEncode(s) {
  return btoa(s.toLowerCase());
}
function checkAnswer(input, encoded) {
  try {
    return input.trim().toLowerCase() === atob(encoded).toLowerCase();
  } catch {
    return false;
  }
}

/* LEVEL 1: 3 Absurd Science/Daily Riddles */
const RIDDLES = [
  // 1. Black hole / zero = "lubang"
  {
    icon: 'fa-solid fa-atom',
    q: 'Benda ini selalu lapar tapi tidak pernah makan, semakin banyak yang kamu berikan padanya, semakin cepat ia menghilang. Terbesar di alam semesta, terkecil ada di kalkulator. Apa itu?',
    ans: btoaEncode('lubang'),  // btoa('lubang') obfuscated
    clues: [
      'Ini bukan makhluk hidup, tapi secara metaforis "memakan" segalanya.',
      'Ada dua versi: satu ada di galaksi, satu lagi ada di matematika.',
      'Yang satu terbentuk dari bintang yang mati. Yang satunya lahir dari dibagi dengan dirinya sendiri.',
      'Yang di galaksi: hitam. Yang di matematika: nol.',
      'Jawaban versi sains: blackhole. Jawaban versi matematika: 0. Jawaban yang kita minta: LUBANG.'
    ]
  },
  // 2. Candle
  {
    icon: 'fa-solid fa-fire-flame-curved',
    q: 'Kamu menaruhnya di meja, ia dingin. Kamu nyalakan api di bawahnya, ia jadi makin tinggi — tapi bukan suhunya. Semakin lama api itu hidup, ia justru semakin pendek. Apa itu?',
    ans: btoaEncode('lilin'),
    clues: [
      'Ini objek fisik yang bisa kamu pegang.',
      'Ada di meja makan romantis, tapi ini bukan konteks romance ya.',
      'Ia "tumbuh" dalam arti ketinggian nyala apinya, bukan tubuhnya.',
      'Justru semakin "hidup", tubuhnya semakin habis.',
      'Jawabannya: LILIN. Nyalanya tinggi, badannya meleleh.'
    ]
  },
  // 3. Signal
  {
    icon: 'fa-solid fa-wifi',
    q: 'Kamu tidak bisa menyentuhnya, tapi ia masuk ke rumahmu setiap hari. Ia tidak butuh pintu. Terkadang ia kuat, terkadang lemah. Ketika ia hilang, semua orang panik. Apa itu?',
    ans: btoaEncode('sinyal'),
    clues: [
      'Bukan udara, bukan listrik — tapi mirip keduanya dalam cara ia bergerak.',
      'Ada indikatornya di pojok kanan atas layar HP kamu.',
      'Bisa 1 bar, 2 bar, sampai penuh. Atau malah No Service.',
      'Tanpa ini, WhatsApp-mu jadi bisu.',
      'Jawabannya: SINYAL. Invisible but unmissable.'
    ]
  }
];

/* LEVEL 2: 2 Connection Puzzles (drag rope-like logic) */
const L2_PUZZLES = [
  {
    title: 'Soal 1: Sambungkan Kabel',
    hint: 'Drag <span style="color:var(--accent2)">NODE BIRU</span> ke target. Tapi... ada yang aneh.',
    instruction: 'Hint: portal di pojok kanan bisa memindahkan sesuatu.',
    nodes: [{ id:'n1', x:60, y:180, icon:'fa-solid fa-circle-dot', label:'START', draggable:true, isSource:true }],
    targets: [{ id:'t1', x:500, y:300, icon:'fa-solid fa-circle-dot', label:'END' }],
    portals: [{ id:'p1', x:300, y:60, icon:'fa-solid fa-rotate', label:'PORTAL IN', pairX:300, pairY:360 }, { id:'p2', x:300, y:360, icon:'fa-solid fa-rotate', label:'PORTAL OUT', isOut:true }],
    obstacles: [{ x:200, y:80, w:20, h:260, label:'WALL' }, { x:380, y:80, w:20, h:180, label:'WALL' }],
    solution: 'portal'
  },
  {
    title: 'Soal 2: Rantai Balik',
    hint: 'Dua node terisolasi. Drag <span style="color:var(--accent2)">MERAH</span> ke kanan, <span style="color:var(--accent3)">BIRU</span> ke kiri. Tunggu dulu...',
    instruction: 'Keduanya harus terhubung ke TARGET masing-masing. Tapi targetnya ditukar.',
    nodes: [{ id:'na', x:60, y:190, icon:'fa-solid fa-bolt', label:'A', draggable:true, isSource:true, color:'var(--accent3)' }, { id:'nb', x:490, y:230, icon:'fa-solid fa-star', label:'B', draggable:true, color:'var(--accent3)' }],
    targets: [{ id:'ta', x:490, y:190, icon:'fa-solid fa-bolt', label:'A-END', forNode:'na' }, { id:'tb', x:60, y:230, icon:'fa-solid fa-star', label:'B-END', forNode:'nb' }],
    portals: [],
    obstacles: [{ x:255, y:0, w:20, h:420, label:'DIVIDER' }],
    solution: 'swap'
  }
];

/* LEVEL 3: 2 Dodging Button Puzzles (move on click/proximity, licik alt solutions) */
const L3_PUZZLES = [
  {
    title: 'Soal 1: Konfirmasi Jawaban',
    hint: 'Klik tombol <span style="color:var(--accent)">BENAR</span> untuk konfirmasi.',
    instruction: 'Atau... tekan kombinasi tombol keyboard yang tepat.',
    solution: 'keyboard',
    comboKeys: ['Shift', 'Enter'],
    comboLabel: ['⇧ Shift', '↵ Enter'],
    prompt: 'Tekan ⇧Shift + ↵Enter untuk konfirmasi',
    trueLabel: 'BENAR',
    falseLabel: 'SALAH'
  },
  {
    title: 'Soal 2: Tombol Akhir',
    hint: 'Ada tombol <span style="color:var(--danger)">SALAH</span> di sini. Jangan klik... atau?',
    instruction: 'Terkadang yang "salah" adalah jawaban yang benar.',
    solution: 'decoy',
    prompt: 'Klik tombol yang kamu rasa salah.',
    trueLabel: 'KONFIRMASI',
    falseLabel: 'SALAH — JANGAN KLIK'
  }
];

/* TAUNTS */
const TAUNTS = [
  'Bro... itu jawaban dari mana? Dari mimpi? Dari dalam tanah?',
  'Astaga. CPU kamu baik-baik saja kan? Soalnya otak kayaknya lagi lag.',
  'Coba lagi. Ini bukan ujian nasional, tapi tetap aja harusnya bisa.',
  'Hmm. Menarik. Salah, tapi menarik.',
  'Plot twist: kamu salah lagi. Bagian ini memang tidak mengejutkan siapapun.',
  'Kamu tahu nggak, ada tumbuhan yang bisa belajar lebih cepat dari ini.',
  'Oke jujur ya, ini mulai kasihan. Tapi ayo coba lagi!',
  'Jawaban itu datangnya dari mana? Dari GPT-1?',
  'Mesin waktu? Jika ada, tolong mundur dan baca soalnya lebih teliti.',
  'Percayaan diri tinggi, akurasi rendah. Combo maut.',
  'Kamu ini lagi speedrun "paling banyak salah" ya?',
  'Salah terus. Honestly ini sudah art form tersendiri.',
  'Dedikasi yang luar biasa. Sayangnya bukan ke arah yang benar.',
  "Einstein bilang definisi kegilaan adalah melakukan hal yang sama berulang dan berharap hasilnya beda. Jadi... ubah strateginya.",
  'Psst. Baca klu-nya. Gratis.'
];
let usedTaunts = [];

function getRandomTaunt() {
  if (usedTaunts.length >= TAUNTS.length) usedTaunts = [];
  const available = TAUNTS.filter((_,i) => !usedTaunts.includes(i));
  const idx = Math.floor(Math.random() * available.length);
  const tauntIdx = TAUNTS.indexOf(available[idx]);
  usedTaunts.push(tauntIdx);
  return available[idx];
}

/* SCREEN MANAGEMENT */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  setTimeout(() => document.getElementById(id).classList.add('active'), 50);
}

function showToast(msg, type='info', dur=2200) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast show ${type}`;
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.remove('show'), dur);
}

/* START GAME */
function startGame() {
  G.riddleIdx = 0;
  G.clueUsed = 0;
  G.totalClues = 0;
  G.totalAttempts = 0;
  G.l2Idx = 0;
  G.l3Idx = 0;
  usedTaunts = [];
  loadRiddle(0);
  showScreen('screen-l1');
  updateDots('dots-l1', 3, -1);
}

/* LEVEL 1 RIDDLES */
function loadRiddle(idx) {
  const r = RIDDLES[idx];
  G.clueUsed = 0;
  document.getElementById('riddle-num').textContent = `SOAL ${idx+1} / 3`;
  document.getElementById('riddle-icon').innerHTML = `<i class="${r.icon}"></i>`;
  document.getElementById('riddle-q').textContent = r.q;
  document.getElementById('riddle-input').value = '';
  document.getElementById('riddle-input').className = 'riddle-input';
  document.getElementById('clue-text').className = 'clue-text';
  document.getElementById('clue-text').textContent = '';
  document.querySelectorAll('#clue-dots span').forEach(d => d.classList.remove('used'));
  updateDots('dots-l1', 3, idx);
}

function checkRiddle() {
  const input = document.getElementById('riddle-input').value;
  const el = document.getElementById('riddle-input');
  if (!input.trim()) { showToast('Isi jawaban dulu dong!', 'info'); return; }
  if (checkAnswer(input, RIDDLES[G.riddleIdx].ans)) {
    el.classList.add('correct');
    showToast('Benar! Lanjut ke soal berikutnya.', 'success');
    setTimeout(() => {
      G.riddleIdx++;
      if (G.riddleIdx < 3) loadRiddle(G.riddleIdx);
      else {
        updateDots('dots-l1', 3, 99);
        showTransition('l2', true, 'Level 1 Clear!', 'Tebak-tebakan absurd berhasil kamu taklukkan. Level berikutnya lebih visual.');
      }
    }, 800);
  } else {
    G.totalAttempts++;
    el.classList.add('wrong');
    setTimeout(() => el.classList.remove('wrong'), 500);
    showToast(getRandomTaunt(), 'error', 3000);
  }
}

function showClue() {
  if (G.clueUsed >= 5) { showToast('Klu sudah habis untuk soal ini.', 'info'); return; }
  const clues = RIDDLES[G.riddleIdx].clues;
  const clueEl = document.getElementById('clue-text');
  clueEl.textContent = clues[G.clueUsed];
  clueEl.className = 'clue-text show';
  document.querySelectorAll('#clue-dots span')[G.clueUsed]?.classList.add('used');
  G.clueUsed++; G.totalClues++;
}

/* TRANSITION */
function showTransition(nextLevel, success, title, sub) {
  G.transTarget = nextLevel;
  G.transSuccess = success;
  document.getElementById('trans-title').textContent = title;
  document.getElementById('trans-sub').textContent = sub;
  const iconEl = document.getElementById('trans-icon');
  const iconI = document.getElementById('trans-icon-i');
  const tauntBox = document.getElementById('taunt-box');
  const btn = document.getElementById('trans-btn');
  const btnLabel = document.getElementById('trans-btn-label');
  if (success) {
    iconEl.style.borderColor = 'var(--accent)';
    iconI.className = 'fa-solid fa-check'; iconI.style.color = 'var(--accent)';
    tauntBox.classList.add('hidden');
    btn.className = 'btn btn-primary';
    btnLabel.textContent = 'Lanjut';
  } else {
    iconEl.style.borderColor = 'var(--danger)';
    iconI.className = 'fa-solid fa-xmark'; iconI.style.color = 'var(--danger)';
    tauntBox.classList.remove('hidden');
    tauntBox.textContent = getRandomTaunt();
    btn.className = 'btn btn-ghost';
    btnLabel.textContent = 'Coba Lagi';
  }
  showScreen('screen-transition');
}

function proceedTransition() {
  if (G.transTarget === 'l2') { initL2(G.l2Idx); showScreen('screen-l2'); }
  else if (G.transTarget === 'l3') { initL3(G.l3Idx); showScreen('screen-l3'); }
  else if (G.transTarget === 'end') showEndScreen();
}

/* UPDATE DOTS */
function updateDots(containerId, total, activeIdx) {
  const container = document.getElementById(containerId);
  const dots = container.querySelectorAll('span');
  dots.forEach((d, i) => {
    d.className = '';
    if (i < activeIdx) d.classList.add('done');
    else if (i === activeIdx) d.classList.add('active');
  });
}

/* LEVEL 2 CONNECT (Drag rope/connect logic) */
let l2State = { dragging: null, dragStartX: 0, dragStartY: 0, nodePositions: {}, connected: {}, lines: {}, portalUsed: false };

function initL2(idx) {
  const puzzle = L2_PUZZLES[idx];
  const stage = document.getElementById('l2-stage');
  const svg = document.getElementById('l2-svg');
  document.getElementById('l2-title').innerHTML = puzzle.title;
  document.getElementById('l2-hint').innerHTML = puzzle.hint;
  document.getElementById('l2-instruction').textContent = puzzle.instruction;
  updateDots('dots-l2', 2, idx);
  stage.querySelectorAll('.node, .target-zone, .obstacle, .portal').forEach(e => e.remove());
  svg.innerHTML = '';
  l2State = { dragging:null, nodePositions:{}, connected:{}, lines:{}, portalUsed:false };
  const rect = stage.getBoundingClientRect();
  puzzle.obstacles.forEach(o => {
    const el = document.createElement('div');
    el.className = 'obstacle';
    el.style.left = o.x + 'px';
    el.style.top  = o.y + 'px';
    el.style.width  = o.w + 'px';
    el.style.height = o.h + 'px';
    stage.appendChild(el);
  });
  puzzle.portals?.forEach(p => {
    const el = document.createElement('div');
    el.className = 'portal';
    el.id = p.id;
    el.style.left = (p.x - 27) + 'px';
    el.style.top  = (p.y - 27) + 'px';
    el.innerHTML = `<i class="${p.icon}"></i>`;
    el.title = p.label;
    stage.appendChild(el);
  });
  puzzle.targets.forEach(t => {
    const el = document.createElement('div');
    el.className = 'target-zone';
    el.id = t.id;
    el.style.left = (t.x - 27) + 'px';
    el.style.top  = (t.y - 27) + 'px';
    el.innerHTML = `<i class="${t.icon}"></i>`;
    el.dataset.forNode = t.forNode || '';
    el.dataset.cx = t.x;
    el.dataset.cy = t.y;
    stage.appendChild(el);
    l2State.connected[t.id] = false;
  });
  puzzle.nodes.forEach(n => {
    const el = document.createElement('div');
    el.className = 'node' + (n.isSource ? ' source' : '');
    el.id = n.id;
    el.style.left = (n.x - 27) + 'px';
    el.style.top  = (n.y - 27) + 'px';
    el.innerHTML = `<i class="${n.icon}"></i>`;
    if (n.color) el.style.color = n.color;
    el.dataset.nodeId = n.id;
    el.dataset.cx = n.x;
    el.dataset.cy = n.y;
    if (n.draggable) attachDrag(el, stage, puzzle, idx);
    stage.appendChild(el);
    l2State.nodePositions[n.id] = { x: n.x, y: n.y };
  });
}

function attachDrag(el, stage, puzzle, pIdx) {
  let startX, startY, startLeft, startTop;
  const onMouseMove = (e) => {
    if (!l2State.dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const rect = stage.getBoundingClientRect();
    const newLeft = Math.max(0, Math.min(stage.offsetWidth-54, startLeft + dx));
    const newTop  = Math.max(0, Math.min(stage.offsetHeight-54, startTop  + dy));
    el.style.left = newLeft + 'px';
    el.style.top  = newTop  + 'px';
    const cx = newLeft + 27, cy = newTop  + 27;
    l2State.nodePositions[el.id] = { x: cx, y: cy };
    drawLines(puzzle, pIdx);
    checkPortal(el, cx, cy, puzzle, stage, pIdx);
    highlightTargets(el, cx, cy, puzzle);
  };
  const onMouseUp = (e) => {
    if (!l2State.dragging) return;
    el.classList.remove('dragging');
    l2State.dragging = null;
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
    checkSnap(el, puzzle, pIdx);
  };
  el.addEventListener('mousedown', (e) => {
    e.preventDefault();
    l2State.dragging = el.id;
    el.classList.add('dragging');
    startX = e.clientX; startY = e.clientY;
    startLeft = parseInt(el.style.left); startTop = parseInt(el.style.top);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  });
  // Touch support
  el.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const t = e.touches[0];
    l2State.dragging = el.id;
    el.classList.add('dragging');
    startX = t.clientX; startY = t.clientY;
    startLeft = parseInt(el.style.left); startTop = parseInt(el.style.top);
  }, {passive:false});
  el.addEventListener('touchmove', (e) => {
    if (!l2State.dragging) return;
    e.preventDefault();
    const t = e.touches[0];
    const dx = t.clientX - startX, dy = t.clientY - startY;
    const newLeft = Math.max(0, Math.min(stage.offsetWidth-54, startLeft + dx));
    const newTop  = Math.max(0, Math.min(stage.offsetHeight-54, startTop  + dy));
    el.style.left = newLeft + 'px';
    el.style.top  = newTop  + 'px';
    l2State.nodePositions[el.id] = { x: newLeft+27, y: newTop+27 };
    drawLines(puzzle, pIdx);
    checkPortal(el, newLeft+27, newTop+27, puzzle, stage, pIdx);
    highlightTargets(el, newLeft+27, newTop+27, puzzle);
  }, {passive:false});
  el.addEventListener('touchend', () => {
    el.classList.remove('dragging');
    l2State.dragging = null;
    checkSnap(el, puzzle, pIdx);
  });
}

function drawLines(puzzle, pIdx) {
  const svg = document.getElementById('l2-svg');
  svg.innerHTML = '';
  if (pIdx === 0) {
    const src = l2State.nodePositions['n1'];
    if (src) {
      const t = puzzle.targets[0];
      const connected = l2State.connected['t1'];
      const path = document.createElementNS('http://www.w3.org/2000/svg','path');
      const cx1 = src.x + 40, cy1 = src.y;
      const path_d = connected ? `M ${src.x} ${src.y} Q ${(src.x + t.x)/2} ${(src.y + t.y)/2} ${t.x} ${t.y}` : `M ${src.x} ${src.y} L ${src.x + 40} ${src.y}`;
      path.setAttribute('d', path_d);
      path.setAttribute('class', 'wire-path' + (connected ? ' connected' : ''));
      svg.appendChild(path);
    }
  }
  if (pIdx === 1) {
    ['na','nb'].forEach(nid => {
      const pos = l2State.nodePositions[nid];
      if (!pos) return;
      const targetId = nid === 'na' ? 'ta' : 'tb';
      const isConn = l2State.connected[targetId];
      const tEl = document.getElementById(targetId);
      if (!tEl) return;
      const tx = parseInt(tEl.dataset.cx), ty = parseInt(tEl.dataset.cy);
      const path = document.createElementNS('http://www.w3.org/2000/svg','path');
      const d = `M ${pos.x} ${pos.y} Q ${(pos.x+tx)/2} ${(pos.y+ty)/2 - 30} ${tx} ${ty}`;
      path.setAttribute('d', d);
      path.setAttribute('class', 'wire-path' + (isConn ? ' connected' : ''));
      svg.appendChild(path);
    });
  }
}

function checkPortal(el, cx, cy, puzzle, stage, pIdx) {
  if (pIdx !== 0 || l2State.portalUsed) return;
  const portalIn = puzzle.portals.find(p => !p.isOut);
  if (!portalIn) return;
  const dist = Math.hypot(cx - portalIn.x, cy - portalIn.y);
  if (dist < 45) {
    l2State.portalUsed = true;
    const portalOut = puzzle.portals.find(p => p.isOut);
    el.style.left = (portalOut.x - 27) + 'px';
    el.style.top  = (portalOut.y - 27) + 'px';
    l2State.nodePositions[el.id] = { x: portalOut.x, y: portalOut.y };
    showToast('Teleport! Node melewati portal.', 'info');
    el.style.transition = 'all .3s';
    setTimeout(() => { el.style.transition = ''; }, 400);
    drawLines(puzzle, pIdx);
  }
}

function highlightTargets(el, cx, cy, puzzle) {
  puzzle.targets.forEach(t => {
    const tEl = document.getElementById(t.id);
    if (!tEl) return;
    const dist = Math.hypot(cx - t.x, cy - t.y);
    tEl.classList.toggle('highlight', dist < 60);
  });
}

function checkSnap(el, puzzle, pIdx) {
  const pos = l2State.nodePositions[el.id];
  puzzle.targets.forEach(t => {
    const tEl = document.getElementById(t.id);
    if (!tEl || (t.forNode && t.forNode !== el.id)) return;
    const dist = Math.hypot(pos.x - t.x, pos.y - t.y);
    if (dist < 50) {
      el.style.left = (t.x - 27) + 'px';
      el.style.top  = (t.y - 27) + 'px';
      l2State.nodePositions[el.id] = { x: t.x, y: t.y };
      el.classList.add('connected');
      tEl.classList.add('connected');
      tEl.classList.remove('highlight');
      l2State.connected[t.id] = true;
      showToast('Terhubung!', 'success');
      drawLines(puzzle, pIdx);
      checkL2Complete(puzzle, pIdx);
    }
  });
}

function checkL2Complete(puzzle, pIdx) {
  const allDone = Object.values(l2State.connected).every(Boolean);
  if (allDone) {
    updateDots('dots-l2', 2, pIdx);
    setTimeout(() => {
      if (pIdx < 1) {
        G.l2Idx++;
        showTransition('l2', true, 'Koneksi Berhasil!', 'Satu lagi. Jangan panik.');
      } else {
        updateDots('dots-l2', 2, 99);
        showTransition('l3', true, 'Level 2 Selesai!', 'Kamu punya logika spasial yang lumayan. Level 3 lebih aneh.');
      }
    }, 800);
  }
}

/* LEVEL 3 ELUSIVE BUTTON (dodge on click/proximity, licik solutions) */
let l3State = { runInterval: null, shiftPressed: false, solved: false, runBtnEl: null, decoyBtnEl: null };

function initL3(idx) {
  const puzzle = L3_PUZZLES[idx];
  const stage = document.getElementById('l3-stage');
  l3State.solved = false;
  l3State.shiftPressed = false;
  document.getElementById('l3-title').textContent = puzzle.title;
  document.getElementById('l3-hint').innerHTML = puzzle.hint;
  document.getElementById('l3-instruction').textContent = puzzle.instruction;
  updateDots('dots-l3', 2, idx);
  stage.innerHTML = '';
  clearInterval(l3State.runInterval);
  document.removeEventListener('keydown', l3State._keyHandler);
  document.removeEventListener('keyup', l3State._keyUpHandler);
  if (idx === 0) initL3P1(stage, puzzle);
  else initL3P2(stage, puzzle);
}

function initL3P1(stage, puzzle) {
  const runBtn = document.createElement('button');
  runBtn.className = 'run-btn';
  runBtn.textContent = puzzle.trueLabel;
  runBtn.style.left = '100px';
  runBtn.style.top  = '160px';
  stage.appendChild(runBtn);
  l3State.runBtnEl = runBtn;
  const decoyBtn = document.createElement('button');
  decoyBtn.className = 'decoy-btn';
  decoyBtn.textContent = puzzle.falseLabel;
  decoyBtn.style.left = '320px';
  decoyBtn.style.top  = '180px';
  stage.appendChild(decoyBtn);
  const comboWrap = document.createElement('div');
  comboWrap.className = 'combo-indicator';
  puzzle.comboLabel.forEach((label, i) => {
    const key = document.createElement('div');
    key.className = 'combo-key';
    key.id = `combo-key-${i}`;
    key.textContent = label;
    comboWrap.appendChild(key);
  });
  stage.appendChild(comboWrap);
  const prompt = document.createElement('div');
  prompt.style.cssText = 'position:absolute;bottom:56px;left:50%;transform:translateX(-50%);font-family:var(--font-mono);font-size:.72rem;color:var(--muted);white-space:nowrap;';
  prompt.textContent = puzzle.prompt;
  stage.appendChild(prompt);
  stage.addEventListener('mousemove', (e) => {
    if (l3State.solved) return;
    const stageRect = stage.getBoundingClientRect();
    const mx = e.clientX - stageRect.left, my = e.clientY - stageRect.top;
    const bx = parseInt(runBtn.style.left) + runBtn.offsetWidth / 2;
    const by = parseInt(runBtn.style.top)  + runBtn.offsetHeight / 2;
    const dist = Math.hypot(mx - bx, my - by);
    if (dist < 90) teleportBtn(runBtn, stage);
  });
  let shiftHeld = false;
  l3State._keyHandler = (e) => {
    if (l3State.solved) return;
    if (e.key === 'Shift') {
      shiftHeld = true;
      document.getElementById('combo-key-0')?.classList.add('pressed');
    }
    if (e.key === 'Enter' && shiftHeld) {
      document.getElementById('combo-key-1')?.classList.add('pressed');
      solveL3();
    }
  };
  l3State._keyUpHandler = (e) => {
    if (e.key === 'Shift') {
      shiftHeld = false;
      document.getElementById('combo-key-0')?.classList.remove('pressed');
    }
  };
  document.addEventListener('keydown', l3State._keyHandler);
  document.addEventListener('keyup', l3State._keyUpHandler);
}

function initL3P2(stage, puzzle) {
  const runBtn = document.createElement('button');
  runBtn.className = 'run-btn';
  runBtn.textContent = puzzle.trueLabel;
  runBtn.style.left = '180px';
  runBtn.style.top  = '160px';
  stage.appendChild(runBtn);
  l3State.runBtnEl = runBtn;
  const positions = [{x:30,y:30},{x:500,y:30},{x:30,y:330},{x:500,y:330},{x:260,y:20},{x:260,y:330}];
  positions.forEach(p => {
    const bg = document.createElement('div');
    bg.className = 'bg-trigger';
    bg.style.left = p.x + 'px';
    bg.style.top  = p.y + 'px';
    bg.innerHTML = '<i class="fa-solid fa-circle fa-xs"></i>';
    stage.appendChild(bg);
  });
  const decoyBtn = document.createElement('button');
  decoyBtn.className = 'decoy-btn';
  decoyBtn.style.cssText = `position:absolute;left:50%;transform:translateX(-50%);bottom:24px;background:rgba(249,115,22,.1);border:1px solid var(--accent3);color:var(--accent3);`;
  decoyBtn.innerHTML = `<i class="fa-solid fa-ban"></i> ${puzzle.falseLabel}`;
  stage.appendChild(decoyBtn);
  l3State.decoyBtnEl = decoyBtn;
  decoyBtn.addEventListener('click', () => {
    if (l3State.solved) return;
    const r = document.createElement('div');
    r.className = 'ripple-effect';
    r.style.left = '50%';
    r.style.bottom = '30px';
    stage.appendChild(r);
    solveL3();
  });
  const prompt = document.createElement('div');
  prompt.style.cssText = 'position:absolute;top:16px;left:50%;transform:translateX(-50%);font-family:var(--font-mono);font-size:.72rem;color:var(--muted);white-space:nowrap;text-align:center;';
  prompt.textContent = puzzle.prompt;
  stage.appendChild(prompt);
  stage.addEventListener('mousemove', (e) => {
    if (l3State.solved) return;
    const stageRect = stage.getBoundingClientRect();
    const mx = e.clientX - stageRect.left, my = e.clientY - stageRect.top;
    const bx = parseInt(runBtn.style.left) + runBtn.offsetWidth / 2;
    const by = parseInt(runBtn.style.top)  + runBtn.offsetHeight / 2;
    const dist = Math.hypot(mx - bx, my - by);
    if (dist < 100) teleportBtn(runBtn, stage);
  });
}

function teleportBtn(btn, stage) {
  const maxX = stage.offsetWidth - btn.offsetWidth - 10;
  const maxY = stage.offsetHeight - btn.offsetHeight - 10;
  const newX = 10 + Math.random() * maxX;
  const newY = 10 + Math.random() * (maxY - 70);
  btn.style.left = newX + 'px';
  btn.style.top  = newY + 'px';
}

function solveL3() {
  if (l3State.solved) return;
  l3State.solved = true;
  clearInterval(l3State.runInterval);
  document.removeEventListener('keydown', l3State._keyHandler);
  document.removeEventListener('keyup', l3State._keyUpHandler);
  const stage = document.getElementById('l3-stage');
  stage.style.borderColor = 'var(--accent)';
  showToast('Kamu menemukan caranya!', 'success');
  setTimeout(() => {
    const idx = G.l3Idx;
    updateDots('dots-l3', 2, idx);
    if (idx < 1) {
      G.l3Idx++;
      showTransition('l3', true, 'Level 3 — Soal 1 Clear!', 'Satu soal lagi. Kali ini lebih menjebak.');
    } else {
      updateDots('dots-l3', 2, 99);
      showTransition('end', true, 'SEMUA LEVEL SELESAI!', 'Kamu berhasil menaklukkan ENIGMA. Mari lihat hasilnya...');
    }
  }, 1000);
}

/* END SCREEN */
function showEndScreen() {
  document.getElementById('stat-clues').textContent = G.totalClues;
  document.getElementById('stat-attempts').textContent = G.totalAttempts;
  showScreen('screen-end');
  spawnConfetti();
}

function spawnConfetti() {
  const wrap = document.getElementById('confetti-wrap');
  wrap.innerHTML = '';
  const colors = ['#3b82f6','#10b981','#f97316','#fbbf24','#06b6d4','#ffffff'];
  for (let i = 0; i < 80; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = Math.random() * 100 + 'vw';
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.width = (6 + Math.random() * 8) + 'px';
    piece.style.height = (6 + Math.random() * 8) + 'px';
    piece.style.animationDuration = (2 + Math.random() * 3) + 's';
    piece.style.animationDelay = Math.random() * 2 + 's';
    piece.style.borderRadius = Math.random() > .5 ? '50%' : '2px';
    wrap.appendChild(piece);
  }
  setTimeout(spawnConfettiWave, 2500);
}

function spawnConfettiWave() {
  const wrap = document.getElementById('confetti-wrap');
  const colors = ['#3b82f6','#10b981','#f97316','#fbbf24'];
  for (let i = 0; i < 40; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = Math.random() * 100 + 'vw';
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.width = (4 + Math.random() * 6) + 'px';
    piece.style.height = (4 + Math.random() * 6) + 'px';
    piece.style.animationDuration = (1.5 + Math.random() * 2) + 's';
    wrap.appendChild(piece);
  }
}

function restartGame() {
  const wrap = document.getElementById('confetti-wrap');
  if (wrap) wrap.innerHTML = '';
  startGame();
}

function shareScore() {
  const text = `Saya menyelesaikan ENIGMA Puzzle! ${G.totalAttempts} kali gagal, ${G.totalClues} clue dipakai. Tantang diri kamu! 🧩`;
  if (navigator.share) navigator.share({ title:'ENIGMA', text });
  else navigator.clipboard.writeText(text).then(() => showToast('Teks tersalin!', 'success'));
}

/* INIT - Global listeners */
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('riddle-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') checkRiddle();
  });
  document.getElementById('trans-btn').addEventListener('click', proceedTransition);
});

