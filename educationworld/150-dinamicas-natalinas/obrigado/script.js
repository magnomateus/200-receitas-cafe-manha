/* Pagina de obrigado + upsell (50 Dinamicas Natalinas em Video), estilo
   conversa de WhatsApp com audio.

   O QUE AJUSTAR AQUI
   - CTA_EM_SEGUNDOS: o segundo do audio em que ele chama para a acao. A
     oferta (com o botao) aparece nesse momento, e nao antes.
   - PRECO: o valor do upsell, usado no Pixel.
   - Para ver a oferta sem ouvir o audio (conferencia): ?cta=1 na URL.

   REGRAS
   - A oferta so aparece quando o audio chega em CTA_EM_SEGUNDOS, quando ele
     termina, ou se o audio nao carregar (para ninguem ficar preso sem botao).
   - Depois de aparecer, a oferta nao some mais: voltar o audio nao esconde.
   - O comprador sempre chega ao checkout: se o Pixel falhar, o clique segue.
*/
(function () {
    'use strict';

    var CTA_EM_SEGUNDOS = 52;
    var PRECO = 19.90;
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
    var cta = $('cta');

    var ofertaMostrada = false;
    var audioComErro = false;
    var barrasEl = [];

    /* ---------- utilidades ---------- */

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
        // forca o navegador a aplicar o estado inicial antes da transicao
        void el.offsetWidth;
        el.classList.add('visivel');
    }

    function setStatus(txt) { status.textContent = txt; }

    /* ---------- ondas do audio (desenho fixo, parecido com o do WhatsApp) ---------- */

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

    function evento(nome) {
        if (typeof fbq !== 'function') return;
        var d = { value: PRECO, currency: MOEDA };
        for (var k in PRODUTO) d[k] = PRODUTO[k];
        fbq('track', nome, d);
    }

    cta.addEventListener('click', function (e) {
        decora(cta);
        var rastreia = function () { evento('InitiateCheckout'); };
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) { try { rastreia(); } catch (err) {} return; }
        var saiu = false;
        var sair = function () { if (saiu) return; saiu = true; window.location.href = cta.href; };
        e.preventDefault();
        try { rastreia(); } catch (err) { sair(); return; }
        setTimeout(sair, FOLGA);
    });

    /* ---------- oferta ---------- */

    function mostrarOferta(imediato) {
        if (ofertaMostrada) return;
        ofertaMostrada = true;
        decora(cta);

        var revelar = function () {
            digitando.hidden = true;
            setStatus('online');
            mostrar(oferta);
            setTimeout(function () { mostrar(recusa); rolarAte(recusa); }, 600);
            rolarAte(oferta);
            try { evento('ViewContent'); } catch (e) {}
        };

        if (imediato) { revelar(); return; }
        setStatus('digitando…');
        digitando.hidden = false;
        rolarAte(digitando);
        setTimeout(revelar, 1300);
    }

    /* ---------- audio ---------- */

    function tocarOuPausar() {
        if (audioComErro) return;
        if (audio.paused) {
            var p = audio.play();
            if (p && p.catch) p.catch(function () {});
        } else {
            audio.pause();
        }
    }

    play.addEventListener('click', tocarOuPausar);
    toque.addEventListener('click', tocarOuPausar);

    audio.addEventListener('loadedmetadata', function () {
        if (!audio.currentTime) tempo.textContent = mmss(audio.duration);
    });

    audio.addEventListener('play', function () {
        bolhaAudio.classList.add('tocando', 'ouvido');
        toque.hidden = true;
        setStatus('online');
    });

    audio.addEventListener('pause', function () {
        bolhaAudio.classList.remove('tocando');
    });

    audio.addEventListener('timeupdate', function () {
        var d = audio.duration;
        var t = audio.currentTime;
        if (isFinite(d) && d > 0) {
            pintarOndas(t / d);
            barra.value = Math.round((t / d) * 1000);
        }
        tempo.textContent = mmss(t);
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
        tempo.textContent = '0:00';
        // Sem audio, ninguem pode ficar sem o botao.
        setTimeout(function () { mostrarOferta(false); }, 3000);
    });

    barra.addEventListener('input', function () {
        var d = audio.duration;
        if (!isFinite(d) || d <= 0) return;
        audio.currentTime = (barra.value / 1000) * d;
    });

    /* ---------- abertura da conversa ---------- */

    var passos = document.querySelectorAll('.msg[data-passo="1"], .msg[data-passo="2"]');

    setTimeout(function () { mostrar(passos[0]); }, 300);
    setTimeout(function () { mostrar(passos[1]); setStatus('gravando áudio…'); }, 1200);
    setTimeout(function () {
        setStatus('online');
        mostrar(bolhaAudio);
        rolarAte(bolhaAudio);

        if (q.get('cta') === '1') { mostrarOferta(true); return; }
        if (audioComErro) return;

        // Tenta tocar sozinho. A maioria dos celulares bloqueia audio com som
        // sem um toque, entao o aviso "toque no play" fica a mostra.
        var p = audio.play();
        if (p && p.catch) p.catch(function () { toque.hidden = false; });
    }, 2600);
})();
