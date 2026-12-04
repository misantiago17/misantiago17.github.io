# Armadilhas conhecidas deste repo

Lista curta usada pela review-full. Uma linha por padrão: padrão — onde aparece — visto em.

- Embed do YouTube com `start`/`end`: o `end` só vale na primeira reprodução; loop precisa checar `currentTime` — script.js (capas em vídeo) — 0a8003d, dez/2026
- Link ativo do menu via IntersectionObserver: seção sem link no menu (#inicio) deixa destaque velho; seção curta no fim (#contato) pode nunca ativar — script.js initScrollState — dez/2026
- APIs que não existem no iPhone (requestFullscreen em elemento) falham em silêncio com `?.`; esconder o controle — script.js initPlayables — dez/2026
- Playables são builds de terceiros rodando na mesma origem, sem sandbox no iframe — index.html #playables — dez/2026 (aberto)
- README descrevendo coisas que não existem mais no código (TODOs, funções) — README.md — dez/2026
