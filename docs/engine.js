/* Álibi: motor do jogo.
   Gera mapas, sorteia a solução, escolhe as pistas e prova por dedução que só existe uma resposta.
   Roda igual na página, em um Worker e no Node (tools/build-cases.mjs). */
(function (root) {
  'use strict';

  /* ---------- objetos ---------- */
  // on: frase de quem ocupa a casa (o objeto deixa a casa livre). Sem "on", o objeto bloqueia a casa.
  const OBJ = {
    cadeira: { a: 'uma cadeira', on: 'sentad@ em', sz: [[1, 1]] },
    banco: { a: 'um banco', on: 'sentad@ em', sz: [[2, 1], [1, 2]] },
    sofa: { a: 'um sofá', on: 'sentad@ em', sz: [[2, 1]] },
    cama: { a: 'uma cama', on: 'deitad@ em', sz: [[2, 1], [1, 2]] },
    rede: { a: 'uma rede', on: 'deitad@ em', sz: [[2, 1]] },
    tapete: { a: 'um tapete', on: 'sobre', sz: [[2, 1], [1, 2], [2, 2]] },
    toalha: { a: 'uma toalha', on: 'sobre', sz: [[1, 2], [2, 1]] },
    esteira: { a: 'uma esteira', on: 'em cima de', sz: [[1, 2]] },
    mesa: { a: 'uma mesa', sz: [[2, 1], [1, 2], [1, 1]] },
    balcao: { a: 'um balcão', sz: [[2, 1], [3, 1], [1, 2]] },
    planta: { a: 'um vaso de planta', sz: [[1, 1]] },
    arbusto: { a: 'um arbusto', sz: [[1, 1]] },
    arvore: { a: 'uma árvore', sz: [[1, 1]] },
    coqueiro: { a: 'um coqueiro', sz: [[1, 1]] },
    caixa: { a: 'uma caixa', sz: [[1, 1]] },
    barril: { a: 'um barril', sz: [[1, 1]] },
    estante: { a: 'uma estante', sz: [[1, 1], [2, 1]] },
    fogao: { a: 'um fogão', sz: [[1, 1]] },
    estatua: { a: 'uma estátua', sz: [[1, 1]] },
    piano: { a: 'um piano', sz: [[1, 1]] },
    relogio: { a: 'um relógio', sz: [[1, 1]] },
    mala: { a: 'uma mala', sz: [[1, 1]] },
    fogueira: { a: 'uma fogueira', sz: [[1, 1]] },
    poco: { a: 'um poço', sz: [[1, 1]] },
    vaca: { a: 'uma vaca', sz: [[1, 1]] },
    guardasol: { a: 'um guarda-sol', sz: [[1, 1]] },
    halteres: { a: 'um suporte de halteres', sz: [[1, 1]] },
    armario: { a: 'um armário', sz: [[1, 1]] }
  };

  /* ---------- cenários: [nome, preposição, piso, objetos] ---------- */
  const THEMES = {
    padaria: { n: 'Padaria', rooms: [
      ['Loja', 'na', 'tile', 'balcao mesa cadeira cadeira planta'],
      ['Cozinha', 'na', 'check', 'fogao mesa caixa barril fogao'],
      ['Depósito', 'no', 'stone', 'caixa barril estante caixa tapete'],
      ['Calçada', 'na', 'street', 'banco arvore mesa cadeira cadeira'],
      ['Escritório', 'no', 'wood', 'mesa cadeira estante tapete planta'],
      ['Quintal', 'no', 'grass', 'arbusto barril arvore banco'],
      ['Quarto', 'no', 'carpet', 'cama armario tapete planta']] },
    sitio: { n: 'Sítio', rooms: [
      ['Varanda', 'na', 'wood', 'rede planta cadeira cadeira barril'],
      ['Curral', 'no', 'dirt', 'vaca vaca barril caixa banco'],
      ['Horta', 'na', 'grass', 'arbusto arbusto poco arvore toalha'],
      ['Cozinha', 'na', 'check', 'fogao mesa cadeira cadeira tapete'],
      ['Quarto', 'no', 'carpet', 'cama armario tapete planta'],
      ['Sala', 'na', 'plank', 'sofa tapete relogio mesa cadeira'],
      ['Pomar', 'no', 'meadow', 'arvore arvore rede banco arbusto']] },
    praia: { n: 'Praia', rooms: [
      ['Areia', 'na', 'sand', 'guardasol toalha toalha cadeira coqueiro'],
      ['Quiosque', 'no', 'wood', 'balcao cadeira cadeira fogao caixa'],
      ['Calçadão', 'no', 'wave', 'banco coqueiro banco coqueiro'],
      ['Jardim', 'no', 'grass', 'arbusto coqueiro rede arbusto'],
      ['Pousada', 'na', 'tile', 'cama armario tapete planta mala'],
      ['Varanda', 'na', 'plank', 'rede mesa cadeira planta'],
      ['Garagem', 'na', 'stone', 'barril caixa banco estante']] },
    academia: { n: 'Academia', rooms: [
      ['Musculação', 'na', 'rubber', 'halteres banco banco halteres armario'],
      ['Cardio', 'no', 'plank', 'esteira esteira planta esteira'],
      ['Recepção', 'na', 'tile', 'balcao sofa planta cadeira tapete'],
      ['Vestiário', 'no', 'check', 'armario armario banco mala'],
      ['Lanchonete', 'na', 'wood', 'balcao cadeira cadeira mesa caixa'],
      ['Sala de luta', 'na', 'carpet', 'tapete tapete halteres banco'],
      ['Pátio', 'no', 'grass', 'arvore banco arbusto toalha']] },
    junina: { n: 'Festa junina', rooms: [
      ['Arraial', 'no', 'dirt', 'fogueira banco banco barril arvore'],
      ['Barraca', 'na', 'plank', 'balcao caixa barril cadeira'],
      ['Igreja', 'na', 'tile', 'banco banco estatua tapete planta'],
      ['Coreto', 'no', 'wood', 'cadeira cadeira piano tapete'],
      ['Cozinha', 'na', 'check', 'fogao mesa cadeira caixa'],
      ['Pomar', 'no', 'meadow', 'arvore arbusto rede poco'],
      ['Paiol', 'no', 'stone', 'caixa barril tapete caixa']] },
    biblioteca: { n: 'Biblioteca', rooms: [
      ['Leitura', 'na sala de', 'wood', 'mesa cadeira cadeira tapete planta'],
      ['Acervo', 'no', 'stone', 'estante estante caixa banco'],
      ['Sala infantil', 'na', 'carpet', 'tapete tapete estante cadeira'],
      ['Diretoria', 'na', 'plank', 'mesa cadeira relogio sofa'],
      ['Pátio', 'no', 'grass', 'banco arvore arbusto banco'],
      ['Café', 'no', 'check', 'balcao cadeira cadeira planta'],
      ['Saguão', 'no', 'tile', 'estatua balcao banco planta']] },
    hotel: { n: 'Hotel', rooms: [
      ['Recepção', 'na', 'tile', 'balcao sofa mala planta relogio'],
      ['Quarto', 'no', 'carpet', 'cama armario tapete mala'],
      ['Restaurante', 'no', 'wood', 'mesa cadeira cadeira cadeira planta'],
      ['Jardim', 'no', 'grass', 'arbusto arvore banco estatua'],
      ['Cozinha', 'na', 'check', 'fogao mesa caixa barril tapete'],
      ['Salão', 'no', 'plank', 'piano tapete cadeira cadeira sofa'],
      ['Terraço', 'no', 'stone', 'rede planta toalha cadeira']] },
    estacao: { n: 'Estação', rooms: [
      ['Plataforma', 'na', 'street', 'banco banco mala relogio caixa'],
      ['Vagão', 'no', 'wood', 'cadeira cadeira mesa mala cama'],
      ['Bilheteria', 'na', 'tile', 'balcao cadeira estante tapete'],
      ['Oficina', 'na', 'stone', 'barril caixa mesa banco'],
      ['Sala de espera', 'na', 'plank', 'sofa planta cadeira tapete mala'],
      ['Praça', 'na', 'grass', 'arvore banco estatua arbusto'],
      ['Café', 'no', 'check', 'balcao cadeira cadeira fogao']] },
    teatro: { n: 'Teatro', rooms: [
      ['Palco', 'no', 'plank', 'piano tapete cadeira estatua'],
      ['Plateia', 'na', 'carpet', 'cadeira cadeira cadeira cadeira planta'],
      ['Camarim', 'no', 'tile', 'sofa armario mesa cadeira mala'],
      ['Coxia', 'na', 'stone', 'caixa caixa barril banco'],
      ['Saguão', 'no', 'check', 'balcao tapete planta sofa relogio'],
      ['Jardim', 'no', 'grass', 'arbusto banco arvore'],
      ['Oficina', 'na', 'wood', 'mesa caixa estante tapete']] },
    barco: { n: 'Barco', rooms: [
      ['Redário', 'no', 'wood', 'rede rede mala rede'],
      ['Proa', 'na', 'plank', 'barril caixa banco toalha'],
      ['Cozinha', 'na', 'check', 'fogao mesa cadeira caixa'],
      ['Cabine', 'na', 'carpet', 'cama armario relogio tapete'],
      ['Porão', 'no', 'stone', 'caixa barril caixa mala tapete'],
      ['Bar', 'no', 'tile', 'balcao cadeira cadeira planta'],
      ['Cais', 'no', 'street', 'banco barril coqueiro caixa']] },
    casarao: { n: 'Casarão', rooms: [
      ['Sala', 'na', 'plank', 'sofa piano tapete relogio planta'],
      ['Quarto', 'no', 'carpet', 'cama armario tapete planta'],
      ['Jantar', 'na sala de', 'wood', 'mesa cadeira cadeira cadeira'],
      ['Jardim', 'no', 'grass', 'arbusto estatua banco arvore'],
      ['Cozinha', 'na', 'check', 'fogao mesa barril cadeira'],
      ['Biblioteca', 'na', 'tile', 'estante estante cadeira tapete'],
      ['Adega', 'na', 'stone', 'barril barril caixa banco']] },
    museu: { n: 'Museu', rooms: [
      ['Galeria', 'na', 'tile', 'estatua banco estatua tapete'],
      ['Saguão', 'no', 'check', 'balcao planta sofa relogio'],
      ['Reserva', 'na', 'stone', 'caixa caixa estante mesa tapete'],
      ['Jardim', 'no', 'grass', 'arbusto estatua banco arvore'],
      ['Café', 'no', 'wood', 'mesa cadeira cadeira balcao'],
      ['Ateliê', 'no', 'plank', 'mesa cadeira estatua tapete'],
      ['Auditório', 'no', 'carpet', 'cadeira cadeira piano cadeira']] }
  };

  /* ---------- elenco ---------- */
  const CAST = {
    alcides: ['Alcides', 'm'], aurora: ['Aurora', 'f'], benedito: ['Benedito', 'm'], beatriz: ['Beatriz', 'f'],
    cicero: ['Cícero', 'm'], carmela: ['Carmela', 'f'], damiao: ['Damião', 'm'], dalva: ['Dalva', 'f'],
    elias: ['Elias', 'm'], eulalia: ['Eulália', 'f'], firmino: ['Firmino', 'm'], filomena: ['Filomena', 'f'],
    genival: ['Genival', 'm'], graca: ['Graça', 'f'], heitor: ['Heitor', 'm'], hilda: ['Hilda', 'f'],
    valdemar: ['Valdemar', 'm'], violeta: ['Violeta', 'f'], vicente: ['Vicente', 'm'], vanda: ['Vanda', 'f']
  };
  const PAIRS = ['alcides aurora', 'benedito beatriz', 'cicero carmela', 'damiao dalva', 'elias eulalia',
    'firmino filomena', 'genival graca', 'heitor hilda'].map(s => s.split(' '));
  const VICTIMS = ['valdemar', 'violeta', 'vicente', 'vanda'];

  /* ---------- níveis ----------
     max: técnica mais difícil permitida (ver "solve"); need: quantas vezes cada técnica precisa aparecer. */
  const LEVELS = [
    { k: 'muito-facil', n: 'Muito fácil', size: 5, rooms: 3, max: 2, kinds: { room: 3, on: 4, beside: 4, only: 2 }, need: () => true },
    { k: 'facil', n: 'Fácil', size: 6, rooms: 4, max: 3, kinds: { room: 3, on: 3, beside: 4, only: 3, alone: 2, corner: 1, roomBeside: 1 }, need: u => u[2] >= 2 },
    { k: 'medio', n: 'Médio', size: 7, rooms: 5, max: 3, kinds: { room: 2, on: 3, beside: 3, beside2: 2, only: 2, alone: 2, same: 2, dir: 3, corner: 1 }, need: (u, r) => u[3] >= 2 && r >= 2 },
    { k: 'dificil', n: 'Difícil', size: 8, rooms: 6, max: 4, kinds: { room: 1, on: 3, beside: 3, beside2: 2, only: 2, alone: 1, same: 2, dir: 3, exact: 2, count: 2, corner: 2, line: 2 }, need: (u, r) => u[4] >= 1 && u[3] >= 2 && r >= 2 },
    { k: 'especialista', n: 'Especialista', size: 9, rooms: 6, max: 5, kinds: { on: 3, beside: 3, beside2: 3, only: 2, alone: 1, same: 2, dir: 3, exact: 3, count: 2, corner: 2, line: 2, notroom: 1 }, need: (u, r) => u[5] >= 1 && u[5] <= 4 && r >= 3 },
    { k: 'mestre', n: 'Mestre', size: 9, rooms: 7, max: 5, kinds: { on: 2, beside: 2, beside2: 3, only: 1, alone: 1, same: 2, diff: 1, dir: 4, exact: 3, count: 3, corner: 2, line: 3, notroom: 2 }, need: (u, r) => u[5] >= 5 && u[5] <= 16 && r >= 4 }
  ];

  /* ---------- utilidades ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.int = n => Math.floor(f() * n);
    f.pick = a => a[f.int(a.length)];
    f.shuffle = arr => { const b = arr.slice(); for (let i = b.length - 1; i > 0; i--) { const j = f.int(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    return f;
  }

  /* ---------- geometria derivada de um caso ---------- */
  function geometry(cs) {
    const n = cs.n, C = n * n, room = cs.grid, obj = new Array(C).fill(null), block = new Uint8Array(C);
    for (const o of cs.objs) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) {
      obj[y * n + x] = o.t; if (!OBJ[o.t].on) block[y * n + x] = 1;
    }
    const beside = [], corner = new Uint8Array(C), near = [];
    for (let c = 0; c < C; c++) {
      const x = c % n, y = (c / n) | 0, s = new Set(), nb = [];
      const wall = (dx, dy) => { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= n || Y >= n) return true; const d = Y * n + X; if (room[d] !== room[c]) return true; nb.push(d); if (block[d]) s.add(obj[d]); return false; };
      const l = wall(-1, 0), r = wall(1, 0), u = wall(0, -1), d = wall(0, 1);
      corner[c] = (l || r) && (u || d) ? 1 : 0;
      beside.push(s); near.push(nb);
    }
    const rowHas = [], colHas = [];
    for (let i = 0; i < n; i++) { rowHas.push(new Set()); colHas.push(new Set()); }
    for (let c = 0; c < C; c++) if (obj[c]) { rowHas[(c / n) | 0].add(obj[c]); colHas[c % n].add(obj[c]); }
    return { n, C, room, obj, block, beside, corner, near, rowHas, colHas, R: cs.rooms.length };
  }

  /* ---------- geração do mapa ---------- */
  function makeLayout(r, theme, n, nRooms) {
    // divide em retângulos e depois junta alguns, para aparecerem ambientes em L
    let rects = [[0, 0, n, n]];
    const extra = n >= 7 ? 1 + r.int(2) : r.int(2), goal = nRooms + extra;
    for (let guard = 0; rects.length < goal && guard < 200; guard++) {
      rects.sort((a, b) => b[2] * b[3] - a[2] * a[3]);
      const i = r() < .8 ? 0 : r.int(rects.length), [x, y, w, h] = rects[i];
      const vert = w === h ? r() < .5 : w > h, len = vert ? w : h;
      if (len < 4) continue;
      const cut = 2 + r.int(len - 3);
      rects.splice(i, 1, ...(vert ? [[x, y, cut, h], [x + cut, y, w - cut, h]] : [[x, y, w, cut], [x, y + cut, w, h - cut]]));
    }
    if (rects.length < nRooms) return null;
    const grid = new Array(n * n);
    rects.forEach(([x, y, w, h], i) => { for (let a = y; a < y + h; a++) for (let b = x; b < x + w; b++) grid[a * n + b] = i; });
    let ids = rects.map((_, i) => i);
    while (ids.length > nRooms) {
      const area = id => grid.reduce((s, v) => s + (v === id), 0);
      const small = ids.slice().sort((a, b) => area(a) - area(b))[0], nb = new Map();
      grid.forEach((v, c) => { if (v !== small) return; const x = c % n, y = (c / n) | 0;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= n || Y >= n) return; const u = grid[Y * n + X]; if (u !== small) nb.set(u, (nb.get(u) || 0) + 1); }); });
      const to = [...nb.keys()].sort((a, b) => area(a) - area(b))[0];
      grid.forEach((v, c) => { if (v === small) grid[c] = to; });
      ids = ids.filter(i => i !== small);
    }
    const map = new Map(); grid.forEach((v, c) => { if (!map.has(v)) map.set(v, map.size); grid[c] = map.get(v); });
    if (map.size !== nRooms) return null;

    const rooms = r.shuffle(THEMES[theme].rooms.map((_, i) => i)).slice(0, nRooms);
    const taken = new Uint8Array(n * n), blocked = new Uint8Array(n * n), objs = [], total = {};
    for (let id = 0; id < nRooms; id++) {
      const cells = []; grid.forEach((v, c) => { if (v === id) cells.push(c); });
      const A = cells.length, list = THEMES[theme].rooms[rooms[id]][3].split(' ');
      let bl = 0, sp = 0; const maxB = Math.max(1, Math.round(A * .32)), maxS = Math.max(1, Math.round(A * .34));
      const queue = [...list, ...r.shuffle(list)];
      for (const t of queue) {
        const m = OBJ[t], on = !!m.on;
        if ((total[t] || 0) >= (t === 'cadeira' ? 5 : 3)) continue;
        const opts = [];
        for (const [w, h] of m.sz) {
          if (on ? sp + w * h > maxS : bl + w * h > maxB) continue;
          for (const c of cells) {
            const x = c % n, y = (c / n) | 0; let ok = x + w <= n && y + h <= n, walls = 0, table = 0;
            for (let b = y; ok && b < y + h; b++) for (let a = x; a < x + w; a++) if (grid[b * n + a] !== id || taken[b * n + a]) { ok = false; break; }
            if (!ok) continue;
            for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const X = a + dx, Y = b + dy; if (X < 0 || Y < 0 || X >= n || Y >= n || grid[Y * n + X] !== id) walls++;
              else if (blocked[Y * n + X]) table++;
            }
            let s = r() * 2;
            if (t === 'cadeira') s += table * 2; else if (t === 'tapete' || t === 'fogueira' || t === 'toalha' || t === 'mesa') s -= walls * .6; else s += walls * .9;
            opts.push([s, t, x, y, w, h]);
          }
        }
        if (!opts.length) continue;
        opts.sort((a, b) => b[0] - a[0]);
        const [, , x, y, w, h] = opts[0];
        objs.push({ t, x, y, w, h }); total[t] = (total[t] || 0) + 1;
        for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) { taken[b * n + a] = 1; if (!on) blocked[b * n + a] = 1; }
        if (on) sp += w * h; else bl += w * h;
      }
    }
    return { n, grid, rooms, objs };
  }

  /* ---------- solução sorteada ---------- */
  function makeSolution(r, g) {
    const { n, block, room } = g;
    for (let t = 0; t < 60; t++) {
      const cols = r.shuffle([...Array(n).keys()]), cells = cols.map((x, y) => y * n + x);
      if (cells.some(c => block[c])) {
        // conserta trocando colunas entre linhas
        for (let k = 0; k < 80 && cells.some(c => block[c]); k++) {
          const i = cells.findIndex(c => block[c]), j = r.int(n); if (i === j) continue;
          const a = i * n + cells[j] % n, b = j * n + cells[i] % n; if (!block[a] || r() < .1) { cells[i] = a; cells[j] = b; }
        }
        if (cells.some(c => block[c])) continue;
      }
      const cnt = new Array(g.R).fill(0); cells.forEach(c => cnt[room[c]]++);
      const duo = cnt.map((v, i) => v === 2 ? i : -1).filter(i => i >= 0);
      if (!duo.length || Math.max(...cnt) > Math.ceil(n / 2)) continue;
      const vr = r.pick(duo), pair = cells.filter(c => room[c] === vr), vic = r.pick(pair);
      return [...r.shuffle(cells.filter(c => c !== vic)), vic];
    }
    return null;
  }

  /* ---------- pistas verdadeiras possíveis para cada pessoa ---------- */
  function clueOptions(g, sol, p) {
    const { n, room, obj, beside, corner, rowHas, colHas, C } = g, c = sol[p], y = (c / n) | 0, x = c % n, out = {}, V = sol.length - 1;
    const add = (k, o) => (out[k] = out[k] || []).push(o), occ = sol.filter(d => room[d] === room[c]).length;
    add('room', { t: 'room', r: room[c] });
    if (obj[c]) {
      add('on', { t: 'on', o: obj[c] });
      if (sol.filter(d => obj[d] === obj[c]).length === 1) add('only', { t: 'onlyOn', o: obj[c] });
    }
    const bs = [...beside[c]];
    for (const o of bs) {
      add('beside', { t: 'beside', o });
      add('roomBeside', { t: 'roomBeside', r: room[c], o });
      if (sol.filter(d => beside[d].has(o)).length === 1) add('only', { t: 'onlyBeside', o });
      const others = new Set(); for (let d = 0; d < C; d++) for (const q of beside[d]) if (q !== o && !beside[c].has(q)) others.add(q);
      for (const q of others) add('beside2', o < q ? { t: 'beside2', o, q } : { t: 'beside2', o: q, q: o });
    }
    if (bs.length > 1) add('beside', { t: 'both', o: bs[0], q: bs[1] });
    if (occ === 1) { add('alone', { t: 'alone' }); }
    if (occ > 2) add('count', { t: 'count', k: occ });
    if (corner[c]) add('corner', { t: 'corner' });
    for (const o of rowHas[y]) if (o !== obj[c]) add('line', { t: 'row', o });
    for (const o of colHas[x]) if (o !== obj[c]) add('line', { t: 'col', o });
    const rs = [...Array(g.R).keys()].filter(i => i !== room[c]);
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) add('notroom', { t: 'notroom', r: rs[i], s: rs[j] });
    for (let q = 0; q < V; q++) if (q !== p) {
      const d = sol[q], Y = (d / n) | 0, X = d % n;
      if (room[d] === room[c]) add('same', { t: 'same', q }); else add('diff', { t: 'diff', q });
      add('dir', { t: 'dir', ax: 'y', s: y < Y ? -1 : 1, q }); add('dir', { t: 'dir', ax: 'x', s: x < X ? -1 : 1, q });
      if (Math.abs(y - Y) <= 3) add('exact', { t: 'exact', ax: 'y', d: y - Y, q });
      if (Math.abs(x - X) <= 3) add('exact', { t: 'exact', ax: 'x', d: x - X, q });
    }
    return out;
  }
  const RELATIONAL = new Set(['same', 'diff', 'dir', 'exact', 'count', 'alone']);

  /* ---------- modelo lógico ----------
     dom guarda, para cada pessoa, n inteiros: um por linha do mapa, com um bit por coluna ainda possível. */
  function unary(g, k) {
    const { n, room, obj, beside, corner, rowHas, colHas } = g;
    switch (k.t) {
      case 'room': return c => room[c] === k.r;
      case 'on': case 'onlyOn': return c => obj[c] === k.o;
      case 'beside': case 'onlyBeside': return c => beside[c].has(k.o);
      case 'both': return c => beside[c].has(k.o) && beside[c].has(k.q);
      case 'beside2': return c => beside[c].has(k.o) || beside[c].has(k.q);
      case 'roomBeside': return c => room[c] === k.r && beside[c].has(k.o);
      case 'corner': return c => !!corner[c];
      case 'row': return c => rowHas[(c / n) | 0].has(k.o);
      case 'col': return c => colHas[c % n].has(k.o);
      case 'notroom': return c => room[c] !== k.r && room[c] !== k.s;
    }
    return null;
  }
  function relation(g, k) {
    const { n, room } = g, y = c => (c / n) | 0;
    switch (k.t) {
      case 'same': return (c, d) => room[c] === room[d];
      case 'diff': return (c, d) => room[c] !== room[d];
      case 'dir': return k.ax === 'y' ? (c, d) => (y(c) - y(d)) * k.s > 0 : (c, d) => (c % n - d % n) * k.s > 0;
      case 'exact': return k.ax === 'y' ? (c, d) => y(c) - y(d) === k.d : (c, d) => c % n - d % n === k.d;
    }
    return null;
  }
  function model(g, clues, facts) {
    const { n, C, block, room, R } = g, P = clues.length, memo = g.memo || (g.memo = new Map());
    const mask = (key, f) => { let v = memo.get(key); if (!v) { v = new Int32Array(n); for (let c = 0; c < C; c++) if (f(c)) v[(c / n) | 0] |= 1 << (c % n); memo.set(key, v); } return v; };
    const free = mask('free', c => !block[c]), RM = [], dom = new Int32Array(P * n), rel = [], cnt = [];
    for (let r = 0; r < R; r++) RM.push(mask('room' + r, c => room[c] === r));
    for (let p = 0; p < P; p++) for (let i = 0; i < n; i++) dom[p * n + i] = free[i];
    clues.forEach((k, p) => {
      if (!k) return;
      const u = unary(g, k);
      if (u) {
        const M = mask(k.t.replace('only', '').toLowerCase() + '|' + (k.r ?? '') + '|' + (k.s ?? '') + '|' + (k.o ?? '') + '|' + (k.q ?? ''), u);
        for (let i = 0; i < n; i++) dom[p * n + i] &= M[i];
        if (k.t === 'onlyOn' || k.t === 'onlyBeside') for (let q = 0; q < P; q++) if (q !== p) for (let i = 0; i < n; i++) dom[q * n + i] &= ~M[i];
        return;
      }
      if (k.t === 'alone') cnt.push([p, 1]); else if (k.t === 'count') cnt.push([p, k.k]); else if (k.t === 'victim') cnt.push([p, 2]);
      else {
        // casas de q compatíveis com cada casa de p, e o inverso
        const key = 'rel' + k.t + (k.ax || '') + (k.s ?? '') + '|' + (k.d ?? ''); let T = memo.get(key);
        if (!T) {
          const f = relation(g, k); T = [new Int32Array(C * n), new Int32Array(C * n)];
          for (let c = 0; c < C; c++) for (let d = 0; d < C; d++) if (c % n !== d % n && ((c / n) | 0) !== ((d / n) | 0) && f(c, d)) { T[0][c * n + ((d / n) | 0)] |= 1 << (d % n); T[1][d * n + ((c / n) | 0)] |= 1 << (c % n); }
          memo.set(key, T);
        }
        rel.push([p, k.q, T]);
      }
    });
    return { n, R, P, RM, dom, rel, cnt, fix: (facts || []).map(f => [f.r, f.k]) };
  }

  const bits = v => { let c = 0; while (v) { v &= v - 1; c++; } return c; };
  const has = (m, p, c) => (m.dom[p * m.n + ((c / m.n) | 0)] >> (c % m.n)) & 1;
  const cellsOf = (m, p) => { const o = []; for (let c = 0; c < m.n * m.n; c++) if (has(m, p, c)) o.push(c); return o; };
  const pin = (m, p, c) => { for (let i = 0; i < m.n; i++) m.dom[p * m.n + i] = 0; m.dom[p * m.n + ((c / m.n) | 0)] = 1 << (c % m.n); };
  const drop = (m, p, c) => { m.dom[p * m.n + ((c / m.n) | 0)] &= ~(1 << (c % m.n)); };
  const sizeOf = (m, p) => { let s = 0; for (let i = 0; i < m.n; i++) s += bits(m.dom[p * m.n + i]); return s; };

  /* Uma passada de dedução. Devolve a técnica usada (1 a 4), 0 se nada mudou, -1 se deu contradição.
     1 pessoa com uma só casa · 2 linha ou coluna que só serve a uma pessoa · 3 pistas que ligam pessoas · 4 grupos fechados */
  function step(m, max, info) {
    const { n, R, P, RM, dom, rel, cnt, fix } = m, rows = new Int32Array(P), cols = new Int32Array(P), rms = new Int32Array(P), size = new Int32Array(P);
    let hit = 0;
    const put = (at, v, p, why) => { if (dom[at] !== v) { dom[at] = v; hit = 1; if (info) info.why[p] = why; } };
    const cutRows = (p, M, why) => { for (let i = 0; i < n; i++) if ((M >> i) & 1) put(p * n + i, 0, p, why); };
    const cutCols = (p, M, why) => { for (let i = 0; i < n; i++) put(p * n + i, dom[p * n + i] & ~M, p, why); };
    const cutRoom = (p, r, why) => { for (let i = 0; i < n; i++) put(p * n + i, dom[p * n + i] & ~RM[r][i], p, why); };
    const keepRoom = (p, r, why) => { for (let i = 0; i < n; i++) put(p * n + i, dom[p * n + i] & RM[r][i], p, why); };
    for (let p = 0; p < P; p++) {
      for (let i = 0; i < n; i++) { const v = dom[p * n + i]; if (!v) continue; rows[p] |= 1 << i; cols[p] |= v; size[p] += bits(v); for (let r = 0; r < R; r++) if (v & RM[r][i]) rms[p] |= 1 << r; }
      if (!size[p]) return -1;
    }

    for (let p = 0; p < P; p++) if (size[p] === 1) for (let q = 0; q < P; q++) if (q !== p) { cutRows(q, rows[p], 'cross'); cutCols(q, cols[p], 'cross'); }
    if (hit) return 1;
    if (max < 2) return 0;

    for (const ax of [0, 1]) {
      const M = ax ? cols : rows, cut = ax ? cutCols : cutRows, nm = ax ? 'col' : 'row', all = (1 << n) - 1;
      for (let p = 0; p < P; p++) if (bits(M[p]) === 1) for (let q = 0; q < P; q++) if (q !== p) cut(q, M[p], nm);
      if (hit) return 2;
      for (let i = 0; i < n; i++) {
        let who = -1, k = 0; for (let p = 0; p < P; p++) if ((M[p] >> i) & 1) { who = p; k++; }
        if (!k) return -1;
        if (k === 1) cut(who, all & ~(1 << i), nm + 'Only');
      }
      if (hit) return 2;
    }
    if (max < 3) return 0;

    const support = (p, q, T) => {
      for (let i = 0; i < n; i++) { let v = dom[p * n + i]; if (!v) continue; let keep = v;
        for (let x = 0; x < n; x++) if ((v >> x) & 1) { const base = (i * n + x) * n; let ok = 0; for (let j = 0; j < n; j++) if (T[base + j] & dom[q * n + j]) { ok = 1; break; } if (!ok) keep &= ~(1 << x); }
        put(p * n + i, keep, p, 'rel'); }
    };
    for (const [p, q, T] of rel) { support(p, q, T[0]); support(q, p, T[1]); }
    if (hit) return 3;
    const sure = new Int32Array(R), may = new Int32Array(R), isSure = (p, r) => rms[p] === 1 << r;
    for (let p = 0; p < P; p++) for (let r = 0; r < R; r++) { if ((rms[p] >> r) & 1) may[r]++; if (isSure(p, r)) sure[r]++; }
    const exact = (r, k) => {
      if (sure[r] > k || may[r] < k) return false;
      if (sure[r] === k) { for (let q = 0; q < P; q++) if (!isSure(q, r)) cutRoom(q, r, 'full'); }
      else if (may[r] === k) for (let q = 0; q < P; q++) if ((rms[q] >> r) & 1) keepRoom(q, r, 'fill');
      return true;
    };
    for (const [p, k] of cnt) {
      for (let r = 0; r < R; r++) if ((rms[p] >> r) & 1) { const s = sure[r] - (isSure(p, r) ? 1 : 0) + 1; if (s > k || may[r] < k) cutRoom(p, r, 'count'); }
      if (hit) return 3;
      if (bits(rms[p]) === 1 && !exact(31 - Math.clz32(rms[p]), k)) return -1;
    }
    for (const [r, k] of fix) if (!exact(r, k)) return -1;
    if (hit) return 3;
    if (max < 4) return 0;

    for (const ax of [0, 1]) {
      const M = ax ? cols : rows, cut = ax ? cutCols : cutRows, why = ax ? 'setCol' : 'setRow', open = [], all = (1 << n) - 1;
      for (let p = 0; p < P; p++) if (bits(M[p]) > 1) open.push(p);
      const N = open.length;
      const group = set => {
        let u = 0; for (const p of set) u |= M[p]; const b = bits(u);
        if (b < set.length) return -1;
        if (b === set.length) for (const q of open) if (!set.includes(q)) cut(q, u, why);
        return 0;
      };
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        if (group([open[i], open[j]]) < 0) return -1; if (hit) return 4;
        if (N > 5) for (let k = j + 1; k < N; k++) { if (group([open[i], open[j], open[k]]) < 0) return -1; if (hit) return 4; }
      }
      // o contrário: duas linhas que só duas pessoas podem ocupar
      const who = []; for (let i = 0; i < n; i++) { let w = 0; for (const p of open) if ((M[p] >> i) & 1) w |= 1 << p; if (w) who.push([i, w]); }
      for (let i = 0; i < who.length; i++) for (let j = i + 1; j < who.length; j++) {
        const w = who[i][1] | who[j][1]; if (bits(w) !== 2) continue;
        for (const p of open) if ((w >> p) & 1) cut(p, all & ~(1 << who[i][0]) & ~(1 << who[j][0]), why);
        if (hit) return 4;
      }
    }
    return 0;
  }

  const clone = m => ({ ...m, dom: m.dom.slice() });
  const left = m => { let s = 0; for (let i = 0; i < m.dom.length; i++) s += bits(m.dom[i]); return s; };
  function run(m, max) { let s; while ((s = step(m, max)) > 0); return s; }

  // Hipótese: acha uma casa que leva a contradição e a elimina. Começa por quem tem menos opções.
  function whatIf(m) {
    const order = []; for (let p = 0; p < m.P; p++) { const s = sizeOf(m, p); if (s > 1) order.push([s, p]); }
    order.sort((a, b) => a[0] - b[0]);
    for (const [, p] of order) for (const c of cellsOf(m, p)) { const t = clone(m); pin(t, p, c); if (run(t, 3) < 0) { drop(m, p, c); return p; } }
    return -1;
  }

  /* Resolve por dedução; a técnica 5 é a hipótese.
     Como toda eliminação é uma consequência obrigatória das pistas, chegar ao fim prova que a solução é única. */
  function solve(m, max, limit) {
    const used = [0, 0, 0, 0, 0, 0];
    for (;;) {
      const s = step(m, Math.min(max, 4));
      if (s < 0) return { bad: true, used };
      if (s > 0) { used[s]++; continue; }
      const L = left(m) - m.P;
      if (!L) return { ok: true, used, left: 0 };
      if (max < 5 || L > (limit || 999) || used[5] > 24 || whatIf(m) < 0) return { ok: false, used, left: L };
      used[5]++;
    }
  }

  /* ---------- monta um caso inteiro ---------- */
  function generate(level, seed, themeKey, budgetMs) {
    const r = rng(seed), L = LEVELS[level], t0 = Date.now();
    const themes = Object.keys(THEMES);
    for (let tries = 0; tries < 4000; tries++) {
      if (budgetMs && Date.now() - t0 > budgetMs) return null;
      const theme = themeKey || r.pick(themes), lay = makeLayout(r, theme, L.size, L.rooms);
      if (!lay) continue;
      const g = geometry(lay);
      const sizes = new Array(g.R).fill(0); for (let c = 0; c < g.C; c++) if (!g.block[c]) sizes[g.room[c]]++;
      if (Math.min(...sizes) < 2) continue;
      const sol = makeSolution(r, g); if (!sol) continue;
      const V = sol.length - 1, opts = [];
      for (let p = 0; p < V; p++) {
        const o = clueOptions(g, sol, p), bag = [];
        for (const k in L.kinds) if (o[k]) bag.push([k, L.kinds[k], o[k]]);
        opts.push(bag);
      }
      const draw = p => { const b = opts[p]; let s = 0; for (const x of b) s += x[1]; let v = r() * s; for (const x of b) { v -= x[1]; if (v <= 0) return { k: x[0], c: r.pick(x[2]) }; } return { k: b[0][0], c: r.pick(b[0][2]) }; };
      const cur = opts.map((_, p) => draw(p));
      const facts = [];
      if (level >= 4 && r() < .75) { const cnt = new Array(g.R).fill(0); sol.forEach(c => cnt[g.room[c]]++); const vr = g.room[sol[V]]; const rs = cnt.map((k, i) => ({ r: i, k })).filter(f => f.r !== vr && f.k !== 1); if (rs.length) facts.push(r.pick(rs)); }
      const test = set => { const m = model(g, [...set.map(x => x.c), { t: 'victim' }], facts); return solve(m, L.max, 34); };
      const varied = set => { const seen = {}, txt = new Set(); for (const x of set) { seen[x.k] = (seen[x.k] || 0) + 1; const j = JSON.stringify(x.c); if (txt.has(j)) return false; txt.add(j); } return Math.max(...Object.values(seen)) <= (L.size > 6 ? 3 : 2) && !mirrored(set); };
      let res = test(cur), best = res.ok ? 0 : res.left;
      for (let it = 0; it < 90 && best > 0; it++) {
        if (budgetMs && Date.now() - t0 > budgetMs) return null;
        const p = r.int(V), old = cur[p]; cur[p] = draw(p);
        const q = test(cur), v = q.ok ? 0 : q.left;
        if (v <= best) { best = v; res = q; } else cur[p] = old;
      }
      if (best > 0) continue;
      // já resolve: troca pistas até ter variedade e a dificuldade pedida
      const relCount = set => set.filter(x => RELATIONAL.has(x.k)).length;
      for (let it = 0; it < 70; it++) {
        if (budgetMs && Date.now() - t0 > budgetMs) return null;
        if (varied(cur) && L.need(res.used, relCount(cur))) {
          const letters = PAIRS.slice(0, V).map(a => r.pick(a));
          return { lvl: level, theme, seed, n: L.size, grid: lay.grid, rooms: lay.rooms, objs: lay.objs, who: [...letters, r.pick(VICTIMS)], clues: [...cur.map(x => x.c), { t: 'victim' }], facts, sol, used: res.used };
        }
        const p = r.int(V), old = cur[p]; cur[p] = draw(p);
        const q = test(cur); if (q.ok) res = q; else cur[p] = old;
      }
    }
    return null;
  }
  // evita "A está acima de B" junto com "B está abaixo de A"
  function mirrored(set) {
    const s = new Set();
    for (let p = 0; p < set.length; p++) { const c = set[p].c; if (c.q === undefined || typeof c.q !== 'number') continue; const k = Math.min(p, c.q) + '-' + Math.max(p, c.q); if (s.has(k)) return true; s.add(k); }
    return false;
  }

  /* ---------- texto das pistas (*negrito*) ---------- */
  const strip = a => a.replace(/^uma? /, '');
  function bold(a) { const m = a.match(/^(uma?) (.+)$/); return `${m[1]} *${m[2]}*`; }
  const inRoom = (cs, i) => { const x = THEMES[cs.theme].rooms[cs.rooms[i]]; return `${x[1]} *${x[0].toLowerCase()}*`; };
  const roomName = (cs, i) => THEMES[cs.theme].rooms[cs.rooms[i]][0];
  const roomFloor = (cs, i) => THEMES[cs.theme].rooms[cs.rooms[i]][2];
  const name = (cs, p) => CAST[cs.who[p]][0];
  function clueText(cs, p) {
    const k = cs.clues[p], f = CAST[cs.who[p]][1] === 'f', gen = s => s.replace('@', f ? 'a' : 'o'), O = o => bold(OBJ[o].a);
    const N = q => `*${name(cs, q)}*`;
    switch (k.t) {
      case 'victim': return '*A vítima.* Estava *a sós* com quem cometeu o crime.';
      case 'room': return `Estava ${inRoom(cs, k.r)}.`;
      case 'on': return `Estava ${gen(OBJ[k.o].on)} ${O(k.o)}.`;
      case 'onlyOn': return `Era a *única pessoa* ${OBJ[k.o].on.replace('@', 'a')} ${O(k.o)}.`;
      case 'beside': return `Estava *ao lado* de ${O(k.o)}.`;
      case 'both': return `Estava *ao lado* de ${O(k.o)} *e* de ${O(k.q)}.`;
      case 'beside2': return `Estava *ao lado* de ${O(k.o)} *ou* de ${O(k.q)}.`;
      case 'roomBeside': return `Estava ${inRoom(cs, k.r)}, *ao lado* de ${O(k.o)}.`;
      case 'onlyBeside': return `Era a *única pessoa ao lado* de ${O(k.o)}.`;
      case 'corner': return 'Estava em um *canto* do ambiente.';
      case 'row': return `Estava na mesma *linha* que ${O(k.o)}.`;
      case 'col': return `Estava na mesma *coluna* que ${O(k.o)}.`;
      case 'notroom': return `*Não* estava ${inRoom(cs, k.r)} nem ${inRoom(cs, k.s)}.`;
      case 'alone': return `Estava *sozinh${f ? 'a' : 'o'}* no ambiente.`;
      case 'count': return `Contando com ${f ? 'ela' : 'ele'}, havia *${k.k} pessoas* no ambiente.`;
      case 'same': return `Estava no *mesmo ambiente* que ${N(k.q)}.`;
      case 'diff': return `*Não* estava no mesmo ambiente que ${N(k.q)}.`;
      case 'dir': return k.ax === 'y' ? `Estava em alguma linha *${k.s < 0 ? 'acima' : 'abaixo'}* de ${N(k.q)}.` : `Estava em alguma coluna *à ${k.s < 0 ? 'esquerda' : 'direita'}* de ${N(k.q)}.`;
      case 'exact': { const d = Math.abs(k.d), u = k.ax === 'y' ? 'linha' : 'coluna', w = k.ax === 'y' ? (k.d < 0 ? 'acima' : 'abaixo') : (k.d < 0 ? 'à esquerda' : 'à direita'); return `Estava *exatamente ${d} ${u}${d > 1 ? 's' : ''} ${w}* de ${N(k.q)}.`; }
    }
  }
  const factText = (cs, f) => f.k === 0 ? `Ninguém estava ${inRoom(cs, f.r)}.` : `Havia exatamente *${f.k} pessoas* ${inRoom(cs, f.r)}.`;

  /* ---------- confere o mapa do jogador: quais pistas não batem ---------- */
  function broken(cs, place) {
    const g = geometry(cs), bad = [], n = g.n;
    const cnt = r => place.filter(c => g.room[c] === r).length;
    cs.clues.forEach((k, p) => {
      const c = place[p], m = model(g, cs.clues.map((x, i) => i === p ? x : null), []); let ok = !!has(m, p, c);
      if (ok && (k.t === 'onlyOn' || k.t === 'onlyBeside')) ok = place.every((d, q) => has(m, q, d));
      const f = relation(g, k); if (f && !f(c, place[k.q])) ok = false;
      for (const [, v] of m.cnt) if (cnt(g.room[c]) !== v) ok = false;
      if (!ok) bad.push(p);
    });
    const facts = (cs.facts || []).filter(f => cnt(f.r) !== f.k).length;
    return { bad, facts };
  }

  /* ---------- dica: próxima pessoa que dá para posicionar ---------- */
  const WHY = {
    clue: 'Só sobra uma casa que combina com a pista.',
    cross: 'As linhas e colunas já ocupadas eliminam as outras casas.',
    row: 'Uma das linhas já tem dona ou dono, e isso elimina casas daqui.',
    col: 'Uma das colunas já tem dona ou dono, e isso elimina casas daqui.',
    rowOnly: 'Existe uma linha do mapa que só esta pessoa pode ocupar.',
    colOnly: 'Existe uma coluna do mapa que só esta pessoa pode ocupar.',
    rel: 'Compare esta pista com a de quem ela cita, ou com a de quem cita esta pessoa.',
    count: 'Conte quantas pessoas cabem em cada ambiente.',
    full: 'Um ambiente já está com a lotação certa e não aceita mais ninguém.',
    fill: 'Um ambiente ainda precisa de gente, e só esta pessoa completa a conta.',
    setRow: 'Duas ou três pessoas disputam o mesmo grupo de linhas e fecham essas linhas para as outras.',
    setCol: 'Duas ou três pessoas disputam o mesmo grupo de colunas e fecham essas colunas para as outras.',
    whatif: 'Faça uma hipótese: em cada uma das outras casas, alguma pista deixa de funcionar.'
  };
  function hint(cs, place) {
    const g = geometry(cs), m = model(g, cs.clues, cs.facts), info = { why: cs.clues.map(() => 'clue') };
    const wrong = place.findIndex((c, p) => c >= 0 && c !== cs.sol[p]);
    if (wrong >= 0) return { wrong };
    place.forEach((c, p) => { if (c >= 0) pin(m, p, c); });
    const one = p => sizeOf(m, p) === 1 ? cellsOf(m, p)[0] : -1;
    const shown = p => { const q = model(g, cs.clues, cs.facts); place.forEach((c, i) => { if (c >= 0) pin(q, i, c); }); while (step(q, 1) > 0); return cellsOf(q, p); };
    for (let guard = 0; guard < 500; guard++) {
      for (let p = 0; p < m.P; p++) if (place[p] < 0) { const c = one(p); if (c >= 0) return { p, cell: c, why: WHY[info.why[p]], cells: shown(p) }; }
      if (step(m, 4, info) > 0) continue;
      const p = whatIf(m); if (p < 0) break;
      info.why[p] = 'whatif';
    }
    const p = place.findIndex(c => c < 0); return p < 0 ? null : { p, cell: cs.sol[p], why: WHY.clue, cells: shown(p) };
  }

  const api = { OBJ, THEMES, CAST, LEVELS, rng, geometry, generate, model, solve, step, clueText, factText, broken, hint, roomName, roomFloor, inRoom, name, strip };
  root.Alibi = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  // dentro de um Worker: recebe { level, seed } e devolve o caso pronto
  if (typeof document === 'undefined' && typeof importScripts === 'function') {
    root.onmessage = e => root.postMessage(generate(e.data.level, e.data.seed, null, 60000));
  }
})(typeof self !== 'undefined' ? self : globalThis);
