/* Verificador independente: não usa o solucionador do jogo. Lê o texto cru de cada pista e enumera todas as soluções. */
global.self = global; const A = require('../docs/engine.js'); require('../docs/cases.js');
const BLOCK = new Set('mesa balcao planta arbusto arvore coqueiro caixa barril estante fogao estatua piano relogio mala fogueira poco vaca guardasol halteres armario'.split(' '));
function check(cs) {
  const n = cs.n, at = new Array(n * n).fill(''); cs.objs.forEach(o => { for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) at[(o.y + y) * n + o.x + x] = o.t; });
  const R = cs.grid, row = c => Math.floor(c / n), col = c => c % n;
  const nb = c => [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([a, b]) => [col(c) + a, row(c) + b]).filter(([x, y]) => x >= 0 && y >= 0 && x < n && y < n).map(([x, y]) => y * n + x).filter(d => R[d] === R[c]);
  const by = (c, o) => BLOCK.has(o) && nb(c).some(d => at[d] === o);
  const same = c => { const s = new Set(nb(c).map(d => d - c)); return !(s.has(1) && s.has(-1)) && !(s.has(n) && s.has(-n)); };
  const line = (c, o, f) => at.some((t, d) => t === o && f(d) === f(c));
  const un = (k, c) => ({ room: () => R[c] === k.r, on: () => at[c] === k.o, onlyOn: () => at[c] === k.o, beside: () => by(c, k.o), onlyBeside: () => by(c, k.o), both: () => by(c, k.o) && by(c, k.q), beside2: () => by(c, k.o) || by(c, k.q), roomBeside: () => R[c] === k.r && by(c, k.o), corner: () => same(c), row: () => line(c, k.o, row), col: () => line(c, k.o, col), notroom: () => R[c] !== k.r && R[c] !== k.s }[k.t] || (() => true))();
  const P = cs.clues.length, dom = cs.clues.map(k => [...Array(n * n).keys()].filter(c => !BLOCK.has(at[c]) && un(k, c)));
  const ord = [...dom.keys()].sort((a, b) => dom[a].length - dom[b].length), pos = new Array(P).fill(-1), sols = [];
  const pair = (k, a, b) => k.t === 'same' ? R[a] === R[b] : k.t === 'diff' ? R[a] !== R[b] : k.t === 'dir' ? (k.ax === 'y' ? row(a) - row(b) : col(a) - col(b)) * k.s > 0 : k.t === 'exact' ? (k.ax === 'y' ? row(a) - row(b) : col(a) - col(b)) === k.d : true;
  const okRel = () => cs.clues.every((k, p) => typeof k.q !== 'number' || pos[p] < 0 || pos[k.q] < 0 || pair(k, pos[p], pos[k.q]));
  const inR = r => pos.filter(c => c >= 0 && R[c] === r).length; let ur = 0, uc = 0, nodes = 0;
  const cap = () => cs.clues.every((k, p) => { const m = { alone: 1, victim: 2, count: k.k }[k.t]; return !m || pos[p] < 0 || inR(R[pos[p]]) <= m; }) && cs.facts.every(f => inR(f.r) <= f.k);
  const full = () => cs.clues.every((k, p) => { const m = { alone: 1, victim: 2, count: k.k }[k.t]; if (m && inR(R[pos[p]]) !== m) return false; if (k.t === 'onlyOn') return pos.filter(c => at[c] === k.o).length === 1; if (k.t === 'onlyBeside') return pos.filter(c => by(c, k.o)).length === 1; return true; }) && cs.facts.every(f => inR(f.r) === f.k);
  (function rec(i) { if (sols.length > 1) return; nodes++; if (i === P) { if (full()) sols.push(pos.slice()); return; } const p = ord[i];
    for (const c of dom[p]) { if ((ur >> row(c)) & 1 || (uc >> col(c)) & 1) continue; pos[p] = c; ur |= 1 << row(c); uc |= 1 << col(c); if (okRel() && cap()) rec(i + 1); ur &= ~(1 << row(c)); uc &= ~(1 << col(c)); pos[p] = -1; } })(0);
  return { n: sols.length, ok: sols.length === 1 && sols[0].every((c, i) => c === cs.sol[i]), nodes };
}
module.exports = check;
if (require.main !== module) return;
let bad = 0;
for (const cs of CASES) {
  const r = check(cs), b = A.broken(cs, cs.sol), V = cs.sol.length - 1, kil = cs.sol.findIndex((c, p) => p < V && cs.grid[c] === cs.grid[cs.sol[V]]);
  // resolve só com dicas, do zero
  const pl = cs.sol.map(() => -1); let hints = 0; for (; pl.includes(-1) && hints < 20; hints++) { const h = A.hint(cs, pl); if (!h || h.wrong !== undefined || h.cell !== cs.sol[h.p] || !h.cells.includes(h.cell)) break; pl[h.p] = h.cell; }
  const ok = r.ok && !b.bad.length && !b.facts && !pl.includes(-1); if (!ok) bad++;
  console.log(ok ? 'ok  ' : 'ERRO', cs.id.padEnd(8), A.LEVELS[cs.lvl].n.padEnd(12), `${cs.n}x${cs.n}`, cs.title.padEnd(28), 'soluções', r.n, 'nós', r.nodes, 'culpa de', A.name(cs, kil));
}
console.log(bad ? bad + ' com erro' : 'todos certos');
