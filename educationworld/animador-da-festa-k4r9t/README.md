# Animador da Festa (app) — upsell das 150 Dinâmicas Natalinas

**Endereço:** `https://educationworld.site/animador-da-festa-k4r9t/`
O sufixo `k4r9t` existe para o endereço não ser adivinhado: o app é de quem
comprou. Não linkar de nenhuma página pública; ele entra só na área de membros
/ e-mail de entrega. `noindex` no HTML.

## O que é
App de celular (página única, sem servidor) com as 150 dinâmicas do PDF:
roleta realista que sorteia a dinâmica (filtros: momento, sem material,
crianças pequenas, só as calmas), ficha com passo a passo, lista com busca,
"já jogamos" e favoritas, placar de equipes, cronômetro com som, amigo
secreto (sorteio no celular ou link pelo WhatsApp). Sons sintetizados
(WebAudio), sem arquivo de áudio.

## Arquivos
- `index.html` — o app inteiro (HTML, CSS e JS).
- `dinamicas.json` — as 150 dinâmicas, extraídas do PDF do produto
  (`n,t,m,d,i,p,u,e,mt,ps,v,va,dc`). Materiais que pedem página do PDF dizem
  "imprima a pág. N do PDF".
- `sw.js` — guarda o app no celular: depois da primeira visita abre sem
  internet. **Ao mudar qualquer arquivo, suba `VERSAO` no `sw.js`.**
- `manifest.webmanifest` + `icons/` — instalar na tela inicial.
- `fonts/` — Fredoka e Nunito locais (não depende do Google Fonts).

## Amigo secreto pelo WhatsApp
O link mandado a cada pessoa é `../amigo-secreto/#NOEL-<código>`: a página
pública `educationworld/amigo-secreto/` só mostra o presente e o nome, sem
nada do app. O código é o nome invertido em base64 (esconde, não protege).

## Dados do usuário
Tudo no `localStorage` do celular (prefixo `animador:`): jogadas, favoritas,
equipes, participantes e sorteio. Nada vai para servidor.
