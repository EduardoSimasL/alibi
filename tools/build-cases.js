/* Gera os 24 casos fixos em docs/cases.js. Uso: node tools/build-cases.js */
const fs = require('fs'), path = require('path'), { fork } = require('child_process');
const A = require('../docs/engine.js');
const LIST = [
  [0, 'padaria', 'O crime do pão dormido', 'Antes do primeiro pão|sair quente da fornada,|encontraram na padaria|uma vítima calada.', 'a receita do sonho, guardada a sete chaves'],
  [0, 'sitio', 'Morte no Sítio da Saudade', 'O galo cantou mais cedo,|o cachorro não latiu.|No Sítio da Saudade|alguém fez e ninguém viu.', 'uma cerca mudada de lugar na calada da noite'],
  [0, 'praia', 'A maré levou o álibi', 'Sol a pino, mar sereno,|guarda-sol fincado ao chão.|No meio de tanta areia,|pegada de confusão.', 'a última vaga de sombra na areia'],
  [0, 'academia', 'A última repetição', 'Faltava só mais um peso|para a série terminar.|Quem contava até quinze|não chegou a descansar.', 'o segredo do armário doze'],
  [1, 'junina', 'Fogueira sem São João', 'Tinha milho, tinha bolo,|tinha fita e balão.|E tinha alguém na quadrilha|com maldade no coração.', 'a disputa para puxar a quadrilha'],
  [1, 'biblioteca', 'Silêncio demais', 'Pedir silêncio é costume|onde o livro faz morada.|Mas silêncio desse jeito|deixa a gente desconfiada.', 'um livro raro devolvido sem a última página'],
  [1, 'hotel', 'O hóspede do quarto sete', 'Subiu a serra de noite,|pediu chave e cobertor.|Na manhã do outro dia|só restou o corredor.', 'uma conta de frigobar que ninguém quis assumir'],
  [1, 'estacao', 'O trem das onze e pouco', 'O apito soou na curva,|o relógio atrasou.|Teve gente que embarcou,|teve gente que ficou.', 'uma mala trocada de propósito'],
  [2, 'teatro', 'Morte no terceiro ato', 'A cortina foi subindo,|a plateia se calou.|O punhal era de palco|até que alguém o trocou.', 'o papel principal da próxima temporada'],
  [2, 'barco', 'Rio abaixo, rede vazia', 'O barco desceu o rio|com a rede a balançar.|Quando o sol bateu na proa,|faltou gente pra contar.', 'um mapa costurado na barra da rede'],
  [2, 'casarao', 'A herança do casarão', 'Leram logo o testamento,|nem o café esfriou.|Quem dormiu com a herança|foi quem nunca mais acordou.', 'três linhas a mais no testamento'],
  [2, 'museu', 'A noite da estátua nova', 'Chegou caixa da capital|com estátua de valor.|De repente a luz se apaga|e começa o pavor.', 'uma peça falsa que a perícia ia descobrir'],
  [3, 'padaria', 'Fermento, farinha e fim', 'Tinha farinha no teto,|no balcão e no portão.|Tinha pegada de tudo,|menos uma explicação.', 'a sociedade da padaria, dividida em partes desiguais'],
  [3, 'praia', 'O quiosque do fim da praia', 'Coco gelado na mesa,|viola em tom de paixão.|Quando a música parou,|tinha um corpo pelo chão.', 'uma dívida de três verões'],
  [3, 'academia', 'Treino de madrugada', 'Academia vinte e quatro|horas não fecha o portão.|Às três e dez da matina|parou foi um coração.', 'um recorde anotado com o peso errado'],
  [3, 'sitio', 'Lua cheia no curral', 'A lua subiu redonda,|o gado não sossegou.|Foi no claro dessa noite|que a conversa azedou.', 'a venda escondida de uma vaca premiada'],
  [4, 'hotel', 'Baile na serra', 'Neblina tapou a estrada,|a orquestra não parou.|Dançaram a noite inteira|até que a luz se apagou.', 'uma carta de amor entregue no quarto errado'],
  [4, 'estacao', 'Plataforma nove', 'Nove almas na estação,|uma só não embarcou.|Oito juram de pé junto,|mas foi uma que matou.', 'um bilhete premiado esquecido no guichê'],
  [4, 'biblioteca', 'O livro que não voltou', 'Estava escrito no cartão:|devolver até abril.|Passou maio, passou junho,|a paciência sumiu.', 'uma multa de biblioteca cobrada com juros'],
  [4, 'casarao', 'Jantar para nove', 'Nove pratos sobre a mesa,|nove taças de licor.|Na hora da sobremesa|tinha um prato sem senhor.', 'um segredo de família contado na sobremesa'],
  [5, 'junina', 'O último balão do arraial', 'O balão subiu aceso,|todo mundo olhou pro céu.|Foi bem nessa distração|que a noite ganhou um réu.', 'um casamento caipira que era de verdade'],
  [5, 'museu', 'O quadro que piscou', 'Juraram que viram o quadro|piscar para o corredor.|Quem riu primeiro da história|foi quem teve mais pavor.', 'o seguro de uma tela que nunca foi roubada'],
  [5, 'teatro', 'Fantasma na coxia', 'Passou vulto na coxia,|rangeu tábua, fez-se breu.|O ponto soprou a fala,|mas ninguém lhe respondeu.', 'a peça escrita por outra pessoa'],
  [5, 'barco', 'Nove no nevoeiro', 'Cegou tudo o nevoeiro,|nem a margem se avistou.|Nove vinham no convés,|oito o porto registrou.', 'a carga que não constava no manifesto']
];
if (process.argv[2] === 'one') {
  const i = +process.argv[3], [lvl, theme] = LIST[i], end = Date.now() + 40000, want = 14; let best = null, got = 0;
  for (let s = 1; got < want && Date.now() < end; s++) {
    const c = A.generate(lvl, i * 100003 + s * 7919, theme, 12000); if (!c) continue; got++;
    const V = c.who.length - 1, kinds = new Set(c.clues.map(k => k.t)), objs = new Set(c.objs.map(o => o.t));
    const used = new Set(); c.clues.forEach(k => { if (typeof k.o === 'string') used.add(k.o); });
    const sc = kinds.size * 3 + objs.size + used.size + (c.facts.length ? 1 : 0);
    if (!best || sc > best.sc) best = { sc, c };
  }
  process.send(best ? best.c : null); process.exit();
} else {
  const out = new Array(LIST.length); let next = 0, live = 0;
  const go = () => { while (live < 6 && next < LIST.length) { const i = next++; live++; const k = fork(__filename, ['one', i]); k.on('message', c => { out[i] = c; }); k.on('exit', () => { live--; if (next < LIST.length) go(); else if (!live) done(); }); } };
  const done = () => {
    const cases = out.map((c, i) => { if (!c) throw new Error('sem caso ' + i); const [lvl, theme, title, verse, motive] = LIST[i]; const { used, seed, ...r } = c; return { id: `caso-${i + 1}`, title, verse, motive, ...r }; });
    fs.writeFileSync(path.join(__dirname, '../docs/cases.js'), '/* Casos fixos, gerados e conferidos por tools/build-cases.js */\nself.CASES = [\n' + cases.map(c => JSON.stringify(c)).join(',\n') + '\n];\n');
    console.log(cases.length, 'casos;', out.map(c => c.used.slice(1).join('/')).join('  '));
  };
  go();
}
