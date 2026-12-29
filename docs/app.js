/* Álibi: telas, toque, progresso. */
{
  const A = self.Alibi, Art = self.Arte, CASES = self.CASES, $ = id => document.getElementById(id);
  const COLOR = [['#ffc933', '#1b1512'], ['#ff9db0', '#1b1512'], ['#6cc5e8', '#1b1512'], ['#b9a3f2', '#1b1512'], ['#ff8b3d', '#1b1512'], ['#1b1512', '#fffaf0']];
  const KEY = 'alibi-v1', esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const rich = s => esc(s).replace(/\*(.+?)\*/g, '<strong>$1</strong>');
  const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

  /* ---------- progresso ---------- */
  let st = { done: {}, play: {}, made: {}, last: null, seen: false };
  const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.done) st = { ...st, ...v }; } catch (e) { /* sem armazenamento: joga do mesmo jeito */ } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* idem */ } };

  /* ---------- casos inéditos ---------- */
  const NEWV = ['Este caso é novidade,|ninguém leu nem resolveu.|Foi impresso nesta hora|e o primeiro olhar é seu.', 'Mal secou a tinta preta|no papel deste folheto.|Quem matou deixou de pista|cada passo mais discreto.', 'A notícia veio quente,|sem manchete nem autor.|Só as pistas sobre a mesa|e você de investigador.', 'Outro dia, outro mistério,|outro nome no papel.|Quem mentiu para a polícia|não escapa do cordel.'];
  const NEWM = ['uma aposta que nunca foi paga', 'uma carta que chegou aberta', 'um segredo dito alto demais', 'uma chave copiada sem licença', 'um retrato rasgado ao meio', 'uma dívida de jogo', 'uma promessa quebrada na véspera', 'uma testemunha que sabia demais'];
  const dress = (cs, id) => ({ ...cs, id, title: `Caso inédito: ${A.THEMES[cs.theme].n.toLowerCase()}`, verse: NEWV[cs.seed % NEWV.length], motive: NEWM[cs.seed % NEWM.length] });
  let job = null;
  // nos dois níveis mais altos, sorteia entre números que já se sabe que montam rápido
  const seedFor = l => {
    const all = self.SEEDS && SEEDS[l]; if (!all) return 1 + Math.floor(Math.random() * 899999);
    const now = location.hash.slice(1), id = x => `novo-${l}-${x}`, fresh = all.filter(x => !st.done[id(x)] && id(x) !== now), s = fresh.length ? fresh : all.filter(x => id(x) !== now);
    return s[Math.floor(Math.random() * s.length)];
  };
  function make(level, seed, cb) {
    const id = `novo-${level}-${seed}`; if (st.made[id]) return cb(dress(st.made[id], id));
    $('wait').style.setProperty('--lv', COLOR[level][0]); $('wait').showModal();
    let over = false;
    const end = cs => { if (over) return; over = true; job = null; if ($('wait').open) $('wait').close(); if (cs) { for (const k in st.made) if (k.startsWith(`novo-${level}-`)) { delete st.made[k]; if (st.play[k]) delete st.play[k]; } st.made[id] = cs; save(); cb(dress(cs, id)); } else { say('Não deu para montar este caso. Tente outro.'); location.hash = ''; } };
    const slow = () => setTimeout(() => { if (!over) end(A.generate(level, seed, null, 20000)); }, 60);
    try {
      const w = new Worker('engine.js'); job = () => { over = true; w.terminate(); };
      w.onmessage = e => { w.terminate(); end(e.data); }; w.onerror = () => { w.terminate(); slow(); };
      w.postMessage({ level, seed });
    } catch (e) { job = () => { over = true; }; slow(); }
  }
  $('stop').onclick = () => { if (job) job(); job = null; $('wait').close(); location.hash = ''; };
  $('wait').addEventListener('cancel', e => { e.preventDefault(); $('stop').click(); });

  /* ---------- início ---------- */
  const state = cs => st.done[cs.id] ? 'done' : st.play[cs.id] && st.play[cs.id].t > 0 ? 'open' : '';
  function home() {
    document.title = 'Álibi, jogo de detetive';
    $('art').innerHTML = Art.hero(true);
    $('levels').innerHTML = A.LEVELS.map((L, i) => {
      const cs = CASES.filter(c => c.lvl === i), ok = cs.filter(c => st.done[c.id]).length;
      return `<section class="band${i === 5 ? ' dark' : ''}" style="--lv:${COLOR[i][0]};--on:${COLOR[i][1]}"><div><header><h2>${L.n}</h2><p>Mapa ${L.size} × ${L.size}${ok ? `<br>${ok} de ${cs.length} resolvidos` : ''}</p></header><div class="string">` +
        cs.map((c, k) => { const s = state(c), d = st.done[c.id]; return `<a class="book ${s}" href="#${c.id}">${Art.cover(c.theme, i + k)}<b>${c.title}</b><small>${d ? 'Melhor: ' + mmss(d.t) : s ? 'Em andamento' : A.THEMES[c.theme].n}</small>${d ? '<span class="seal">Resolvido</span>' : ''}</a>`; }).join('') +
        `<button class="book new" type="button" data-new="${i}"><b>Caso inédito</b><small>Um mapa e pistas que ninguém jogou ainda.</small><i>Gerar caso ${L.n.toLowerCase()}</i></button></div></div></section>`;
    }).join('');
    const n = CASES.filter(c => st.done[c.id]).length, nx = resume();
    $('score').textContent = n === CASES.length ? 'Todos os 24 casos resolvidos' : `${n} de ${CASES.length} casos resolvidos`;
    $('go').textContent = nx.cont ? 'Continuar a investigação' : n ? 'Abrir o próximo caso' : 'Abrir o primeiro caso';
    $('go').onclick = () => { location.hash = nx.id; };
  }
  function resume() {
    const p = st.last && st.play[st.last]; if (p && p.t > 0 && !st.done[st.last]) return { id: st.last, cont: true };
    return { id: (CASES.find(c => !st.done[c.id]) || CASES[0]).id };
  }
  const about = ['Pistas diretas, mapa pequeno', 'Pistas diretas, mapa um pouco maior', 'Pistas que ligam uma pessoa à outra', 'Distâncias exatas e várias pistas cruzadas', 'Às vezes é preciso testar uma hipótese', 'Pistas vagas e várias hipóteses'];
  $('pk').innerHTML = A.LEVELS.map((L, i) => `<button type="button" data-new="${i}" style="--lv:${COLOR[i][0]};--on:${COLOR[i][1]}"><b>${L.n}</b><i>${L.size} × ${L.size}</i><small>${about[i]}</small></button>`).join('');
  for (const id of ['levels', 'pk']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-new]'); if (b) location.hash = `novo-${b.dataset.new}-${seedFor(+b.dataset.new)}`; });
  const pick = () => { $('pick').showModal(); $('pick').scrollTop = 0; };
  $('gen').onclick = pick;

  /* ---------- jogo ---------- */
  let cs, geo, me, sel = -1, mode = 'note', undo = [], tip = null, bad = null, cur = -1, keys = false, fresh = -1, tick = 0;
  const letter = p => A.name(cs, p)[0], lit = () => me.pos.filter(c => c >= 0).length;

  function open(c) {
    cs = c; geo = A.geometry(cs); undo = []; sel = -1; mode = 'note'; tip = null; bad = null; cur = -1; fresh = -1;
    const old = st.play[cs.id], first = !old || !old.t;
    me = old && old.pos.length === cs.who.length && !(st.done[cs.id] && old.over) ? old : { pos: cs.who.map(() => -1), notes: {}, x: {}, t: 0, h: 0 };
    st.play[cs.id] = me; st.last = cs.id; save();
    const [bg, on] = COLOR[cs.lvl];
    for (const el of [$('game'), $('brief'), $('won')]) { el.style.setProperty('--lv', bg); el.style.setProperty('--on', on); }
    document.title = `${cs.title}, Álibi`; $('name').textContent = cs.title;
    const n = cs.n; $('map').setAttribute('viewBox', `-10 -10 ${n * 100 + 20} ${n * 100 + 20}`);
    $('map').innerHTML = `${Art.board(cs, A)}<g id="hl"></g><g id="mk"></g><g id="tk"></g>`;
    $('home').hidden = true; $('game').hidden = false; $('side').scrollTop = 0; draw(); clock();
    if (first) {
      $('bc').innerHTML = Art.cover(cs.theme, cs.lvl); $('bt').textContent = cs.title; $('bv').innerHTML = cs.verse.split('|').map(esc).join('<br>');
      $('bm').textContent = `${A.LEVELS[cs.lvl].n}, ${cs.n - 1} suspeitos e uma vítima`; $('brief').showModal();
      if (!st.seen) { st.seen = true; save(); $('brief').addEventListener('close', rules, { once: true }); }
    }
  }
  const snap = () => { undo.push(JSON.stringify([me.pos, me.notes, me.x])); if (undo.length > 200) undo.shift(); };
  const clock = () => { $('clock').textContent = mmss(me.t); };
  setInterval(() => { if ($('game').hidden || document.hidden || !me || me.over || document.querySelector('dialog[open]')) return; me.t++; clock(); if (++tick % 5 === 0) save(); }, 1000);

  const rowOf = c => (c / cs.n) | 0, colOf = c => c % cs.n;
  const clash = (c, p) => me.pos.findIndex((d, q) => q !== p && d >= 0 && d !== c && (rowOf(d) === rowOf(c) || colOf(d) === colOf(c)));

  function draw() {
    const n = cs.n, at = c => [colOf(c) * 100, rowOf(c) * 100]; let hl = '', mk = '', tk = '';
    const rect = (c, a) => { const [x, y] = at(c); return `<path d="M${x + 5} ${y + 5}h90v90h-90Z" ${a}/>`; };
    if (sel >= 0) {
      const k = cs.clues[sel], want = [k.o, k.q].filter(v => typeof v === 'string');
      for (const o of cs.objs) if (want.includes(o.t)) hl += `<path d="M${o.x * 100 + 6} ${o.y * 100 + 6}h${o.w * 100 - 12}v${o.h * 100 - 12}h${12 - o.w * 100}Z" fill="none" stroke="${Art.K}" stroke-width="15"/><path d="M${o.x * 100 + 6} ${o.y * 100 + 6}h${o.w * 100 - 12}v${o.h * 100 - 12}h${12 - o.w * 100}Z" fill="none" stroke="#ffe14d" stroke-width="8"/>`;
      if (k.t === 'room' || k.t === 'roomBeside') cs.grid.forEach((r, c) => { if (r === k.r) hl += rect(c, 'fill="#fff" opacity=".42"'); });
    }
    if (tip && tip.cells) for (const c of tip.cells) hl += rect(c, 'class="hot" fill="#ffe14d" fill-opacity=".8" stroke="#1b1512" stroke-width="8"');
    for (let c = 0; c < n * n; c++) {
      if (geo.block[c] || me.pos.includes(c)) continue;
      const [x, y] = at(c), shut = clash(c, -1) >= 0;
      if (me.x[c]) mk += `<path d="M${x + 27} ${y + 24}L${x + 73} ${y + 72}M${x + 73} ${y + 24}L${x + 27} ${y + 72}" stroke="#fffaf0" stroke-width="19"/><path d="M${x + 27} ${y + 24}L${x + 73} ${y + 72}M${x + 73} ${y + 24}L${x + 27} ${y + 72}" stroke="#c5301f" stroke-width="11"/>`;
      else if (shut) mk += `<path d="M${x + 36} ${y + 34}L${x + 64} ${y + 62}M${x + 64} ${y + 34}L${x + 36} ${y + 62}" stroke="${Art.K}" stroke-width="7" opacity=".5"/>`;
      else if (me.notes[c]) me.notes[c].filter(p => me.pos[p] < 0).slice().sort().forEach((p, i, all) => { const cols = all.length > 4 ? 3 : 2, fs = all.length > 4 ? 32 : 42, g = 100 / cols; mk += `<text class="note" x="${x + g * (i % cols) + g / 2}" y="${y + 36 + (i / cols | 0) * (fs - 2)}" text-anchor="middle" font-size="${fs}" fill="${Art.ink(cs.who[p])}">${letter(p)}</text>`; });
    }
    me.pos.forEach((c, p) => { if (c >= 0) { const [x, y] = at(c); tk += `<g${p === fresh ? ' class="drop"' : ''}>${Art.token(cs.who[p], x, y, letter(p))}</g>`; } });
    if (keys && cur >= 0) tk += rect(cur, 'fill="none" stroke="#2b7dbb" stroke-width="11"');
    $('hl').innerHTML = hl; $('mk').innerHTML = mk; $('tk').innerHTML = tk; fresh = -1;

    const top = $('side').scrollTop;
    $('cards').innerHTML = (cs.facts || []).map(f => `<p class="fact${bad && bad.facts ? ' bad' : ''}"><strong>Nota da delegacia.</strong> ${rich(A.factText(cs, f))}</p>`).join('') +
      cs.who.map((w, p) => `<button type="button" class="card${sel === p ? ' on' : ''}${me.pos[p] >= 0 ? ' in' : ''}${bad && bad.bad.includes(p) ? ' bad' : ''}" data-p="${p}" aria-pressed="${sel === p}" style="--tint:${Art.tint(w)};--who:${Art.ink(w)}">${Art.portrait(w)}<h3 style="color:${Art.ink(w)}">${A.name(cs, p)}</h3><span>${rich(A.clueText(cs, p))}</span>${bad && bad.bad.includes(p) ? '<span class="flag">Esta pista não bate.</span>' : ''}</button>`).join('');
    $('side').scrollTop = top;
    document.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
    $('undo').disabled = !undo.length || me.over; $('hint').disabled = !!me.over;
    $('close').hidden = lit() < cs.who.length; $('close').textContent = me.over ? 'Ver o desfecho' : 'Fechar o caso';
    $('tip').hidden = !tip;
    if (tip) $('tip').innerHTML = `<p>${tip.html}</p><div>${tip.act ? `<button class="btn" type="button" data-t="act">${tip.act}</button>` : ''}<button class="btn alt" type="button" data-t="no">Fechar</button></div>`;
  }

  let hush; const say = t => { const e = $('toast'); e.textContent = t; e.classList.toggle('up', !$('close').hidden); e.classList.add('show'); clearTimeout(hush); hush = setTimeout(() => e.classList.remove('show'), 2400); };
  const cap = s => s[0].toUpperCase() + s.slice(1);

  function put(p, c) {
    const there = me.pos.indexOf(c), q = me.pos.findIndex((d, i) => i !== p && i !== there && d >= 0 && (rowOf(d) === rowOf(c) || colOf(d) === colOf(c)));
    if (q >= 0) return say(`${rowOf(me.pos[q]) === rowOf(c) ? 'Esta linha' : 'Esta coluna'} já é de ${A.name(cs, q)}.`);
    snap(); if (there >= 0) me.pos[there] = -1; me.pos[p] = c; delete me.x[c]; fresh = p; sel = -1; bad = null; tip = null; save(); draw();
    if (lit() === cs.who.length) say('Todos no mapa. Feche o caso para conferir.');
  }
  function act(c, long) {
    if (me.over) return;
    const there = me.pos.indexOf(c), o = geo.obj[c];
    if (geo.block[c]) return say(`${cap(A.strip(A.OBJ[o].a))}: ninguém cabe nesta casa.`);
    if (mode === 'x') return;
    if (there >= 0 && (sel < 0 || sel === there)) { snap(); me.pos[there] = -1; sel = there; bad = null; save(); return draw(); }
    if (sel < 0) return say('Escolha uma pessoa nas pistas primeiro.');
    if (mode === 'put' || long) return put(sel, c);
    if (there >= 0 || clash(c, -1) >= 0) return say('Esta casa já está descartada.');
    snap(); const l = me.notes[c] || []; me.notes[c] = l.includes(sel) ? l.filter(p => p !== sel) : [...l, sel]; if (!me.notes[c].length) delete me.notes[c]; delete me.x[c];
    if (!st.held) { st.held = true; say('Anotado. Para colocar de vez, segure o dedo na casa.'); }
    save(); draw();
  }

  /* toque no mapa: um toque age; no modo riscar, arrastar risca várias casas; no rascunho e no colocar, segurar coloca */
  const map = $('map'); let drag = null, hold;
  const cellAt = e => { const b = map.getBoundingClientRect(), u = (cs.n * 100 + 20) / b.width, x = Math.floor(((e.clientX - b.left) * u - 10) / 100), y = Math.floor(((e.clientY - b.top) * u - 10) / 100); return x < 0 || y < 0 || x >= cs.n || y >= cs.n ? -1 : y * cs.n + x; };
  const strike = c => { if (c < 0 || geo.block[c] || me.pos.includes(c) || !!me.x[c] === drag.set) return; if (!drag.saved) { snap(); drag.saved = true; } if (drag.set) me.x[c] = 1; else delete me.x[c]; draw(); };
  map.addEventListener('pointerdown', e => {
    if (e.button) return; const c = cellAt(e); keys = false; if (c < 0 || me.over) return; drag = { c, set: !me.x[c] };
    try { map.setPointerCapture(e.pointerId); } catch (x) { /* sem captura */ }
    if (mode === 'x') { if (geo.block[c] || me.pos.includes(c)) act(c); else strike(c); }
    else hold = setTimeout(() => { if (drag) { drag = null; act(c, true); } }, 480);
  });
  map.addEventListener('pointermove', e => { if (!drag) return; const c = cellAt(e); if (mode === 'x') strike(c); else if (c !== drag.c) { clearTimeout(hold); drag = null; } });
  const up = e => { clearTimeout(hold); if (!drag) return; const d = drag; drag = null; if (mode === 'x') return save(); if (e.type === 'pointerup') act(d.c); };
  map.addEventListener('pointerup', up); map.addEventListener('pointercancel', up);
  map.addEventListener('contextmenu', e => e.preventDefault());
  map.addEventListener('keydown', e => {
    const m = { ArrowUp: -cs.n, ArrowDown: cs.n, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (m) { e.preventDefault(); keys = true; if (cur < 0) cur = 0; else { const t = cur + m; if (t >= 0 && t < cs.n * cs.n && (Math.abs(m) > 1 || rowOf(t) === rowOf(cur))) cur = t; } draw(); }
    else if ((e.key === 'Enter' || e.key === ' ') && cur >= 0) { e.preventDefault(); if (mode === 'x') { drag = { set: !me.x[cur] }; strike(cur); drag = null; save(); } else act(cur); }
  });

  $('cards').addEventListener('click', e => { const b = e.target.closest('.card'); if (!b || me.over) return; const p = +b.dataset.p; sel = sel === p ? -1 : p; if (mode === 'x') mode = 'note'; if (tip && tip.p !== p) tip = null; draw(); const f = document.querySelector(`.card[data-p="${p}"]`); if (f) f.focus({ preventScroll: true }); });
  $('tools').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; mode = b.dataset.m; if (mode === 'x') sel = -1; draw(); });
  $('undo').onclick = () => { if (!undo.length) return; [me.pos, me.notes, me.x] = JSON.parse(undo.pop()); bad = null; tip = null; save(); draw(); };
  $('redo').onclick = () => { if (me.over) { delete st.play[cs.id]; return open(cs); } if (!lit() && !Object.keys(me.x).length && !Object.keys(me.notes).length) return say('O mapa já está limpo.'); snap(); me.pos = me.pos.map(() => -1); me.notes = {}; me.x = {}; sel = -1; bad = null; tip = null; save(); draw(); say('Mapa limpo. Desfazer traz tudo de volta.'); };
  $('back').onclick = () => { location.hash = ''; };

  /* ---------- dica ---------- */
  $('hint').onclick = () => {
    const h = A.hint(cs, me.pos); if (!h) return say('Todos já estão no lugar certo.');
    me.h++; save(); $('side').scrollTop = 0; bad = null;
    if (h.wrong !== undefined) { const p = h.wrong; sel = -1; tip = { p, html: `<strong>${A.name(cs, p)}</strong> está fora do lugar. Releia a pista e compare com as outras.`, act: 'Tirar do mapa', cells: [me.pos[p]], run() { snap(); me.pos[p] = -1; sel = p; } }; }
    else { const nm = A.name(cs, h.p), k = h.cells.length; sel = h.p; if (mode === 'x') mode = 'note'; tip = { p: h.p, cells: h.cells, html: k === 1 ? `<strong>${nm}</strong> já tem lugar certo: só a casa marcada combina com a pista e com quem está no mapa.` : `Olhe para <strong>${nm}</strong>. Pela pista, restam as ${k} casas marcadas. ${esc(h.why)}`, act: 'Colocar para mim', run() { put(h.p, h.cell); } }; }
    draw();
  };
  $('tip').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; const t = tip; tip = null; if (b.dataset.t === 'act') t.run(); save(); draw(); });

  /* ---------- fechar o caso ---------- */
  const killer = () => { const v = cs.who.length - 1; return cs.sol.findIndex((c, p) => p < v && cs.grid[c] === cs.grid[cs.sol[v]]); };
  $('close').onclick = () => {
    if (me.over) return won();
    const r = A.broken(cs, me.pos);
    if (r.bad.length || r.facts) { bad = r; tip = null; sel = -1; draw(); $('side').scrollTop = 0; const n = r.bad.length + (r.facts ? 1 : 0); say(n === 1 ? 'Ainda não: uma pista não bate.' : `Ainda não: ${n} pistas não batem.`); const f = document.querySelector('.card.bad'); if (f) f.scrollIntoView({ block: 'nearest' }); return; }
    me.over = true; const d = st.done[cs.id]; st.done[cs.id] = { t: d ? Math.min(d.t, me.t) : me.t, h: d ? Math.min(d.h, me.h) : me.h }; save(); draw(); won();
  };
  function won() {
    const k = killer(), f = A.CAST[cs.who[k]][1] === 'f', w = cs.who[k]; let bars = '';
    for (let x = -46; x < 150; x += 17) bars += `<path d="M${x} -2L${x + 6} -2L${x + 5} 104L${x + 1} 104Z" fill="${Art.K}"/><path d="M${x + 2} 6L${x + 3.4} 40L${x + 2} 70Z" fill="#fffaf0"/>`;
    $('wc').innerHTML = `<svg viewBox="-40 0 180 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-60 0h240v100h-240Z" fill="${Art.tint(w)}"/>${Art.face(w, false)}${bars}<path d="M-60 0h240v7h-240ZM-60 92h240v8h-240Z" fill="${Art.K}"/></svg>`;
    $('wt').textContent = `Foi ${A.name(cs, k)}`;
    $('wm').innerHTML = `${rich(cap(`${f ? 'ela' : 'ele'} estava a sós com ${A.name(cs, cs.who.length - 1)} ${A.inRoom(cs, cs.grid[cs.sol[k]])}.`))} O motivo: ${esc(cs.motive)}.`;
    $('ws').innerHTML = `<p><b>${mmss(me.t)}</b>de investigação</p><p><b>${me.h}</b>${me.h === 1 ? 'dica usada' : 'dicas usadas'}</p>`;
    $('next').textContent = cs.id.startsWith('novo') ? 'Gerar outro caso' : 'Próximo caso'; $('won').showModal();
  }
  $('next').onclick = () => {
    $('won').close(); if (cs.id.startsWith('novo')) return pick();
    const i = CASES.findIndex(c => c.id === cs.id), nx = [...CASES.slice(i + 1), ...CASES.slice(0, i)].find(c => !st.done[c.id]); location.hash = nx ? nx.id : '';
  };
  $('list').onclick = () => { $('won').close(); location.hash = ''; };
  $('copy').onclick = async () => { const t = `Álibi: resolvi "${cs.title}" (${A.LEVELS[cs.lvl].n.toLowerCase()}) em ${mmss(me.t)}, ${me.h ? `com ${me.h} dica${me.h > 1 ? 's' : ''}` : 'sem dicas'}.`; try { await navigator.clipboard.writeText(t); $('copy').textContent = 'Copiado'; } catch (e) { $('copy').textContent = 'Não deu para copiar'; } setTimeout(() => { $('copy').textContent = 'Copiar resultado'; }, 1800); };

  /* ---------- como jogar ---------- */
  function rules() {
    const sq = (x, y, f) => `<path d="M${x} ${y}h100v100h-100Z" fill="${f}"/>`, xx = (x, y) => `<path d="M${x + 30} ${y + 30}l40 40m0 -40l-40 40" stroke="${Art.K}" stroke-width="10"/>`, gd = '<path d="M100 0V300M200 0V300M0 100H300M0 200H300" stroke="#1b1512" stroke-width="5"/>';
    const fig = s => `<svg viewBox="-10 -10 320 320" aria-hidden="true">${s}</svg>`, all = f => [0, 1, 2].flatMap(y => [0, 1, 2].map(x => sq(x * 100, y * 100, f(x, y)))).join('');
    const P = '#f5e6c4', Q = '#a8d06c';
    const R = [
      ['Um por linha e por coluna', 'Cada linha e cada coluna do mapa tem exatamente uma pessoa. Ao colocar alguém, o resto da linha e da coluna se risca sozinho.', fig(all(() => P) + gd + Art.token('dalva', 100, 100, 'D') + [[100, 0], [0, 100], [200, 100], [100, 200]].map(a => xx(...a)).join(''))],
      ['Onde dá para ficar', 'Cadeira, banco, sofá, cama, rede, tapete, toalha e esteira aceitam gente. Casa escurecida, com mesa, caixa ou planta, não aceita ninguém.', fig(all((x, y) => y === 0 && x === 0 || x === 2 && y === 2 ? '#c4b79c' : P) + gd + Art.sprite('planta') + `<g transform="translate(100 100)">${Art.sprite('cadeira')}</g><g transform="translate(200 200)">${Art.sprite('caixa')}</g>`)],
      ['Ao lado', 'É a casa vizinha, sem contar a diagonal, e sempre dentro do mesmo ambiente: parede separa. Canto é onde duas paredes se encontram.', fig(all(x => x === 2 ? Q : P) + gd + `<path d="M200 0V300" stroke="#1b1512" stroke-width="18"/><g transform="translate(100 100)">${Art.sprite('barril')}</g>` + [[100, 0], [0, 100], [100, 200]].map(a => `<circle cx="${a[0] + 50}" cy="${a[1] + 50}" r="20" fill="#2f8140"/>`).join('') + xx(200, 100))],
      ['Quem é o culpado', 'A vítima estava a sós com quem cometeu o crime. No ambiente dela há só mais uma pessoa: essa.', fig(all((x, y) => y > 0 && x < 2 ? '#ee9f98' : P) + gd + '<path d="M0 100H200V300" fill="none" stroke="#1b1512" stroke-width="18"/>' + Art.token('valdemar', 0, 100, 'V') + Art.token('firmino', 100, 200, 'F'))],
      ['Ferramentas', 'Toque em uma pessoa e depois na casa: o Rascunho anota a inicial dela. Para colocar de vez, segure o dedo na casa ou use Colocar. Riscar descarta casas, e dá para arrastar.', fig(all(() => P) + gd + '<g font-family="Alfa Slab One,serif" font-size="58" text-anchor="middle"><text x="50" y="70" fill="#c5301f">A</text><text x="150" y="170" fill="#1c5fae">B</text><text x="250" y="70" fill="#c5301f">A</text></g>' + [[100, 0], [0, 200], [200, 200]].map(a => `<path d="M${a[0] + 25} ${a[1] + 25}l50 50m0 -50l-50 50" stroke="#c5301f" stroke-width="13"/>`).join(''))]
    ];
    $('rl').innerHTML = R.map(r => `<div class="rule">${r[2]}<div><h3>${r[0]}</h3><p>${r[1]}</p></div></div>`).join(''); if (!$('how').open) $('how').showModal(); $('how').scrollTop = 0;
  }
  $('help').onclick = rules; $('rules').onclick = rules;
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target.closest('[data-close]') || (e.target === d && d.id !== 'wait')) d.close(); }));
  $('wi').innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${Art.sprite('mala')}</svg>`;

  /* ---------- endereço: #caso-7 abre um caso, #novo-3-1234 gera sempre o mesmo caso inédito ---------- */
  function route() {
    const h = location.hash.slice(1), m = /^novo-([0-5])-(\d{1,6})$/.exec(h), c = CASES.find(x => x.id === h);
    document.querySelectorAll('dialog[open]').forEach(d => d.close()); if (job) { job(); job = null; }
    if (c) return open(c);
    if (m) { home(); $('home').hidden = false; $('game').hidden = true; return make(+m[1], +m[2], open); }
    $('game').hidden = true; $('home').hidden = false; home(); scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  load(); route();
}
