/* Procura números de caso que geram rápido nos níveis Especialista e Mestre e confere cada um com o verificador independente.
   Também confere uma amostra dos outros níveis. Uso: node tools/build-seeds.js */
const fs = require('fs'), path = require('path'), { fork } = require('child_process');
if (process.argv[2] === 'w') {
  const A = require('../docs/engine.js'), check = require('./check-cases.js'), w = +process.argv[3], out = { 4: [], 5: [], ok: [0, 0, 0, 0, 0, 0], bad: 0 }, end = Date.now() + 50000;
  const good = c => { const r = check(c); if (r.ok) out.ok[c.lvl]++; else { out.bad++; console.log('ERRO', c.lvl, c.seed); } return r.ok; };
  for (let l = 0; l < 4; l++) for (let k = 0; k < 15; k++) { const c = A.generate(l, 1000 * w + 37 * k + l + 1, null, 3000); if (c) good(c); }
  for (let s = 1000 * (w + 1); Date.now() < end; s++) for (const [l, ms, max] of [[4, 160, 40], [5, 260, 60]]) { if (out[l].length >= max) continue; const c = A.generate(l, s, null, ms); if (c && good(c)) out[l].push(s); }
  process.send(out); process.exit();
}
// "mestre": só acrescenta números do nível Mestre ao arquivo que já existe
if (process.argv[2] === 'm') {
  const A = require('../docs/engine.js'), check = require('./check-cases.js'), w = +process.argv[3], got = [], end = Date.now() + 50000; let bad = 0;
  for (let s = 100000 * (w + 1); Date.now() < end; s++) { const c = A.generate(5, s, null, 420); if (!c) continue; if (check(c).ok) got.push(s); else bad++; }
  process.send({ got, bad }); process.exit();
}
if (process.argv[2] === 'mestre') {
  global.self = global; require('../docs/seeds.js'); let n = 6, bad = 0; const set = new Set(SEEDS[5]);
  for (let w = 0; w < 6; w++) { const k = fork(__filename, ['m', w]); k.on('message', o => { o.got.forEach(x => set.add(x)); bad += o.bad; }); k.on('exit', () => { if (--n) return; SEEDS[5] = [...set]; fs.writeFileSync(path.join(__dirname, '../docs/seeds.js'), `/* Números de caso inédito que montam rápido, por nível (tools/build-seeds.js) */\nself.SEEDS = ${JSON.stringify(SEEDS)};\n`); console.log('mestre:', set.size, 'com erro:', bad); }); }
  return;
}
const W = 6, all = { 4: [], 5: [], ok: [0, 0, 0, 0, 0, 0], bad: 0 }; let live = W;
for (let w = 0; w < W; w++) { const k = fork(__filename, ['w', w]); k.on('message', o => { all[4].push(...o[4]); all[5].push(...o[5]); o.ok.forEach((v, i) => { all.ok[i] += v; }); all.bad += o.bad; });
  k.on('exit', () => { if (--live) return; fs.writeFileSync(path.join(__dirname, '../docs/seeds.js'), `/* Números de caso inédito que montam rápido, por nível (tools/build-seeds.js) */\nself.SEEDS = ${JSON.stringify({ 4: all[4], 5: all[5] })};\n`); console.log('rápidos: especialista', all[4].length, 'mestre', all[5].length, '| conferidos por nível', all.ok.join(' '), '| com erro', all.bad); }); }
