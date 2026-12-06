/* Pagina de obrigado + upsell (50 Dinamicas Natalinas em Video), estilo
   conversa de WhatsApp com audio.

   O QUE AJUSTAR AQUI
   - CTA_EM_SEGUNDOS: o segundo do audio em que ele chama para a acao. A
     oferta (com o botao) aparece nesse momento, e nao antes.
   - PRECO_UPSELL / PRECO_DOWNSELL: usados no Pixel (o texto da pagina fica
     no index.html).
   - Conferencia: ?cta=1 abre direto na oferta; ?cta=down abre no downsell.

   SEQUENCIA
   1. Notificacao "Pagamento aprovado". O toque nela libera o som: nenhum
      celular toca audio com som sem um toque do usuario.
   2. As mensagens chegam uma a uma, cada uma depois de "digitando…".
   3. "gravando áudio…", o audio aparece e comeca a tocar sozinho.
   4. No ponto CTA_EM_SEGUNDOS: "digitando…" e chega a oferta (R$ 17,99).
   5. "Não, obrigado" vira uma resposta do comprador e chega o downsell
      (R$ 12,99); dai sim, o link para o acesso.

   REGRAS
   - A oferta tambem aparece se o audio terminar ou nao carregar, para
     ninguem ficar sem botao. Depois de aparecer, nao some.
   - O comprador sempre chega ao checkout: se o Pixel falhar, o clique segue.
*/
(function () {
    'use strict';

    var CTA_EM_SEGUNDOS = 52.6;
    var PRECO_UPSELL = 17.99;
    var PRECO_DOWNSELL = 12.99;
    var MOEDA = 'BRL';
    var PRODUTO = {
        content_type: 'product',
        content_name: '50 Dinamicas Natalinas em Video',
        content_ids: ['50_dinamicas_natalinas_video']
    };
    var CHAVE = 'natal_track';
    var CAMPOS = ['xcod', 'sck', 'src', 'utm_source', 'utm_campaign', 'utm_medium', 'utm_content', 'utm_term', 'fbclid'];
    var FOLGA = 400;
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
    var notif = $('notif');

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
        void el.offsetWidth; // aplica o estado inicial antes da transicao
        el.classList.add('visivel');
        rolarAte(el);
    }

    function setStatus(txt) { status.textContent = txt; }

    // "digitando…" por um tempo, depois a mensagem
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

    /* ---------- rastreamento (mesmo padrao da pagina de vendas) ---------- */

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
            try { rastreia(); } catch (err) { sair(); return; }
            setTimeout(sair, FOLGA);
        });
    }

    ligarCheckout($('cta'), PRECO_UPSELL);
    ligarCheckout($('cta-down'), PRECO_DOWNSELL);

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

    function tocar() {
        var p = audio.play();
        if (p && p.catch) p.catch(function () { toque.hidden = false; });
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
        bolhaAudio.classList.add('tocando', 'ouvido');
        toque.hidden = true;
    });

    audio.addEventListener('pause', function () { bolhaAudio.classList.remove('tocando'); });

    audio.addEventListener('timeupdate', function () {
        var d = audio.duration, t = audio.currentTime;
        if (isFinite(d) && d > 0) {
            pintarOndas(t / d);
            barra.value = Math.round((t / d) * 1000);
        }
        if (!audio.paused || t > 0) tempo.textContent = mmss(t);
        if (t >= CTA_EM_SEGUNDOS) mostrarOferta(false);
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
        audio.currentTime = (barra.value / 1000) * d;
    });

    /* ---------- abertura ---------- */

    // Chamado DENTRO do toque: toca e pausa o audio mudo, o que deixa o
    // navegador tocar ele com som mais tarde, sem novo toque.
    function liberarSom() {
        try {
            audio.muted = true;
            var p = audio.play();
            var volta = function () { audio.pause(); audio.currentTime = 0; audio.muted = false; };
            if (p && p.then) p.then(volta, function () { audio.muted = false; }); else volta();
        } catch (e) { audio.muted = false; }
    }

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
                    // sem audio, ninguem fica sem o botao
                    return espera(2500).then(function () { return mostrarOferta(false); });
                }
                tocar();
            });
    }

    function abrir() {
        if (notif.classList.contains('saindo')) return;
        liberarSom();
        notif.classList.add('saindo');
        setTimeout(function () { notif.hidden = true; }, 300);
        conversa();
    }

    // Conferencia: pula a notificacao e mostra tudo de uma vez
    var modo = q.get('cta');
    if (modo === '1' || modo === 'down') {
        notif.hidden = true;
        ['1', '2'].forEach(function (n) { mostrar(document.querySelector('.msg[data-passo="' + n + '"]')); });
        mostrar(bolhaAudio);
        mostrarOferta(true).then(function () { if (modo === 'down') mostrarDownsell(true); });
        return;
    }

    notif.addEventListener('click', abrir);
})();
