/* VSL - player proprio por cima do Vimeo (10/12/2026)
 *
 * Estados:
 *   mudo     -> toca sozinho, sem som, em loop; botao de som no meio.
 *   com som  -> o clique no botao (ou em qualquer ponto do video) volta ao
 *               inicio, liga o som e toca.
 *   pausado  -> com som, um toque no video pausa; outro toque continua.
 *   fim      -> com som, ao terminar mostra "Assistir de novo"; o toque
 *               recomeca do inicio.
 * A barra embaixo mostra o que ja passou (preenchido) e o que falta.
 * Sem a API do Vimeo (bloqueada ou fora do ar), tudo isso some e fica o
 * player normal do Vimeo, para o video nunca ficar travado atras da capa.
 */
(function () {
    var box = document.getElementById('vsl-player');
    if (!box) return;

    var iframe = document.getElementById('vsl-iframe');
    var capa = document.getElementById('vsl-capa');
    var som = document.getElementById('vsl-som');
    var estado = document.getElementById('vsl-estado');
    var estadoTexto = document.getElementById('vsl-estado-texto');
    var iconePlay = document.getElementById('vsl-icone-play');
    var iconeDeNovo = document.getElementById('vsl-icone-de-novo');
    var barra = document.getElementById('vsl-barra-cheia');

    function semApi() {
        box.classList.add('vsl-sem-api');
        // devolve os controles do Vimeo, ja que a capa sumiu
        try {
            iframe.src = iframe.src.replace('controls=0', 'controls=1');
        } catch (e) {}
    }

    if (!window.Vimeo || !window.Vimeo.Player) {
        semApi();
        return;
    }

    var p;
    try {
        p = new window.Vimeo.Player(iframe);
    } catch (e) {
        semApi();
        return;
    }

    var comSom = false;
    var acabou = false;

    function mostraEstado(tipo) {
        if (!tipo) {
            estado.hidden = true;
            return;
        }
        var deNovo = tipo === 'fim';
        iconePlay.style.display = deNovo ? 'none' : '';
        iconeDeNovo.style.display = deNovo ? '' : 'none';
        estadoTexto.textContent = deNovo ? 'Assistir de novo' : 'Toque para continuar';
        estado.hidden = false;
    }

    function doInicioComSom() {
        acabou = false;
        box.classList.remove('vsl-fim');
        mostraEstado(null);
        barra.style.width = '0%';
        // tudo dentro do mesmo clique, para o navegador aceitar o audio
        p.setMuted(false);
        p.setVolume(1);
        p.setCurrentTime(0);
        p.play().catch(function () {
            // o navegador recusou tocar com som: volta ao estado mudo
            comSom = false;
            som.hidden = false;
            p.setMuted(true);
            p.play().catch(function () {});
        });
    }

    // O Vimeo mostra a tela final dele ("Mais de ...", outros videos) quando o
    // video termina. Para ela nunca aparecer, o player para um instante antes:
    // mudo, volta ao inicio (loop); com som, para no ultimo quadro.
    var MARGEM_FIM = 0.4;

    function chegouAoFim() {
        if (!comSom) {
            p.setCurrentTime(0).then(function () { return p.play(); }).catch(function () {});
            return;
        }
        if (acabou) return;
        acabou = true;
        p.pause().catch(function () {});
        barra.style.width = '100%';
        box.classList.add('vsl-fim');
        mostraEstado('fim');
    }

    p.on('timeupdate', function (e) {
        var pct = e && e.percent ? e.percent * 100 : 0;
        barra.style.width = Math.min(100, Math.max(0, pct)) + '%';
        if (e && e.duration && e.seconds >= e.duration - MARGEM_FIM) chegouAoFim();
    });

    p.on('play', function () {
        if (!acabou) mostraEstado(null);
    });

    p.on('pause', function () {
        if (comSom && !acabou) mostraEstado('pausado');
    });

    // reserva, se o timeupdate perder o ultimo instante
    p.on('ended', chegouAoFim);

    som.addEventListener('click', function (ev) {
        ev.stopPropagation();
        comSom = true;
        som.hidden = true;
        doInicioComSom();
    });

    capa.addEventListener('click', function () {
        if (!comSom) {
            // qualquer toque antes de ligar o som faz o mesmo que o botao
            som.click();
            return;
        }
        if (acabou) {
            doInicioComSom();
            return;
        }
        p.getPaused().then(function (pausado) {
            if (pausado) {
                p.play();
            } else {
                p.pause();
            }
        }).catch(function () {});
    });

    // garante o inicio mudo mesmo se o parametro da URL for ignorado
    p.setMuted(true).catch(function () {});
    p.play().catch(function () {});
})();
