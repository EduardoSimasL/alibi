/* Confere que todo ambiente dos casos fixos recebeu nome no mapa. */
global.self=global;const A=require('../docs/engine.js');require('../docs/cases.js');require('../docs/art.js');let bad=0;
for(const c of CASES){const k=(Arte.board(c,A).match(/class="rn"/g)||[]).length;if(k!==c.rooms.length){bad++;console.log(c.id,k,c.rooms.length)}}console.log(bad?'faltam nomes':'nomes ok')
