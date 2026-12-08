# Obrigado + upsell — 150 Dinâmicas Natalinas

**Endereço:** `https://educationworld.site/150-dinamicas-natalinas/obrigado/`
(conferência com a oferta já aberta: `?cta=1`)

Esta pasta é a **página de obrigado** dos 3 planos da oferta (Básico, Exclusivo
e Premium) e, ao mesmo tempo, a **página de upsell** das *50 Dinâmicas
Natalinas em Vídeo*. Ela substitui o upsell de funil da VIS, porque o upsell
da VIS só cobra em cartão salvo (1 clique) e a oferta agora é só PIX
(Stripe caiu em 16/11/2026). Aqui o "sim" leva para o checkout PIX do upsell.

## Como funciona

1. Abre direto na conversa, sem notificação (decisão de 07/12). As mensagens
   chegam uma a uma, cada uma depois de "digitando…"; antes do áudio, o status
   mostra "gravando áudio…". O áudio aparece e tenta tocar sozinho.
2. **Som bloqueado:** sem um toque do usuário, a maioria dos celulares não
   toca áudio com som. Nesse caso aparece "▶ Toque no play para ouvir", e o
   primeiro toque em qualquer lugar da tela já começa o áudio. Se ninguém
   tocar em 15 s (`SEM_AUDIO_MS`), a oferta aparece mesmo assim.
3. **A oferta só aparece quando o áudio chega em `CTA_EM_SEGUNDOS`**
   (`script.js`), o ponto em que ele diz "toca no botão verde que apareceu".
   Antes disso, o status vira "digitando…" e a oferta entra como mensagem.
4. **Não dá para pular o áudio para a frente** (decisão de 08/12): a barra e qualquer outro jeito de avançar voltam para o ponto mais longe já ouvido; voltar para trás pode. A oferta usa esse ponto, não a posição da barra.
5. Também aparece se o áudio terminar, ou se o arquivo não carregar (3 s
   depois), para ninguém ficar sem botão. Depois de aparecer, não some.
6. **Downsell:** "Não, obrigado." vira uma mensagem verde do comprador, e
   chega a resposta: os mesmos 50 vídeos por R$ 19,90. Só depois aparece
   "Não, obrigado. Continuar" → `../upsell-app/` (upsell 2, o app
   Animador da Festa; desde 08/12).

Conferência: `?cta=1` abre direto na oferta; `?cta=down` abre no downsell.

## Para ligar

| Item | Onde | Situação |
|---|---|---|
| Áudio | `audio/upsell.mp3` | ElevenLabs, voz "Dani - Warm Brazilian Social Media Voice", Multilingual v2, mais animada: velocidade 1.12, stability 0.32, style 0.45, texto com exclamações; 59,3 s, falando "vinte e sete reais" (07/12; conferido por transcrição) |
| Ponto do botão | `CTA_EM_SEGUNDOS` em `script.js` | 47,8 s: fim da pausa de 47,0–47,8 s, quando começa "Se você quiser, é só tocar no botão verde" (silencedetect + alinhamento do ElevenLabs) |
| Checkout do upsell | `href` do `#cta` | `visplatform.pro/checkout-fast/50-dinamicas-natalinas-em-video` (**produto ainda não criado na VIS**) |
| Preço | texto no HTML e `PRECO_UPSELL`/`PRECO_DOWNSELL` no JS | upsell R$ 27,00 · downsell R$ 19,90 (decisão de 07/12; antes R$ 47 / R$ 39,90) |
| Checkout do downsell | `href` do `#cta-down` | `visplatform.pro/checkout-fast/50-dinamicas-natalinas-em-video-downsell` (**produto ainda não criado na VIS**) |
| Obrigado dos 3 planos | campo "URL de obrigado" dos produtos 103, 104 e 106 na VIS | **não ligado** ainda |

Ao trocar o áudio, suba o `?v=` do `src` em `index.html` (o nginx deste vhost
manda cache de 30 dias para js/css; o mp3 vai pelo `location /`).

## Rastreamento

- Meta Pixel `2275808619647912`: `PageView` na carga, `ViewContent` (27,00)
  quando a oferta aparece e `InitiateCheckout` no clique, com 27,00 ou 19,90
  conforme o botão.
- O clique espera 400 ms antes de sair (mesmo motivo da página de vendas).
  Se o Pixel falhar, o comprador sai na hora.
- UTMs e `xcod` da URL vão para o checkout (`xcod` → `sck`,
  `utm_source` → `src`), como na página de vendas.

## Copy da oferta (na página)

- **50 Dinâmicas Natalinas em Vídeo**
- 🎬 Cada dinâmica explicada em vídeo curto
- 📺 Dá para passar na TV para todo mundo ver junto
- 👨‍👩‍👧‍👦 Para crianças, adultos e a família inteira
- 📩 Chega no mesmo e-mail do seu pedido
- Para quem acabou de comprar: **R$ 27,00** no Pix
- Downsell: "Entendi! 😊 Antes de você ir… Se R$ 27 ficou pesado agora,
  consigo liberar os mesmos 50 vídeos por R$ 19,90 aqui nesta conversa."
  Botão: **QUERO POR R$ 19,90**
- Botão: **SIM, QUERO OS 50 VÍDEOS**
- Pagamento único no Pix · Garantia de 7 dias

## Roteiro do áudio (ElevenLabs)

Voz brasileira, tom de conversa de WhatsApp, calorosa, sem cara de locução.
Cerca de 60–70 s. O botão aparece na frase marcada com ⏱.

> Oi, tudo bem? Aqui é da equipe das 150 Dinâmicas Natalinas. Primeiro:
> obrigado pela confiança! Seu pedido foi aprovado e o acesso já está indo
> pro seu e-mail.
>
> Agora, antes de você sair, deixa eu te contar uma coisa rapidinho.
>
> Sabe aquela hora da ceia em que todo mundo está junto, você abre o material
> e pensa: "como é que eu explico essa brincadeira agora?". Pois é. Ler é uma
> coisa. Explicar pra família inteira, com criança correndo e tio conversando
> alto, é outra.
>
> Foi por isso que a gente preparou cinquenta dinâmicas em vídeo. Cada vídeo
> mostra, rapidinho, como a brincadeira funciona. Você dá o play, até na TV da
> sala, e todo mundo entende junto. Sem ler, sem ensaiar, sem aquele branco na
> hora.
>
> E como você acabou de levar as cento e cinquenta dinâmicas, eu liberei os
> vídeos aqui por vinte e sete reais, no Pix.
>
> ⏱ Se você quiser, é só tocar no botão verde que apareceu aqui embaixo. O
> acesso chega no mesmo e-mail.
>
> Se não quiser, tudo bem também: é só tocar em "não, obrigado". Um Natal muito
> feliz pra você e pra sua família!
