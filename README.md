# Álibi

Jogo de lógica e mistério para celular, em português. Cada linha e cada coluna do mapa tem exatamente uma pessoa. Leia as pistas, coloque todo mundo no lugar e descubra quem ficou a sós com a vítima.

**Jogar:** https://eduardosimasl.github.io/alibi/

- 24 casos fixos, 4 em cada dificuldade: Muito fácil, Fácil, Médio, Difícil, Especialista e Mestre
- Casos inéditos em todas as dificuldades
- Todo caso tem uma única solução
- Sem login e sem banco de dados: o progresso fica no aparelho

## Estrutura

| Arquivo | O que faz |
|---|---|
| `docs/` | O site publicado, sem etapa de build |
| `docs/engine.js` | Gera mapas e pistas, resolve por dedução e dá as dicas |
| `docs/art.js` | Todos os desenhos, em SVG |
| `docs/app.js` | Telas, toque e progresso |
| `docs/cases.js`, `docs/seeds.js` | Casos fixos e números de casos inéditos que montam rápido |
| `tools/` | Geração e conferência dos casos |

## Rodar e conferir

```bash
python3 -m http.server 8791 --directory docs
node tools/check-cases.js
```

`check-cases.js` é um verificador independente do motor do jogo: enumera as soluções de cada caso fixo e confirma que só existe uma.
