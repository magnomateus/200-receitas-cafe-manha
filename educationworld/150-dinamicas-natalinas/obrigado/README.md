# Obrigado + upsell — 150 Dinâmicas Natalinas

**Endereço:** `https://educationworld.site/150-dinamicas-natalinas/obrigado/`
(conferência com a oferta já aberta: `?cta=1`)

Esta pasta é a **página de obrigado** dos 3 planos da oferta (Básico, Exclusivo
e Premium) e, ao mesmo tempo, a **página de upsell** das *50 Dinâmicas
Natalinas em Vídeo*. Ela substitui o upsell de funil da VIS, porque o upsell
da VIS só cobra em cartão salvo (1 clique) e a oferta agora é só PIX
(Stripe caiu em 16/11/2026). Aqui o "sim" leva para o checkout PIX do upsell.

## Como funciona

1. A conversa abre como no WhatsApp: "Pagamento aprovado", "Espera, não fecha
   ainda… gravei um áudio", e o áudio aparece (status "gravando áudio…").
2. O áudio tenta tocar sozinho. No celular quase sempre é bloqueado, então
   aparece o aviso verde **"Toque no play para ouvir"**.
3. **A oferta só aparece quando o áudio chega em `CTA_EM_SEGUNDOS`**
   (`script.js`), o ponto em que ele diz "toca no botão verde que apareceu".
   Antes disso, o status vira "digitando…" e a oferta entra como mensagem.
4. Também aparece se o áudio terminar, ou se o arquivo não carregar (3 s
   depois), para ninguém ficar sem botão. Depois de aparecer, não some.
5. Embaixo da oferta: "Não, obrigado. Quero ir para o meu acesso" →
   `https://visplatform.pro/member/courses`.

## Para ligar

| Item | Onde | Situação |
|---|---|---|
| Áudio | `audio/upsell.mp3` | **falta** — gerar no ElevenLabs com o roteiro abaixo |
| Ponto do botão | `CTA_EM_SEGUNDOS` em `script.js` | 52 (estimado; acertar pelo áudio final) |
| Checkout do upsell | `href` do `#cta` | `visplatform.pro/checkout-fast/50-dinamicas-natalinas-em-video` (**produto ainda não criado na VIS**) |
| Preço | `#preco` no HTML e `PRECO` no JS | R$ 19,90 (suposição; trocar nos dois) |
| Obrigado dos 3 planos | campo "URL de obrigado" dos produtos 103, 104 e 106 na VIS | **não ligado** ainda |

Ao trocar o áudio, suba o `?v=` do `src` em `index.html` (o nginx deste vhost
manda cache de 30 dias para js/css; o mp3 vai pelo `location /`).

## Rastreamento

- Meta Pixel `2275808619647912`: `PageView` na carga, `ViewContent` quando a
  oferta aparece e `InitiateCheckout` no clique, os dois com 19,90 BRL.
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
- Só nesta página: **R$ 19,90** no Pix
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
> vídeos aqui por só dezenove e noventa, no Pix.
>
> ⏱ Se você quiser, é só tocar no botão verde que apareceu aqui embaixo. O
> acesso chega no mesmo e-mail.
>
> Se não quiser, tudo bem também: é só tocar em "não, obrigado". Um Natal muito
> feliz pra você e pra sua família!
