# Upsell estilo WhatsApp — A Fé Explicada BR (Tempos Litúrgicos)

**Endereço:** `https://eucaristiaexplicada.shop/a-fe-explicada/upsell-whats/`
(conferência: `?cta=1` abre na oferta; `?cta=down` abre no downsell)

Versão de TESTE do upsell, ao lado de `../upsell/` (que continua igual).
Modelo: `educationworld/150-dinamicas-natalinas/obrigado/` (conversa de
WhatsApp com áudio). Criada em 17/12/2026 a pedido do Magno.

## Como funciona

1. A conversa começa sozinha: "Pagamento aprovado!", "Espera, não fecha
   ainda…", "gravando áudio…" e o áudio, que tenta tocar sozinho. Com o som
   bloqueado, aparece "Toque no play" e o primeiro toque começa o áudio.
2. O cartão da oferta (R$ 27) só aparece quando o áudio chega em
   `CTA_EM_SEGUNDOS` (48,9 s), o fim da pausa antes de "Se fizer sentido pra
   você, é só tocar no botão verde". Também aparece se o áudio terminar, não
   carregar, ou não começar em 15 s. Não dá para pular o áudio para a frente.
3. "Não, obrigado." vira a resposta verde do comprador e chega o downsell
   (R$ 17) na mesma conversa. Depois, "Não, obrigado. Continuar" →
   `../obrigado/` com o `wiapy_sell`.

## A compra: 1 clique da Wiapy

O botão verde é o `sell.min.js` da Wiapy (`initWiapyUpsell`), o mesmo da
página atual, desenhado em `#wiapy_upsell` e `#wiapy_downsell`. Ele lê o
`wiapy_sell` da URL: cartão → confirma as parcelas e cobra sem preencher
nada; Pix → abre o checkout do produto com o `wiapy_sell`. O link de recusa
que ele desenha fica escondido (styles.css); a recusa é a da conversa.

- Upsell `6b22c81f1035f19c4bc40efc` — R$ 27,00
- Downsell `6b22c7aa50e37c9b1ce3de8c` — R$ 17,00
- PREÇOS escritos à mão no HTML e no JS = valores na Wiapy. MUDOU LÁ, MUDA AQUI.

Cada oferta diz "extra opcional, cobrado à parte" (os chargebacks de
"não autorizei" do Liturgical Seasons em inglês vieram do 1 clique).

## Ligada (17/12/2026 08:15)

Wiapy > A Fé Explicada > Upsells > página externa = este endereço, no lugar
de `../upsell/` (que segue no ar: para voltar, é só pôr o endereço antigo lá).

## Pixel

`1588444539977858` (A Fé Explicada BR): PageView, ViewContent (27) quando a
oferta aparece, InitiateCheckout (27 ou 17) no toque do botão. A Purchase
vem da integração da Wiapy.

## Áudio

`audio/upsell.mp3` — ElevenLabs, voz "Moutella - Brazilian Mentor"
(`X3j2R63Qu4Gdv6dsU2hB`, a dos criativos BR), eleven_multilingual_v2,
speed 1.1 + atempo 1,10 + loudnorm -16, mono 96k → 62,4 s. Fala em nome da
"equipe d'A Fé Explicada" (não do padre André). Ponto do botão tirado do
alinhamento do ElevenLabs: 53,52–54,16 s no bruto ÷ 1,10 = 48,66–49,24 s.
Ao trocar o áudio, suba o `?v=` do `src` em `index.html`.

Roteiro (aprovado pelo Magno 17/12 00:41):

> Oi, tudo bem? Aqui é da equipe d'A Fé Explicada. Primeiro: obrigado pela
> confiança! Seu pedido foi aprovado e o acesso já está indo pro seu e-mail.
> Antes de você sair, deixa eu te contar uma coisa rapidinho.
> Muita gente vai à Missa a vida inteira e nunca entendeu por que a Igreja
> vive o Advento antes do Natal, por que a Quaresma tem quarenta dias, ou o
> que se celebra em cada época do ano. E aí cada tempo passa sem a gente
> viver de verdade.
> Por isso a gente preparou o guia Tempos Litúrgicos. Ele explica, de um
> jeito simples, o Advento, o Natal, a Quaresma, a Páscoa e o Tempo Comum: o
> sentido de cada tempo e como viver cada um em casa e em família.
> Ele é um extra, separado do que você já comprou, e sai por vinte e sete
> reais, pagamento único.
> ⏱ Se fizer sentido pra você, é só tocar no botão verde que apareceu aqui
> embaixo. O acesso chega no mesmo e-mail.
> Se não quiser, tudo bem: é só tocar em "não, obrigado". Que Deus abençoe
> você e a sua família!
