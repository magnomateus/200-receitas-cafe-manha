/* Upsell 2 das 150 Dinamicas Natalinas: app "Animador da Festa", estilo
   conversa de WhatsApp com VIDEO (o upsell 1, em ../obrigado/, usa audio).

   O QUE AJUSTAR AQUI
   - CTA_EM_SEGUNDOS: o segundo do video em que ele chama para o botao. A
     oferta aparece nesse momento, e nao antes.
   - PRECO_UPSELL / PRECO_DOWNSELL: usados no Pixel (o texto fica no HTML).
   - Conferencia: ?cta=1 abre direto na oferta; ?cta=down abre no downsell.

   SEQUENCIA
   1. Mensagens chegam uma a uma ("digitando…", depois "gravando vídeo…").
   2. O video entra tocando SEM som (o celular so permite assim), com o aviso
      "Toque para ouvir": o toque liga o som e volta para o comeco.
   3. Em CTA_EM_SEGUNDOS (ou no fim, ou 3 s depois de erro do video, ou se o
      video nao conseguir tocar em SEM_VIDEO_MS): chega a oferta (R$ 19,90).
   4. "Não, obrigado" vira resposta do comprador e chega o downsell
      (R$ 12,90); dai sim, o link para o acesso.
   - Nao da para pular o video para a frente.
   - O comprador sempre chega ao checkout: se o Pixel falhar, o clique segue.
*/
(function () {
    'use strict';

    var CTA_EM_SEGUNDOS = 32.0;
    var PRECO_UPSELL = 19.90;
    var PRECO_DOWNSELL = 12.90;
    var MOEDA = 'BRL';
    var PRODUTO = {
        content_type: 'product',
        content_name: 'Animador da Festa - app das 150 Dinamicas',
        content_ids: ['animador_da_festa']
    };
    var CHAVE = 'natal_track';
    var CAMPOS = ['xcod', 'sck', 'src', 'utm_source', 'utm_campaign', 'utm_medium', 'utm_content', 'utm_term', 'fbclid'];
    var FOLGA = 400;
    var SEM_VIDEO_MS = 15000;

    var q = new URLSearchParams(window.location.search);
    var $ = function (id) { return document.getElementById(id); };
    var video = $('video'), bolha = $('bolha-video'), som = $('som'), pausa = $('pausa');
    var digitando = $('digitando'), status = $('status'), recusa = $('recusa');
    var ofertaMostrada = false, downMostrado = false, ouvidoAte = 0, tocou = false;

    function espera(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function agora() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
    function mmss(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
    function rolar(el) { try { el.scrollIntoView({ behavior: 'smooth', block: 'end' }); } catch (e) { window.scrollTo(0, document.body.scrollHeight); } }
    function mostrar(el) {
        el.hidden = false;
        var h = el.querySelector('.hora'); if (h && !h.textContent) h.textContent = agora();
        void el.offsetWidth; el.classList.add('visivel'); rolar(el);
    }
    function digitar(ms, txt) {
        status.textContent = txt || 'digitando…'; digitando.hidden = false; rolar(digitando);
        return espera(ms).then(function () { digitando.hidden = true; status.textContent = 'online'; });
    }

    /* ---------- rastreamento (mesmo padrao do upsell 1) ---------- */
    function dados() {
        var p = {}, achou = false;
        for (var i = 0; i < CAMPOS.length; i++) {
            var v = q.get(CAMPOS[i]);
            if (v !== null && v !== '') { p[CAMPOS[i]] = v; achou = true; }
        }
        if (achou) { try { sessionStorage.setItem(CHAVE, JSON.stringify(p)); } catch (e) {} return p; }
        try { return JSON.parse(sessionStorage.getItem(CHAVE) || '{}'); } catch (e) { return {}; }
    }
    function decora(a) {
        try {
            var u = new URL(a.href, window.location.href);
            var p = dados();
            for (var k in p) if (!u.searchParams.has(k)) u.searchParams.set(k, p[k]);
            var sck = p.xcod || p.sck;
            if (sck && !u.searchParams.has('sck')) u.searchParams.set('sck', sck);
            if (p.utm_source && !u.searchParams.has('src')) u.searchParams.set('src', p.utm_source);
            a.href = u.toString();
        } catch (e) {}
    }
    function evento(nome, valor) {
        if (typeof fbq !== 'function') return;
        var d = { value: valor, currency: MOEDA };
        for (var k in PRODUTO) d[k] = PRODUTO[k];
        fbq('track', nome, d);
    }
    function ligarCheckout(link, valor) {
        decora(link);
        link.addEventListener('click', function (e) {
            decora(link);
            var rastreia = function () { evento('InitiateCheckout', valor); };
            if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) { try { rastreia(); } catch (err) {} return; }
            var saiu = false;
            var sair = function () { if (saiu) return; saiu = true; window.location.href = link.href; };
            e.preventDefault();
            if (!video.paused) video.pause();
            try { rastreia(); } catch (err) { sair(); return; }
            setTimeout(sair, FOLGA);
        });
    }
    ligarCheckout($('cta'), PRECO_UPSELL);
    ligarCheckout($('cta-down'), PRECO_DOWNSELL);
    decora($('ir-acesso'));

    /* ---------- oferta e downsell ---------- */
    function mostrarOferta(imediato) {
        if (ofertaMostrada) return Promise.resolve();
        ofertaMostrada = true;
        return (imediato ? Promise.resolve() : digitar(1200)).then(function () {
            mostrar($('oferta'));
            try { evento('ViewContent', PRECO_UPSELL); } catch (e) {}
            return espera(imediato ? 0 : 800);
        }).then(function () { mostrar(recusa); });
    }
    function mostrarDownsell(imediato) {
        if (downMostrado) return;
        downMostrado = true;
        recusa.hidden = true;
        if (!video.paused) video.pause();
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

    /* ---------- video ---------- */
    function ligarSom() {
        video.muted = false; video.currentTime = 0; ouvidoAte = 0;
        som.hidden = true; pausa.hidden = true;
        var p = video.play(); if (p && p.catch) p.catch(function () { pausa.hidden = false; });
    }
    som.addEventListener('click', ligarSom);
    pausa.addEventListener('click', function () {
        if (video.muted) ligarSom();
        else { pausa.hidden = true; video.play(); }
    });
    video.addEventListener('click', function () { if (!video.muted && !video.paused) { video.pause(); pausa.hidden = false; } });
    video.addEventListener('playing', function () { tocou = true; });
    video.addEventListener('seeking', function () { if (video.currentTime > ouvidoAte + 0.3) video.currentTime = ouvidoAte; });
    video.addEventListener('timeupdate', function () {
        var t = video.currentTime, d = video.duration;
        if (!video.seeking && t > ouvidoAte && t - ouvidoAte < 1.5) ouvidoAte = t;
        if (isFinite(d) && d > 0) { $('prog').style.width = (t / d * 100) + '%'; $('tempo').textContent = mmss(d - t); }
        if (ouvidoAte >= CTA_EM_SEGUNDOS) mostrarOferta(false);
    });
    video.addEventListener('ended', function () { pausa.hidden = false; mostrarOferta(false); });
    video.addEventListener('error', function () { espera(3000).then(function () { mostrarOferta(false); }); });

    /* ---------- abertura ---------- */
    function conversa() {
        return espera(400)
            .then(function () { return digitar(1100); })
            .then(function () { mostrar(document.querySelector('[data-passo="1"]')); return espera(500); })
            .then(function () { return digitar(1500); })
            .then(function () { mostrar(document.querySelector('[data-passo="2"]')); return espera(400); })
            .then(function () { return digitar(1800, 'gravando vídeo…'); })
            .then(function () {
                mostrar(bolha);
                var p = video.play();
                if (p && p.catch) p.catch(function () { som.hidden = true; pausa.hidden = false; });
                // video nao conseguiu tocar e ninguem tocou: a oferta aparece mesmo assim
                espera(SEM_VIDEO_MS).then(function () { if (!tocou) mostrarOferta(false); });
            });
    }

    var modo = q.get('cta');
    if (modo === '1' || modo === 'down') {
        mostrar(document.querySelector('[data-passo="1"]')); mostrar(document.querySelector('[data-passo="2"]'));
        mostrar(bolha);
        mostrarOferta(true).then(function () { if (modo === 'down') mostrarDownsell(true); });
        return;
    }
    conversa();
})();
