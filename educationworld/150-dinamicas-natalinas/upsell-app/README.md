# Upsell 2 — app Animador da Festa (150 Dinâmicas Natalinas)

**Endereço:** `https://educationworld.site/150-dinamicas-natalinas/upsell-app/`
(conferência: `?cta=1` abre na oferta; `?cta=down` no downsell)

## Funil (08/12/2026)
1. Front (planos 103, 104, 106) → obrigado dos funis 5, 6, 7 →
   `../obrigado/` = upsell 1 (50 Dinâmicas em Vídeo, R$ 27 / downsell R$ 19,90).
2. Upsell 1 comprado (produtos 132 e 133): obrigado da VIS → **esta página**.
   Upsell 1 recusado: "Não, obrigado. Continuar" → **esta página**.
3. Aqui: app por **R$ 19,90** (produto 134, `checkout-fast/animador-da-festa`);
   "Não, obrigado" → downsell **R$ 12,90** (produto 135,
   `checkout-fast/animador-da-festa-downsell`); recusa final →
   `visplatform.pro/member/courses`.
4. Comprou o app: o obrigado da VIS (134 e 135) leva direto ao app,
   `educationworld.site/animador-da-festa-k4r9t/`. O mesmo link fica na área de
   membros DINAMICAS NATALINAS (área 10), aula "Abrir o app Animador da Festa".

## Como funciona
Conversa de WhatsApp (mesmo CSS do upsell 1) com uma mensagem de **vídeo**:
entra tocando sem som com "Seu vídeo já começou. Toque para ouvir"; o toque liga
o som e volta ao começo. Não dá para pular para a frente. A oferta aparece em
`CTA_EM_SEGUNDOS` (32 s, quando o vídeo diz "Toque no botão abaixo"), no fim do
vídeo, 3 s depois de erro do vídeo, ou em 15 s se o vídeo não tocar.

## Vídeo
`video/app.mp4` — 35 s, 720x1280, gravado do app de verdade (roleta, passo a
passo, lista, placar, cronômetro, amigo secreto) com trilha de Jingle Bells
(domínio público) sintetizada e efeitos. **Ainda sem narração.** Ao trocar o
vídeo, suba o `?v=` do `src` e confira `CTA_EM_SEGUNDOS`.

## Rastreamento
Pixel `2275808619647912`: `PageView`, `ViewContent` (19,90) quando a oferta
aparece, `InitiateCheckout` com 19,90 ou 12,90. UTMs/`xcod` vêm da URL ou do
`sessionStorage` (`natal_track`, o mesmo do upsell 1) e vão para o checkout.
