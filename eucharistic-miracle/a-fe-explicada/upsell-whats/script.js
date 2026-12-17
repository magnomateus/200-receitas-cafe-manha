/* Upsell Tempos Liturgicos (A Fe Explicada BR), estilo conversa de WhatsApp
   com audio. Base: educationworld/150-dinamicas-natalinas/obrigado/script.js.

   DIFERENCA PARA A BASE: a compra e o 1 clique da Wiapy (sell.min.js), e nao
   um link de checkout. O script da Wiapy desenha o botao dentro de
   #wiapy_upsell e #wiapy_downsell e le o wiapy_sell da URL: cartao = cobra
   sem preencher nada (confirma as parcelas); Pix = vai para o checkout do
   produto ja com o wiapy_sell. O link de recusa que ele desenha fica
   escondido (styles.css): a recusa e a nossa, dentro da conversa.

   O QUE AJUSTAR AQUI
   - CTA_EM_SEGUNDOS: o segundo do audio em que ele chama para o botao.
   - PRECO_UPSELL / PRECO_DOWNSELL: usados no Pixel (o texto fica no HTML).
   - Conferencia: ?cta=1 abre direto na oferta; ?cta=down abre no downsell.

   REGRAS (iguais as da base)
   - A oferta tambem aparece se o audio terminar ou nao carregar, ou se ele
     nao comecar em SEM_AUDIO_MS (som bloqueado e ninguem tocou).
   - Nao da para pular o audio para a frente; voltar pode.
   - Depois de aparecer, a oferta nao some.
*/
(function () {
    'use strict';

    var CTA_EM_SEGUNDOS = 48.9; // fim da pausa antes de "Se fizer sentido" (README)
    var PRECO_UPSELL = 27.00;
    var PRECO_DOWNSELL = 17.00;
    var MOEDA = 'BRL';
    var PRODUTO = {
        content_type: 'product',
        content_name: 'Tempos Liturgicos',
        content_ids: ['6b22c81f1035f19c4bc40efc']
    };
    var CHECKOUT_UPSELL = 'https://pay.wiapy.com/checkout/6b22c81f1035f19c4bc40efc';
    var CHECKOUT_DOWNSELL = 'https://pay.wiapy.com/checkout/6b22c7aa50e37c9b1ce3de8c';
    var OBRIGADO = 'https://eucaristiaexplicada.shop/a-fe-explicada/obrigado/';
    var SEM_AUDIO_MS = 15000;
    var BARRAS = 38;

    var q = new URLSearchParams(window.location.search);
    var $ = function (id) { return document.getElementById(id); };

    var audio = $('audio');
    var bolhaAudio = $('bolha-audio');
    var play = $('play');
    var barra = $('barra');
    var ondas = $('ondas');
    var tempo = $('tempo');
    var toque = $('toque');
    var oferta = $('oferta');
    var recusa = $('recusa');
    var digitando = $('digitando');
    var status = $('status');

    var ofertaMostrada = false;
    var downMostrado = false;
    var audioComErro = false;
    var barrasEl = [];

    /* ---------- utilidades ---------- */

    function espera(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

    function agora() {
        var d = new Date();
        return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    }

    function mmss(s) {
        if (!isFinite(s) || s < 0) s = 0;
        s = Math.floor(s);
        return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
    }

    function rolarAte(el) {
        try { el.scrollIntoView({ behavior: 'smooth', block: 'end' }); }
        catch (e) { window.scrollTo(0, document.body.scrollHeight); }
    }

    function mostrar(el) {
        el.hidden = false;
        var h = el.querySelector('.hora');
        if (h && !h.textContent) h.textContent = agora();
        void el.offsetWidth;
        el.classList.add('visivel');
        rolarAte(el);
    }

    function setStatus(txt) { status.textContent = txt; }

    function digitar(ms, txtStatus) {
        setStatus(txtStatus || 'digitando…');
        digitando.hidden = false;
        rolarAte(digitando);
        return espera(ms).then(function () {
            digitando.hidden = true;
            setStatus('online');
        });
    }

    /* ---------- ondas do audio ---------- */

    (function desenharOndas() {
        var semente = 7;
        for (var i = 0; i < BARRAS; i++) {
            semente = (semente * 9301 + 49297) % 233280;
            var r = semente / 233280;
            var alt = 6 + Math.round((0.35 + 0.65 * Math.abs(Math.sin(i * 0.55)) * (0.5 + r / 2)) * 20);
            var b = document.createElement('i');
            b.style.height = alt + 'px';
            ondas.appendChild(b);
            barrasEl.push(b);
        }
    })();

    function pintarOndas(fracao) {
        var n = Math.round(fracao * BARRAS);
        for (var i = 0; i < BARRAS; i++) barrasEl[i].classList.toggle('ok', i < n);
    }

    /* ---------- Pixel ---------- */

    function evento(nome, valor) {
        if (typeof fbq !== 'function') return;
        var d = { value: valor, currency: MOEDA };
        for (var k in PRODUTO) d[k] = PRODUTO[k];
        fbq('track', nome, d);
    }

    /* ---------- botoes de 1 clique da Wiapy ---------- */

    function botaoWiapy(elementId, checkout, texto, valor) {
        if (typeof window.initWiapyUpsell !== 'function') {
            // sem o script da Wiapy: um link simples para o checkout, com o wiapy_sell
            var a = document.createElement('a');
            var u = new URL(checkout);
            if (q.get('wiapy_sell')) u.searchParams.set('wiapy_sell', q.get('wiapy_sell'));
            a.href = u.toString();
            a.className = 'cta';
            a.textContent = texto;
            a.style.display = 'block';
            $(elementId).appendChild(a);
        } else {
            window.initWiapyUpsell({
                elementId: elementId,
                linkUrl: checkout,
                linkText: texto,
                styles: {
                    backgroundColor: '#25d366',
                    hoverBackgroundColor: '#1da851',
                    fontSize: '17px',
                    fontWeight: '800',
                    padding: '15px 10px',
                    borderRadius: '8px'
                },
                refusalLinkUrl: OBRIGADO,
                refusalLinkText: 'Não, obrigado.'
            });
        }
        // InitiateCheckout no toque do botao (o clique segue sem esperar)
        $(elementId).addEventListener('click', function (e) {
            var alvo = e.target && e.target.closest && e.target.closest('button, a.cta');
            if (alvo && !alvo.disabled) { try { evento('InitiateCheckout', valor); } catch (err) {} }
        }, true);
    }

    botaoWiapy('wiapy_upsell', CHECKOUT_UPSELL, 'SIM, QUERO O GUIA', PRECO_UPSELL);
    botaoWiapy('wiapy_downsell', CHECKOUT_DOWNSELL, 'QUERO POR R$ 17,00', PRECO_DOWNSELL);

    // a recusa final leva o wiapy_sell, como o link de recusa da Wiapy
    (function () {
        var a = $('ir-acesso');
        var u = new URL(OBRIGADO);
        if (q.get('wiapy_sell')) u.searchParams.set('wiapy_sell', q.get('wiapy_sell'));
        a.href = u.toString();
    })();

    /* ---------- oferta e downsell ---------- */

    function mostrarOferta(imediato) {
        if (ofertaMostrada) return Promise.resolve();
        ofertaMostrada = true;
        var antes = imediato ? Promise.resolve() : digitar(1300);
        return antes.then(function () {
            mostrar(oferta);
            try { evento('ViewContent', PRECO_UPSELL); } catch (e) {}
            return espera(imediato ? 0 : 800);
        }).then(function () { mostrar(recusa); });
    }

    function mostrarDownsell(imediato) {
        if (downMostrado) return;
        downMostrado = true;
        recusa.hidden = true;
        if (!audio.paused) audio.pause();
        mostrar($('resposta'));
        var passo = function (ms, fn) { return function () { return imediato ? fn() : espera(ms).then(fn); }; };
        Promise.resolve()
            .then(passo(500, function () { return imediato ? null : digitar(1600); }))
            .then(function () { mostrar($('down-texto')); })
            .then(passo(900, function () { return imediato ? null : digitar(1100); }))
            .then(function () { mostrar($('down-oferta')); })
            .then(passo(700, function () { mostrar($('recusa-final')); }));
    }

    $('nao').addEventListener('click', function () { mostrarDownsell(false); });

    /* ---------- audio ---------- */

    var tocouAlgumaVez = false;

    var GESTOS = ['pointerup', 'touchend', 'click'];
    function esperarToque() {
        toque.hidden = false;
        var vai = function (e) {
            if (tocouAlgumaVez) { solta(); return; }
            if (e.target && e.target.closest && e.target.closest('#play, #toque, a, button, input')) return;
            if (audio.paused) {
                var p = audio.play();
                if (p && p.then) p.then(solta, function () {}); else solta();
            }
        };
        var solta = function () { GESTOS.forEach(function (g) { document.removeEventListener(g, vai, true); }); };
        GESTOS.forEach(function (g) { document.addEventListener(g, vai, true); });
    }

    function tocar() {
        var p = audio.play();
        if (p && p.catch) p.catch(esperarToque);
    }

    function tocarOuPausar() {
        if (audioComErro) return;
        if (audio.paused) tocar(); else audio.pause();
    }

    play.addEventListener('click', tocarOuPausar);
    toque.addEventListener('click', tocarOuPausar);

    audio.addEventListener('loadedmetadata', function () {
        if (!audio.currentTime) tempo.textContent = mmss(audio.duration);
    });

    audio.addEventListener('play', function () {
        tocouAlgumaVez = true;
        bolhaAudio.classList.add('tocando', 'ouvido');
        toque.hidden = true;
    });

    audio.addEventListener('pause', function () { bolhaAudio.classList.remove('tocando'); });

    var ouvidoAte = 0;
    audio.addEventListener('seeking', function () {
        if (audio.currentTime > ouvidoAte + 0.3) audio.currentTime = ouvidoAte;
    });

    audio.addEventListener('timeupdate', function () {
        var d = audio.duration, t = audio.currentTime;
        if (!audio.seeking && t > ouvidoAte && t - ouvidoAte < 1.5) ouvidoAte = t;
        if (isFinite(d) && d > 0) {
            pintarOndas(t / d);
            barra.value = Math.round((t / d) * 1000);
        }
        if (!audio.paused || t > 0) tempo.textContent = mmss(t);
        if (ouvidoAte >= CTA_EM_SEGUNDOS) mostrarOferta(false);
    });

    audio.addEventListener('ended', function () {
        bolhaAudio.classList.remove('tocando');
        pintarOndas(1);
        tempo.textContent = mmss(audio.duration);
        mostrarOferta(false);
    });

    audio.addEventListener('error', function () {
        audioComErro = true;
        toque.hidden = true;
        if (!bolhaAudio.hidden) espera(2500).then(function () { mostrarOferta(false); });
    });

    barra.addEventListener('input', function () {
        var d = audio.duration;
        if (!isFinite(d) || d <= 0) return;
        var alvo = (barra.value / 1000) * d;
        if (alvo > ouvidoAte) {
            barra.value = Math.round((audio.currentTime / d) * 1000);
            return;
        }
        audio.currentTime = alvo;
    });

    /* ---------- abertura ---------- */

    function conversa() {
        var m1 = document.querySelector('.msg[data-passo="1"]');
        var m2 = document.querySelector('.msg[data-passo="2"]');
        return espera(400)
            .then(function () { return digitar(1100); })
            .then(function () { mostrar(m1); return espera(500); })
            .then(function () { return digitar(1500); })
            .then(function () { mostrar(m2); return espera(400); })
            .then(function () { return digitar(2000, 'gravando áudio…'); })
            .then(function () {
                mostrar(bolhaAudio);
                if (audioComErro) {
                    return espera(2500).then(function () { return mostrarOferta(false); });
                }
                tocar();
                espera(SEM_AUDIO_MS).then(function () { if (!tocouAlgumaVez) mostrarOferta(false); });
            });
    }

    var modo = q.get('cta');
    if (modo === '1' || modo === 'down') {
        ['1', '2'].forEach(function (n) { mostrar(document.querySelector('.msg[data-passo="' + n + '"]')); });
        mostrar(bolhaAudio);
        mostrarOferta(true).then(function () { if (modo === 'down') mostrarDownsell(true); });
        return;
    }

    conversa();
})();
