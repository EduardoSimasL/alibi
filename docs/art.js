/* Álibi: arte em SVG no estilo xilogravura de cordel. Cada casa do mapa mede 100 x 100. */
(function (root) {
  'use strict';
  const K = '#1b1512', W = '#fff8e8', R = '#d8392b', Y = '#f7bd2e', B = '#2b7dbb', G = '#3d9648', O = '#ee7a2b', N = '#9a5a2c', L = '#d9a25c', S = '#b9bcc2', V = '#7d4ea3', T = '#c9663a';

  const p = (d, f = K, s = 5) => `<path d="${d}" fill="${f}"${s ? ` stroke="${K}" stroke-width="${s}" stroke-linejoin="bevel"` : ''}/>`;
  const c = (x, y, r, f = K, s = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${s ? ` stroke="${K}" stroke-width="${s}"` : ''}/>`;
  const l = (d, w = 5, f = K) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linejoin="bevel"/>`;
  // goiva: o corte em cunha que a ferramenta deixa na madeira
  const g = (x, y, len, ang, f = W, w = 4) => `<path d="M0 0L${len * .35} ${-w / 2}L${len} 0L${len * .35} ${w / 2}Z" fill="${f}" transform="translate(${x} ${y}) rotate(${ang})"/>`;
  const gs = (a, f, w) => a.map(v => g(v[0], v[1], v[2], v[3], f, w)).join('');

  /* ---------- objetos: recebem largura e altura em casas ---------- */
  const flat = f => (w, h) => h > w ? `<g transform="translate(100 0) rotate(90)">${f(h * 100)}</g>` : f(w * 100);
  const SP = {
    cadeira: () => p('M27 12L73 10L75 52L25 54Z', R) + gs([[36, 20, 26, 90], [50, 18, 30, 90], [64, 20, 26, 90]], W, 6) + p('M19 52L81 50L87 66L13 68Z', Y) + p('M18 68L27 68L25 92L17 92ZM74 67L83 67L84 92L76 92Z'),
    banco: flat(w => p(`M10 26L${w - 10} 23L${w - 9} 38L9 40ZM9 45L${w - 9} 43L${w - 10} 58L10 60ZM10 64L${w - 9} 62L${w - 11} 77L9 79Z`, L, 4) + p(`M14 18L24 18L24 84L14 84ZM${w - 24} 17L${w - 14} 17L${w - 14} 84L${w - 24} 84Z`) + gs([[36, 32, 40, 0], [w - 70, 50, 34, 2], [40, 71, 30, -2]], N, 5)),
    sofa: w => { const a = w * 100; return p(`M22 16L${a - 22} 14L${a - 18} 56L18 58Z`, B) + p(`M26 50L${a - 26} 48L${a - 24} 76L24 78Z`, '#4f9fd6') + p(`M8 36L30 34L32 84L10 84ZM${a - 30} 34L${a - 8} 36L${a - 10} 84L${a - 32} 84Z`, B) + l(`M${a / 2} 16L${a / 2} 77`, 4) + gs([[44, 24, 22, 84], [64, 24, 18, 88], [a - 48, 24, 22, 96], [a - 68, 24, 18, 92]], W, 5) + p(`M16 84L26 84L24 93L18 93ZM${a - 26} 84L${a - 16} 84L${a - 18} 93L${a - 24} 93Z`); },
    cama: flat(w => p(`M8 14L${w - 10} 12L${w - 8} 88L10 89Z`, W) + p(`M72 13L${w - 10} 12L${w - 8} 88L74 88Z`, R) + p('M18 24L54 22L56 78L20 79Z', '#fffdf6', 4) + gs([[27, 34, 20, 20], [28, 66, 20, -18]], S, 5) + p(`M72 13L90 13L92 88L74 88Z`, Y, 4) + gs([[104, 28, 46, 6], [108, 50, 60, 0], [104, 72, 46, -6]], W, 6) + p('M4 8L12 8L13 94L5 94Z')),
    rede: () => p('M6 10L16 10L18 94L6 94ZM184 10L194 10L194 94L182 94Z', N, 4) + p('M14 24C60 40 140 40 186 24C168 92 32 92 14 24Z', Y) + p('M28 44C70 60 130 60 172 44C167 56 160 64 154 68C120 76 80 76 46 68C40 64 32 56 28 44Z', R, 0) + gs([[60, 58, 24, 8], [96, 62, 24, 0], [132, 61, 20, -8]], W, 6) + [40, 58, 76, 94, 112, 130, 148, 162].map(x => l(`M${x} ${x < 50 || x > 155 ? 66 : 74}l0 14`, 3)).join('') + l('M14 24L10 18M186 24L190 18', 5),
    tapete: (w, h) => { const a = w * 100, b = h * 100; let fr = ''; for (let y = 16; y < b - 10; y += 13) fr += `M4 ${y}l9 0M${a - 13} ${y}l9 0`; return l(fr, 4) + p(`M13 12L${a - 13} 11L${a - 12} ${b - 11}L12 ${b - 12}Z`, T) + p(`M24 23L${a - 24} 23L${a - 24} ${b - 23}L24 ${b - 24}Z`, Y, 3) + p(`M33 32L${a - 33} 32L${a - 33} ${b - 32}L33 ${b - 32}Z`, T, 3) + p(`M${a / 2} ${b / 2 - 14}L${a / 2 + 20} ${b / 2}L${a / 2} ${b / 2 + 14}L${a / 2 - 20} ${b / 2}Z`, W, 3); },
    toalha: flat(w => p(`M12 20L${w - 12} 17L${w - 14} 82L10 84Z`, W) + p(`M36 19L58 19L57 83L35 83ZM80 19L102 18L101 83L79 83ZM124 18L146 18L145 82L123 83ZM${w - 32} 17L${w - 12} 17L${w - 14} 82L${w - 34} 82Z`, B, 0) + l(`M12 20L${w - 12} 17L${w - 14} 82L10 84Z`, 5)),
    esteira: () => p('M20 30L80 30L84 192L16 192Z', S) + p('M30 42L70 42L73 184L27 184Z', K, 0) + gs([[36, 62, 28, 0], [35, 88, 30, 0], [35, 114, 30, 0], [34, 140, 32, 0], [33, 166, 34, 0]], S, 5) + p('M14 10L86 8L88 32L12 34Z', R) + p('M36 14L64 14L64 26L36 27Z', W, 3),

    mesa: (w, h) => { const a = w * 100, b = h * 100, m = a > b ? [[a * .28, b / 2], [a * .72, b / 2]] : b > a ? [[a / 2, b * .28], [a / 2, b * .72]] : [[50, 50]]; return p(`M10 14L${a - 10} 10L${a - 8} ${b - 14}L12 ${b - 10}Z`, L) + gs([[20, 24, a - 50, 0], [26, b - 26, a - 60, -1]], N, 6) + m.map(([x, y]) => c(x, y, 19, W, 4) + c(x, y, 9, Y, 3)).join('') + p(`M12 ${b - 10}L22 ${b - 11}L20 ${b - 2}L13 ${b - 2}ZM${a - 20} ${b - 13}L${a - 9} ${b - 14}L${a - 10} ${b - 3}L${a - 18} ${b - 3}Z`); },
    balcao: flat(w => p(`M6 24L${w - 6} 21L${w - 5} 78L7 80Z`, N) + p(`M4 17L${w - 4} 14L${w - 3} 46L5 48Z`, W) + [...Array(Math.round(w / 50))].map((_, i) => l(`M${28 + i * 50} 52L${27 + i * 50} 76`, 4)).join('') + p('M22 22L46 21L46 38L23 39Z', R, 4) + c(w - 34, 30, 9, Y, 4)),
    planta: () => p('M50 60C46 34 30 20 14 20C16 40 30 56 50 60C44 34 46 16 52 6C62 18 62 40 50 60C58 34 72 22 88 24C84 44 70 58 50 60Z', G) + gs([[46, 54, 34, 224], [52, 52, 36, 272], [56, 54, 32, 316]], W, 4) + p('M28 60L72 58L64 92L36 93Z', T) + p('M24 56L76 54L75 66L25 68Z', T, 4) + gs([[42, 74, 14, 84]], W, 5),
    arbusto: () => p('M10 80C2 62 14 48 24 50C20 28 42 18 50 28C62 14 84 28 78 46C96 48 98 70 90 80C70 90 28 90 10 80Z', G) + gs([[26, 72, 18, 250], [36, 56, 20, 260], [50, 76, 24, 270], [62, 54, 20, 284], [76, 74, 20, 292], [50, 44, 12, 270]], W, 5) + c(34, 40, 5, R, 3) + c(66, 38, 5, R, 3) + c(60, 66, 5, R, 3) + c(22, 62, 5, R, 3),
    arvore: () => p('M42 94L46 52L56 52L60 94Z', N) + gs([[50, 88, 26, 270]], W, 4) + p('M50 4C70 2 86 18 80 32C96 42 86 64 66 60C56 68 42 68 34 60C12 64 4 42 20 32C14 16 32 2 50 4Z', '#2f8140') + gs([[34, 50, 18, 250], [50, 54, 24, 270], [66, 50, 18, 290], [36, 28, 16, 240], [64, 28, 16, 300], [50, 26, 14, 270]], W, 5),
    coqueiro: () => p('M46 94C44 70 46 52 54 34L62 36C56 56 56 74 60 94Z', N, 4) + gs([[50, 84, 10, 0], [50, 70, 9, 0], [52, 56, 9, 0]], W, 4) + p('M58 34C44 20 24 20 8 36C26 32 40 34 58 34C40 36 26 46 22 62C36 50 46 42 58 34C62 18 52 8 40 4C44 16 50 24 58 34C68 18 82 14 96 24C82 26 70 30 58 34C76 34 88 44 90 60C80 48 70 40 58 34Z', G, 4) + c(52, 41, 6, N, 3) + c(64, 42, 6, N, 3),
    caixa: () => p('M12 26L88 22L90 86L14 90Z', L) + p('M22 36L78 33L80 76L24 79Z', '#c98a45', 4) + l('M24 78L78 34M23 37L79 76', 7) + l('M24 78L78 34M23 37L79 76', 2, L) + gs([[18, 31, 40, -2], [30, 85, 44, -2]], W, 4),
    barril: () => p('M24 14C16 38 16 64 24 90L76 90C84 64 84 38 76 14Z', N) + gs([[36, 40, 26, 88], [50, 38, 30, 90], [64, 40, 26, 92]], W, 5) + p('M20 26L80 26L82 36L18 36ZM18 68L82 68L80 78L20 78Z', S, 4) + p('M26 10L74 10L77 18L23 18Z', L, 4),
    estante: w => { const a = w * 100; let s = p(`M8 8L${a - 8} 7L${a - 8} 93L9 93Z`, N) + p(`M16 15L${a - 16} 15L${a - 16} 47L16 47ZM16 54L${a - 16} 54L${a - 16} 86L16 86Z`, K, 0); const cs = [R, Y, W, B, G, O]; for (let r = 0; r < 2; r++) for (let i = 0, x = 19; x < a - 26; i++) { const bw = 7 + (i * 5 + r * 3) % 5, h = 20 + (i * 7 + r * 4) % 9; s += `<path d="M${x} ${47 + r * 39}v${-h}h${bw}v${h}Z" fill="${cs[(i * 5 + r * 2) % 6]}"/>`; x += bw + 2; } return s; },
    fogao: () => p('M12 22L88 20L90 92L10 92Z', W) + p('M10 14L90 12L90 26L10 28Z', K, 0) + c(30, 19, 6, R, 0) + c(50, 18, 6, R, 0) + c(70, 18, 6, R, 0) + p('M22 44L78 43L79 82L21 83Z', K, 0) + p('M36 80C30 66 44 64 44 50C56 58 54 64 60 62C68 70 64 78 62 80Z', O, 0) + p('M45 80C42 72 50 70 51 64C58 70 57 76 56 80Z', Y, 0) + [24, 41, 58, 75].map(x => c(x, 35, 3.5, K, 0)).join(''),
    estatua: () => p('M22 78L78 77L82 94L18 95Z', S) + p('M34 78L36 52C26 48 28 40 38 38L62 38C72 40 74 48 64 52L66 78Z', W) + c(50, 24, 14, W) + p('M36 20C36 4 64 4 64 20C58 14 42 14 36 20Z', S, 4) + gs([[44, 74, 22, 270], [54, 74, 26, 268], [28, 88, 30, 0]], K, 4) + l('M45 25l3 0M53 25l3 0M47 31l7 0', 3),
    piano: () => p('M10 14L90 12L92 60L8 62Z') + gs([[20, 22, 54, 0], [18, 30, 40, 1]], W, 4) + p('M6 54L94 52L96 70L4 72Z', W, 4) + [16, 26, 42, 52, 62, 78].map(x => `<path d="M${x} 53h6v10h-6Z" fill="${K}"/>`).join('') + p('M12 72L22 72L20 94L13 94ZM78 72L88 71L87 94L80 94Z') + p('M36 26L62 25L63 46L37 47Z', W, 3) + gs([[41, 33, 17, 0], [41, 40, 14, 0]], K, 3),
    relogio: () => p('M30 34L70 34L72 90L28 90Z', N) + p('M22 90L78 90L80 97L20 97Z') + p('M50 2L76 18L74 40L26 40L24 18Z', N) + c(50, 25, 14, W, 4) + l('M50 26L50 16M50 25L57 29', 4) + p('M40 48L60 48L61 82L39 82Z', K, 0) + l('M50 50L50 68', 3, Y) + c(50, 72, 6, Y, 0),
    mala: () => l('M38 26L40 12L60 12L62 26', 7) + p('M10 28L90 26L92 86L12 88Z', O) + p('M26 27L36 27L38 87L28 88ZM64 27L74 27L76 87L66 87Z', N, 4) + p('M44 50L58 49L58 62L44 63Z', Y, 4) + gs([[14, 36, 9, 86], [44, 38, 14, 0], [82, 40, 30, 88]], W, 5),
    fogueira: () => p('M50 2C58 20 80 32 78 56C78 72 66 80 50 80C34 80 22 72 22 56C22 42 34 40 36 26C44 32 44 38 46 42C54 32 52 16 50 2Z', O) + p('M52 34C56 46 66 50 64 62C62 74 38 74 36 62C36 52 46 50 52 34Z', Y, 0) + p('M8 74L86 88L84 98L6 84Z', N, 4) + p('M92 74L14 88L16 98L94 84Z', N, 4) + gs([[20, 80, 26, 10], [54, 88, 28, -10]], W, 4),
    poco: () => p('M18 30L26 30L27 62L19 62ZM74 30L82 30L81 62L73 62Z', N, 4) + p('M50 4L94 30L6 32Z', R) + gs([[50, 10, 18, 90], [34, 22, 9, 100], [66, 22, 9, 80]], W, 5) + l('M50 32L50 50', 3) + p('M44 48L57 48L55 60L46 60Z', S, 3) + p('M12 60L88 58L84 92L16 94Z', S) + l('M13 72L86 70M15 83L85 81M34 60L34 72M62 59L62 71M48 72L48 82M74 71L74 81M28 83L28 93M58 82L58 92', 3),
    vaca: () => p('M20 36L78 34L88 44L86 70L20 72Z', W) + p('M34 36C36 50 50 52 54 36ZM66 70C62 58 76 52 86 58L86 70Z', K, 0) + p('M22 70L32 70L31 92L23 92ZM40 71L48 71L47 90L41 90ZM64 70L72 70L71 90L65 90ZM76 70L85 70L84 92L77 92Z', W, 4) + p('M8 26L34 26L32 50C28 60 14 60 11 50Z', W) + p('M12 48L31 48L28 58L15 58Z', '#f19a9a', 4) + l('M8 26C2 20 4 12 8 10M34 26C40 20 38 12 34 10', 5) + c(16, 36, 2.6, K, 0) + c(27, 36, 2.6, K, 0) + l('M88 46C96 52 94 64 92 70', 4),
    guardasol: () => l('M52 30L46 94', 6) + p('M50 8C76 8 94 28 96 48C84 40 74 42 66 48C58 40 44 40 36 48C28 42 16 42 4 48C6 26 24 8 50 8Z', R) + p('M50 8C58 18 66 32 66 48C58 40 44 40 36 48C36 32 42 18 50 8Z', W, 4) + c(50, 7, 4) + p('M28 92L66 90L70 96L24 97Z', Y, 0),
    halteres: () => p('M10 90L20 20L28 20L26 90ZM90 90L80 20L72 20L74 90Z', S, 4) + [34, 58, 82].map(y => l(`M22 ${y}L78 ${y}`, 5) + p(`M24 ${y - 10}h9v20h-9ZM36 ${y - 8}h6v16h-6ZM58 ${y - 8}h6v16h-6ZM67 ${y - 10}h9v20h-9Z`, y === 58 ? R : K, 2)).join(''),
    armario: () => p('M14 6L86 5L87 90L13 91Z', '#5d8f8a') + l('M50 6L50 90', 5) + gs([[22, 18, 20, 0], [22, 25, 20, 0], [58, 18, 20, 0], [58, 25, 20, 0]], W, 5) + c(43, 50, 3.6, Y, 2) + c(57, 50, 3.6, Y, 2) + gs([[24, 44, 34, 88], [76, 44, 34, 92]], W, 5) + p('M18 90L28 90L27 97L19 97ZM72 90L82 90L81 97L73 97Z')
  };
  const sprite = (t, w = 1, h = 1) => SP[t](w, h);

  /* ---------- pisos ---------- */
  const FL = {
    tile: ['#f5e6c4', '#dcc394', (x, y) => l(`M${x + 50} ${y}l50 50l-50 50l-50 -50Z`, 2, '#dcc394')],
    check: ['#fbeed6', '#eebfa6', (x, y) => `<path d="M${x} ${y}h50v50h-50ZM${x + 50} ${y + 50}h50v50h-50Z" fill="#eebfa6"/>`],
    wood: ['#eebd7e', '#cf9350', (x, y, i) => l(`M${x} ${y + 33}h100M${x} ${y + 66}h100M${x + 30 + i * 13 % 50} ${y}v33M${x + 14 + i * 29 % 60} ${y + 33}v33M${x + 50 - i * 7 % 40} ${y + 66}v34`, 2.5, '#cf9350')],
    plank: ['#f3d39b', '#d6ab66', (x, y, i) => l(`M${x + 33} ${y}v100M${x + 66} ${y}v100M${x} ${y + 26 + i * 17 % 50}h33M${x + 33} ${y + 12 + i * 31 % 70}h33M${x + 66} ${y + 40 + i * 11 % 40}h34`, 2.5, '#d6ab66')],
    stone: ['#d2ccc0', '#aba392', (x, y, i) => l(`M${x} ${y + 48}h100M${x + 34 + i * 7 % 20} ${y}v48M${x + 66 - i * 9 % 24} ${y + 48}v52`, 3, '#aba392')],
    street: ['#e0d9cc', '#b8ae9c', (x, y) => l(`M${x} ${y + 25}l25 -25M${x} ${y + 75}l75 -75M${x + 25} ${y + 100}l75 -75M${x + 75} ${y + 100}l25 -25`, 3, '#c4baa8')],
    wave: ['#f3eee1', '#8d867a', (x, y) => `<path d="M${x} ${y + 18}q25 -22 50 0t50 0v16q-25 22 -50 0t-50 0ZM${x} ${y + 68}q25 -22 50 0t50 0v16q-25 22 -50 0t-50 0Z" fill="#a8a196"/>`],
    grass: ['#a8d06c', '#6ea43c', (x, y, i) => gs([[x + 18 + i * 13 % 24, y + 34, 18, 262], [x + 25 + i * 13 % 24, y + 34, 14, 292], [x + 64, y + 78 - i * 7 % 18, 18, 270], [x + 71, y + 78 - i * 7 % 18, 14, 300], [x + 76 - i * 11 % 30, y + 26, 13, 280], [x + 22, y + 88, 14, 270]], '#6ea43c', 6)],
    meadow: ['#cbdc74', '#93aa34', (x, y, i) => gs([[x + 26 + i * 9 % 30, y + 44, 18, 250], [x + 34 + i * 9 % 30, y + 44, 18, 290], [x + 70 - i * 7 % 24, y + 90, 16, 270], [x + 82, y + 34, 13, 264]], '#93aa34', 6)],
    sand: ['#f9df97', '#dcb458', (x, y, i) => gs([[x + 14, y + 22 + i * 7 % 20, 22, 8], [x + 58, y + 44, 26, -8], [x + 24 + i * 11 % 20, y + 76, 24, 6], [x + 72, y + 86, 14, 0]], '#dcb458', 5)],
    dirt: ['#e6ac7a', '#c17d47', (x, y, i) => gs([[x + 12 + i * 5 % 20, y + 28, 18, 24], [x + 60, y + 20 + i * 7 % 24, 16, -20], [x + 34, y + 62, 20, 10], [x + 74, y + 78, 14, 40], [x + 16, y + 88, 12, -30]], '#c17d47', 7)],
    carpet: ['#ee9f98', '#d2736b', (x, y) => `<path d="M${x + 25} ${y + 15}l9 10l-9 10l-9 -10ZM${x + 75} ${y + 65}l9 10l-9 10l-9 -10Z" fill="#d2736b"/><path d="M${x + 75} ${y + 20}l5 5l-5 5l-5 -5ZM${x + 25} ${y + 70}l5 5l-5 5l-5 -5Z" fill="#d2736b"/>`],
    rubber: ['#c3cbd6', '#939fb0', (x, y) => [20, 50, 80].map(a => [20, 50, 80].map(b => `<path d="M${x + a - 7} ${y + b}h14" stroke="#939fb0" stroke-width="4"/>`).join('')).join('')]
  };

  /* ---------- mapa parado: pisos, objetos, paredes e nomes ---------- */
  function board(cs, A) {
    const n = cs.n, g1 = cs.grid, S1 = n * 100, geo = A.geometry(cs); let s = '';
    for (let i = 0; i < n * n; i++) { const f = FL[A.roomFloor(cs, g1[i])], x = i % n * 100, y = (i / n | 0) * 100; s += `<path d="M${x} ${y}h100v100h-100Z" fill="${f[0]}"/>` + f[2](x, y, i); }
    for (let i = 0; i < n * n; i++) if (geo.block[i]) s += `<path d="M${i % n * 100} ${(i / n | 0) * 100}h100v100h-100Z" fill="${K}" opacity=".2"/>`;
    let thin = ''; for (let i = 1; i < n; i++) thin += `M${i * 100} 0V${S1}M0 ${i * 100}H${S1}`;
    s += `<path d="${thin}" stroke="${K}" stroke-width="2.5" opacity=".55" fill="none"/>`;
    for (const o of cs.objs) s += `<g class="ob" data-o="${o.t}" transform="translate(${o.x * 100 + 4} ${o.y * 100 + 4}) scale(${(o.w * 100 - 8) / (o.w * 100)} ${(o.h * 100 - 8) / (o.h * 100)})">${sprite(o.t, o.w, o.h)}</g>`;
    let wall = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = g1[y * n + x]; if (x < n - 1 && g1[y * n + x + 1] !== a) wall += `M${(x + 1) * 100} ${y * 100 - 5}v110`; if (y < n - 1 && g1[(y + 1) * n + x] !== a) wall += `M${x * 100 - 5} ${(y + 1) * 100}h110`; }
    s += `<path d="${wall}" stroke="${K}" stroke-width="13" fill="none"/><path d="${wall}" stroke="${W}" stroke-width="2" stroke-dasharray="34 13 9 25 52 8" fill="none" opacity=".75"/>`;
    // o nome fica encostado em uma parede, no trecho que cobre menos objetos
    const fs0 = 3.45 * n;
    for (let r = 0; r < geo.R; r++) {
      const t = A.roomName(cs, r); let best = null;
      for (let y = 0; y < n; y++) for (let x = 0; x < n;) {
        if (g1[y * n + x] !== r) { x++; continue; }
        let e = x; while (e < n && g1[y * n + e] === r) e++;
        const free = d => { const Y = y + d; return Y < 0 || Y >= n || [...Array(e - x)].every((_, k) => g1[Y * n + x + k] !== r); };
        const fs = Math.min(fs0, ((e - x) * 100 - 24) / (t.length * .6)), w = t.length * fs * .57 + fs * .7;
        for (const low of [1, 0]) if (free(low ? 1 : -1)) for (let k = x; k * 100 + w + 10 <= e * 100; k++) {
          let hide = 0; for (let q = k; q * 100 < k * 100 + 7 + w; q++) { const o = geo.obj[y * n + q]; if (o) hide += A.OBJ[o].on ? 1 : 2.2; }
          const sc = hide * 10 + (fs0 - fs) * 1.5 + (low ? 0 : 3) + (k - x) * .5 - y * .1; if (!best || sc < best.sc) best = { sc, X: k * 100 + 7, y, low, fs, w };
        }
        x = e;
      }
      if (!best) continue;
      const { X, fs, w } = best, h = fs * 1.32, Yy = best.low ? (best.y + 1) * 100 - h - 3 : best.y * 100 + 3;
      s += `<g class="rn"><path d="M${X} ${Yy}h${w}l-4 ${h}h${-w + 4}Z" fill="${K}"/><text x="${X + fs * .3}" y="${Yy + fs}" font-size="${fs}" fill="${W}">${t}</text></g>`;
    }
    return s;
  }

  /* ---------- retratos ---------- */
  const sk = ['#8d5532', '#b87446', '#d99b68', '#f0c094', '#6b3d24'];
  const LOOK = {
    alcides: { k: 2, h: 'curto', x: ['bigode'], t: '#7a9d3a' }, aurora: { k: 0, h: 'afro', x: ['brinco'], t: Y },
    benedito: { k: 4, h: 'palha', x: ['barba'], t: '#e6d9bd' }, beatriz: { k: 3, h: 'chanel', x: ['oculos'], t: '#2f8f83' },
    cicero: { k: 1, h: 'couro', x: ['bigode'], t: '#b5793c' }, carmela: { k: 2, h: 'longo', x: ['flor', 'brinco'], t: R },
    damiao: { k: 0, h: 'raspado', x: ['barba'], t: B }, dalva: { k: 1, h: 'coque', x: ['brinco'], t: '#e58fb0' },
    elias: { k: 3, h: 'boina', x: ['oculos'], t: '#6d6a8a' }, eulalia: { k: 4, h: 'trancas', x: ['brinco'], t: O },
    firmino: { k: 2, h: 'careca', x: ['bigode', 'oculos'], t: '#3b3d46' }, filomena: { k: 3, h: 'lenco', x: [], t: V },
    genival: { k: 1, h: 'cacheado', x: [], t: G }, graca: { k: 0, h: 'grisalho', x: ['oculos', 'brinco'], t: '#d6e3ea' },
    heitor: { k: 3, h: 'topete', x: ['barba'], t: '#c2452f' }, hilda: { k: 2, h: 'ruivo', x: [], t: '#27637c' },
    valdemar: { k: 1, h: 'cartola', x: ['bigode'], t: '#4a4550' }, violeta: { k: 3, h: 'coque', x: ['flor'], t: V },
    vicente: { k: 0, h: 'curto', x: ['oculos', 'barba'], t: W }, vanda: { k: 2, h: 'afro', x: ['flor', 'brinco'], t: B }
  };
  const INK = { A: '#c5301f', B: '#1c5fae', C: '#7b3da6', D: '#0b7667', E: '#ad5a0c', F: '#bd2373', G: '#4a6a10', H: '#6a4632', V: '#1b1512' };
  const BG = { A: '#ffb3a4', B: '#a9d0f3', C: '#dcbcf0', D: '#a5dfd3', E: '#ffd08f', F: '#ffb9d4', G: '#cfe39a', H: '#e2cbb4', V: '#cfc8bb' };
  const tint = who => BG[who[0].toUpperCase()], ink = who => INK[who[0].toUpperCase()];

  function face(who, bg = true) {
    const q = LOOK[who], f = sk[q.k], X = v => q.x.includes(v); let back = '', front = '';
    const cap = 'M27 46C22 12 78 10 73 46L67 36C58 28 42 28 33 36Z';
    switch (q.h) {
      case 'curto': front = p(cap) + gs([[36, 30, 14, 300], [48, 26, 12, 280], [58, 27, 12, 262]], W, 3.5); break;
      case 'afro': back = p('M50 2C82 0 92 26 86 46C90 62 76 70 70 66L30 66C22 70 10 62 14 46C8 26 18 0 50 2Z'); front = p('M29 44C32 28 68 28 71 44C62 34 38 34 29 44Z') + gs([[28, 24, 12, 230], [42, 14, 10, 250], [58, 14, 10, 290], [72, 24, 12, 310], [20, 46, 9, 180], [80, 46, 9, 0]], W, 4); break;
      case 'palha': front = p('M4 34C24 24 76 24 96 34C80 42 20 42 4 34Z', Y) + p('M28 30C30 4 70 4 72 30C60 34 40 34 28 30Z', Y) + p('M28 24C42 29 58 29 72 24L72 31C58 35 42 35 28 31Z', R, 3) + gs([[40, 20, 12, 280], [54, 20, 12, 262], [16, 34, 14, -4], [70, 33, 16, 4]], N, 3); break;
      case 'couro': front = p('M6 38C8 2 92 2 94 38C74 26 26 26 6 38Z', N) + p('M20 30C24 12 76 12 80 30C62 23 38 23 20 30Z', '#c98a45', 3) + p('M50 10l3 6l7 1l-5 5l1 7l-6 -3l-6 3l1 -7l-5 -5l7 -1Z', Y, 2.5) + c(28, 22, 3.4, W, 2) + c(72, 22, 3.4, W, 2); break;
      case 'chanel': back = p('M50 8C84 6 82 40 80 70L62 72L38 72L20 70C18 40 16 6 50 8Z'); front = p('M29 42C30 20 70 20 71 42L62 39L52 42L42 39Z') + gs([[25, 34, 26, 88], [75, 34, 26, 92], [44, 26, 10, 100], [56, 26, 10, 80]], W, 4); break;
      case 'longo': back = p('M50 6C88 4 84 46 90 88L64 92L36 92L10 88C16 46 12 4 50 6Z'); front = p('M29 48C30 22 46 18 52 22C62 18 72 26 71 48C66 38 58 32 52 26C46 34 36 40 29 48Z') + gs([[20, 48, 30, 96], [27, 58, 26, 94], [80, 48, 30, 84], [73, 58, 26, 86]], W, 4); break;
      case 'raspado': front = p('M29 40C28 18 72 18 71 40C62 28 38 28 29 40Z') + gs([[40, 27, 6, 280], [50, 25, 6, 270], [60, 27, 6, 260]], W, 2.5); break;
      case 'coque': back = c(50, 11, 11); front = p('M28 46C22 14 78 12 72 46C66 32 58 28 50 28C42 28 34 32 28 46Z') + gs([[44, 9, 12, 20], [36, 32, 12, 306], [64, 32, 12, 234], [50, 26, 8, 270]], W, 4); break;
      case 'boina': front = p('M29 44L31 34L69 34L71 44C64 38 36 38 29 44Z') + p('M20 34C16 14 48 4 72 14C90 20 86 34 76 35Z', '#4c4a6b') + gs([[34, 26, 24, -20], [48, 28, 24, -10]], W, 4); break;
      case 'trancas': back = [0, 1, 2].map(i => c(20 - i, 56 + i * 13, 8) + c(80 + i, 56 + i * 13, 8)).join('') + c(18, 92, 4, R, 2) + c(82, 92, 4, R, 2); front = p('M27 48C22 12 78 10 73 48C68 34 58 30 50 24C42 30 32 34 27 48Z') + l('M50 12L50 25', 2.5, W) + gs([[40, 26, 12, 230], [60, 26, 12, 310]], W, 3.5); break;
      case 'careca': front = p('M27 52C24 40 26 34 31 32L33 46ZM73 52C76 40 74 34 69 32L67 46Z') + gs([[42, 27, 16, -14]], W, 5); break;
      case 'lenco': back = p('M24 40L76 40L80 66L66 76L34 76L20 66Z', R); front = p('M26 48C20 8 80 8 74 48C64 28 36 28 26 48Z', R) + [[36, 24], [50, 18], [64, 24], [28, 38], [72, 38]].map(a => c(a[0], a[1], 3, W, 0)).join(''); break;
      case 'cacheado': front = [[30, 38], [28, 27], [36, 18], [47, 13], [59, 14], [69, 21], [73, 32], [70, 41], [42, 26], [56, 25]].map(a => c(a[0], a[1], 9, K, 0)).join('') + [[30, 30], [38, 20], [50, 16], [62, 19], [70, 30], [46, 27], [57, 26]].map(a => `<path d="M${a[0] - 4} ${a[1]}a4 4 0 1 1 5 4" fill="none" stroke="${W}" stroke-width="2"/>`).join(''); break;
      case 'grisalho': back = p('M50 8C82 6 82 38 78 60L22 60C18 38 18 6 50 8Z', '#e4e0d8'); front = p('M28 44C28 18 72 18 72 44C62 30 44 30 28 44Z', '#e4e0d8') + gs([[36, 30, 16, 300], [50, 28, 14, 262], [62, 30, 12, 244], [23, 42, 14, 90], [77, 42, 14, 90]], K, 3); break;
      case 'topete': front = p('M28 46C24 26 26 18 34 18C36 2 70 0 76 14C80 26 74 34 72 46L67 36C56 38 44 32 34 34Z') + gs([[38, 24, 28, -22], [44, 28, 26, -12]], W, 4); break;
      case 'ruivo': back = p('M50 6C86 6 90 40 82 72C74 80 68 74 66 68L34 68C32 74 26 80 18 72C10 40 14 6 50 6Z', '#b8451c'); front = p('M29 46C26 20 60 14 72 30L71 46C64 36 44 40 40 30C38 38 34 42 29 46Z', '#b8451c') + gs([[20, 40, 24, 92], [80, 40, 24, 88], [48, 20, 18, 10]], W, 4); break;
      case 'cartola': front = p('M31 4L69 4L71 28L29 28Z') + p('M30 20L70 20L71 28L29 28Z', R, 0) + p('M16 28L84 28L82 35L18 35Z') + gs([[38, 8, 11, 90], [46, 8, 9, 90]], W, 4); break;
    }
    const body = p('M6 104C8 84 28 80 40 78L60 78C72 80 92 84 94 104Z', q.t) + gs([[20, 90, 14, 70], [80, 90, 14, 110]], q.t === W ? K : W, 4) + p('M41 66L59 66L61 80L50 90L39 80Z', f, 4);
    const head = p('M27 46C20 44 20 58 29 58ZM73 46C80 44 80 58 71 58Z', f, 4) + p('M29 40C29 20 71 20 71 40L69 60C66 74 58 80 50 80C42 80 34 74 31 60Z', f);
    const eye = x => p(`M${x - 8} 49C${x - 4} 43 ${x + 4} 43 ${x + 8} 49C${x + 4} 54 ${x - 4} 54 ${x - 8} 49Z`, W, 2.8) + c(x, 49, 3, K, 0) + l(`M${x - 8} 41L${x + 7} 40`, 3.4);
    let ex = '';
    if (X('barba')) ex += p('M31 56C34 62 40 60 44 62L56 62C60 60 66 62 69 56C70 76 60 86 50 86C40 86 30 76 31 56Z', K, 0) + gs([[40, 70, 10, 80], [50, 76, 8, 90], [60, 70, 10, 100]], W, 3);
    ex += X('barba') ? p('M43 67C47 65 53 65 57 67C53 71 47 71 43 67Z', '#d98a7a', 0) : p('M42 68C46 65 54 65 58 68C54 73 46 73 42 68Z', '#b13a2c', 2.4);
    if (X('bigode')) ex += p('M50 61C44 58 34 62 32 68C40 68 46 68 50 64C54 68 60 68 68 68C66 62 56 58 50 61Z', K, 0);
    if (X('oculos')) ex += l('M28 48L32 48M48 48L52 48M68 48L72 48', 3) + `<circle cx="40" cy="49" r="9.5" fill="${W}" fill-opacity=".35" stroke="${K}" stroke-width="3"/><circle cx="60" cy="49" r="9.5" fill="${W}" fill-opacity=".35" stroke="${K}" stroke-width="3"/>`;
    if (X('brinco')) ex += c(25, 64, 4, Y, 2) + c(75, 64, 4, Y, 2);
    if (X('flor')) ex += [[72, 22], [80, 28], [77, 37], [67, 37], [64, 28]].map(a => c(a[0], a[1], 5, R, 1.6)).join('') + c(72, 30, 4, Y, 1.6);
    return (bg ? `<path d="M0 0h100v100h-100Z" fill="${tint(who)}"/>` : '') + back + body + head + eye(40) + eye(60) + l('M50 46L47 59L53 60', 3) + front + ex;
  }
  let uid = 0;
  const portrait = (who, cls = '') => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true">${face(who)}</svg>`;
  // ficha redonda no mapa
  function token(who, x, y, letter) {
    const id = 'k' + (++uid);
    return `<g class="tk" transform="translate(${x} ${y})"><clipPath id="${id}"><circle cx="50" cy="47" r="40"/></clipPath><circle cx="50" cy="47" r="45" fill="${ink(who)}"/><g clip-path="url(#${id})"><g transform="translate(8 5) scale(.84)">${face(who)}</g></g><circle cx="80" cy="80" r="18" fill="${ink(who)}" stroke="${W}" stroke-width="4"/><text x="80" y="88" text-anchor="middle" font-size="24" fill="${W}">${letter}</text></g>`;
  }

  /* ---------- capas dos folhetos ---------- */
  const COVER = {
    padaria: [['fogao', 14, 42, 1.05], ['barril', 112, 70, .74]], sitio: [['vaca', 20, 50, 1.2], ['poco', 124, 34, .62]], praia: [['coqueiro', 6, 22, 1.36], ['guardasol', 102, 60, .86]],
    academia: [['halteres', 14, 40, 1.12], ['armario', 116, 54, .74]], junina: [['fogueira', 40, 30, 1.2], ['arvore', 128, 48, .62], ['arvore', -14, 54, .56]], biblioteca: [['estante', 12, 30, 1.2], ['cadeira', 124, 66, .74]],
    hotel: [['mala', 14, 52, 1.06], ['planta', 118, 48, .84]], estacao: [['relogio', 26, 18, 1.34], ['mala', 114, 74, .7]], teatro: [['piano', 12, 48, 1.1], ['estatua', 116, 44, .84]],
    barco: [['rede', 14, 40, .86], ['barril', 118, 78, .62]], casarao: [['relogio', 14, 24, 1.26], ['armario', 116, 52, .8]], museu: [['estatua', 26, 20, 1.32], ['planta', 122, 66, .72]]
  };
  const SKY = { padaria: Y, sitio: '#8fd0ef', praia: '#ffb347', academia: '#ff9db0', junina: '#c9372a', biblioteca: '#bca8f0', hotel: '#93d0c4', estacao: '#ffc933', teatro: '#e2574a', barco: '#77c7e6', casarao: '#c9b3ee', museu: '#ff9d5c' };
  function cover(theme, i) {
    const sky = SKY[theme], night = i % 2; let rays = '';
    for (let a = 0; a < 12; a++) rays += g(136 + 26 * Math.cos(a * .5236), 40 + 26 * Math.sin(a * .5236), 18, a * 30, night ? W : K, 6);
    const disc = night ? c(136, 40, 21, W) + p('M128 24A19 19 0 1 0 150 52A17 17 0 0 1 128 24Z', S, 0) : c(136, 40, 20, theme === 'padaria' || theme === 'estacao' ? R : Y) + rays;
    const land = p('M-4 122C40 108 70 126 110 116C140 110 160 118 184 112L184 170L-4 170Z', K, 0) + [...Array(9)].map((_, k) => g(8 + k * 20, 150 - k * 13 % 18, 20, k % 2 ? -8 : 6, sky, 4)).join('');
    return `<svg viewBox="0 0 180 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h180v160h-180Z" fill="${sky}"/>${disc}${land}${COVER[theme].map(([t, x, y, z]) => `<g transform="translate(${x} ${y}) scale(${z})">${sprite(t, t === 'rede' ? 2 : 1, 1)}</g>`).join('')}</svg>`;
  }

  /* ---------- capa do jogo: rua à noite, lua e detetive ---------- */
  function hero() {
    let s = `<path d="M0 0h900v560h-900Z" fill="${R}"/>`;
    // raios entalhados em volta da lua
    for (let a = 0; a < 26; a++) { const t = a / 26 * Math.PI * 2; s += g(640 + 142 * Math.cos(t), 190 + 142 * Math.sin(t), a % 2 ? 70 : 120, a / 26 * 360, a % 2 ? K : Y, 15); }
    s += c(640, 190, 122, Y, 9) + p('M664 70A122 122 0 0 1 664 310A150 150 0 0 0 664 70Z', O, 0);
    // rosto da lua
    s += p('M578 172C592 154 616 154 628 172C614 184 592 184 578 172Z', W, 6) + c(604, 171, 8, K, 0) + p('M660 172C674 154 696 154 708 172C696 184 674 184 660 172Z', W, 6) + c(686, 171, 8, K, 0) + l('M572 146L630 138M656 138L712 148', 8) + l('M646 170L632 222L654 226', 7) + p('M600 252C626 240 662 240 688 250C662 274 624 274 600 252Z', R, 6) + gs([[560, 210, 34, 20], [556, 226, 30, 12], [720, 206, 34, 160], [724, 222, 30, 168]], K, 7);
    // casario
    const house = (x, w, h, col, k) => { const y = 470 - h; let t = p(`M${x} ${y}L${x + w} ${y - 4}L${x + w} 480L${x} 480Z`, col, 7) + p(`M${x - 8} ${y + 4}L${x + w / 2} ${y - 48}L${x + w + 8} ${y}Z`, K, 0) + gs([[x + w * .3, y - 6, w * .22, -48], [x + w * .5, y - 8, w * .24, -90], [x + w * .7, y - 8, w * .22, -132]], W, 7);
      for (let i = 0; i < 2; i++) { const a = x + w * (.2 + i * .42), lit = (i + k) % 2; t += p(`M${a} ${y + 30}C${a} ${y + 14} ${a + w * .2} ${y + 14} ${a + w * .2} ${y + 30}L${a + w * .2} ${y + 66}L${a} ${y + 66}Z`, lit ? Y : K, 5) + l(`M${a + w * .1} ${y + 20}L${a + w * .1} ${y + 66}M${a} ${y + 42}L${a + w * .2} ${y + 42}`, 3.5, lit ? K : W); }
      return t + p(`M${x + w * .38} 480L${x + w * .38} ${418}C${x + w * .38} 400 ${x + w * .62} 400 ${x + w * .62} 418L${x + w * .62} 480Z`, k % 3 ? K : N, 5) + gs([[x + 10, y + 86, 30, 0], [x + w - 42, y + 96, 30, 0]], W, 4); };
    s += p('M-10 330C120 280 240 330 360 300C520 262 700 330 910 290L910 480L-10 480Z', '#7c1f17', 0);
    s += house(-20, 132, 150, '#5fb7d8', 0) + house(118, 118, 190, '#f59ab0', 1) + house(242, 140, 140, Y, 2) + house(388, 116, 176, '#8cc6a0', 3) + house(510, 134, 132, '#b9a3f2', 4) + house(650, 118, 168, O, 5) + house(774, 140, 146, '#5fb7d8', 6);
    // calçada
    s += p('M-10 474L910 466L910 570L-10 570Z', K, 0); for (let i = 0; i < 26; i++) s += g(i * 37 - 12, 494 + i * 29 % 56, 40, i % 3 - 1, W, 5);
    // detetive de costas para a rua, com a lupa
    s += `<g transform="translate(384 246) scale(.64)">` + p('M30 370C24 260 34 190 74 164L156 160C204 182 214 260 214 370Z', '#3a312c', 8) + p('M74 166L112 214L156 160L170 200L118 262L62 206Z', '#5a4b42', 6) + gs([[60, 350, 110, 272], [84, 356, 80, 270], [112, 354, 70, 270], [150, 356, 90, 268], [184, 350, 110, 264]], W, 7) + p('M82 122L146 120L150 170L114 196L78 172Z', sk[1], 6) + p('M72 80C72 56 156 54 158 80L156 132C150 164 80 166 74 134Z', sk[1], 7) + p('M84 104C92 96 106 96 112 104C104 112 92 112 84 104ZM124 104C130 96 144 96 150 104C142 112 132 112 124 104Z', W, 4) + c(100, 104, 4.4, K, 0) + c(139, 104, 4.4, K, 0) + l('M118 100L112 126L122 128', 5) + p('M114 132C98 124 88 134 84 142C98 142 108 142 114 136C120 142 132 142 148 140C142 130 128 124 114 132Z', K, 0) + p('M20 82C60 62 170 58 212 78C180 98 60 100 20 82Z', K, 5) + p('M62 74C58 14 98 26 116 34C136 18 172 14 170 72C140 82 92 84 62 74Z', K, 5) + p('M62 64C92 74 140 72 170 62L170 74C140 84 92 86 62 76Z', R, 4) + gs([[78, 58, 26, 280], [96, 62, 22, 272], [146, 58, 28, 262], [40, 82, 40, -4], [156, 78, 40, 4]], W, 6) + p('M176 214C214 232 244 214 262 172L238 158C228 186 210 190 190 180Z', '#3a312c', 7) + p('M236 160C232 142 250 134 262 142C274 150 272 170 260 176Z', sk[1], 5) + l('M254 160L286 108', 15) + l('M254 160L286 108', 5, L) + `<circle cx="306" cy="74" r="42" fill="${W}" fill-opacity=".45" stroke="${K}" stroke-width="13"/>` + gs([[284, 62, 32, -50], [292, 76, 20, -50]], W, 7) + `</g>`;
    return `<svg viewBox="384 50 480 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;
  }

  root.Arte = { sprite, board, portrait, face, token, cover, hero, ink, tint, K, W };
})(typeof self !== 'undefined' ? self : globalThis);
