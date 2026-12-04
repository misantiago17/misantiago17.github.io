// Site de Michelle Santiago — comportamento da página.
// Tudo que é visual fica em css/style.css; aqui só tem interação.

// Lista de playable ads exibidos no player. Para adicionar um novo,
// coloque o .html em playables/ e acrescente uma linha aqui.
const PLAYABLES = [
    { title: 'AFK Soccer · versão 1', url: 'playables/afksoccer_p_202305_01_auto_applovin-75cdaab8-62ea-4c0f-8f3b-ddb4cd844d10.html' },
    { title: 'AFK Soccer · versão 2', url: 'playables/afksoccer_p_202305_10_auto_applovin-0bcd3f67-0389-4e56-b5ec-3b98e3e7c4b1.html' },
    { title: 'Battle Tanks · versão 1', url: 'playables/battletanks_p_202112_03_auto_applovin-564d1749-6ece-4ff4-ad39-c390ba84f89e.html' },
    { title: 'Battle Tanks · versão 2', url: 'playables/battletanks_p_202206_04_auto_applovin-75a4ec4a-fd70-4e15-b870-eaf16e33b30f.html' },
    { title: 'Battle Tanks · versão 3', url: 'playables/battletanks_p_202206_09_auto_applovin-8cf38937-bd0e-4542-9907-7e68e13cdcdf.html' },
];

document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initScrollState();
    initPlayables();
    initVideoCovers();
    document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
});

function initMobileMenu() {
    const toggle = document.querySelector('.nav-toggle');
    const links = document.getElementById('nav-links');
    if (!toggle || !links) return;

    const setOpen = (open) => {
        links.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
        toggle.querySelector('i').className = open ? 'fas fa-times' : 'fas fa-bars';
    };

    toggle.addEventListener('click', () => setOpen(!links.classList.contains('open')));
    links.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
}

// Sombra no cabeçalho, botão de voltar ao topo e link ativo no menu.
function initScrollState() {
    const header = document.querySelector('.site-header');
    const backToTop = document.querySelector('.back-to-top');
    const onScroll = () => {
        const scrolled = window.scrollY > 40;
        header?.classList.toggle('scrolled', scrolled);
        backToTop?.classList.toggle('visible', window.scrollY > 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
    const sections = navLinks
        .map(a => document.querySelector(a.getAttribute('href')))
        .filter(s => s && !s.hidden);
    if (!('IntersectionObserver' in window) || !sections.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => observer.observe(s));
}

// Player de playable ads: carrega o jogo só quando a seção aparece na tela.
function initPlayables() {
    const player = document.querySelector('[data-playables]');
    if (!player || !PLAYABLES.length) return;

    const frame = player.querySelector('iframe');
    const title = player.querySelector('.player-title');
    const loading = player.querySelector('.player-loading');
    const dotsBox = player.querySelector('.player-dots');
    let current = -1;

    const dots = PLAYABLES.map((game, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'player-dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', game.title);
        dot.addEventListener('click', () => show(i));
        dotsBox.appendChild(dot);
        return dot;
    });

    function show(index) {
        const i = (index + PLAYABLES.length) % PLAYABLES.length;
        if (i === current) return;
        current = i;
        title.textContent = PLAYABLES[i].title;
        dots.forEach((d, j) => d.setAttribute('aria-selected', String(j === i)));
        loading.hidden = false;
        frame.src = PLAYABLES[i].url;
    }

    frame.addEventListener('load', () => {
        if (frame.src !== 'about:blank') loading.hidden = true;
    });
    player.querySelector('[data-prev]').addEventListener('click', () => show(current - 1));
    player.querySelector('[data-next]').addEventListener('click', () => show(current + 1));
    player.querySelector('[data-fullscreen]').addEventListener('click', () => {
        const screen = player.querySelector('.player-screen');
        if (document.fullscreenElement) document.exitFullscreen();
        else screen.requestFullscreen?.();
    });

    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            if (entries.some(e => e.isIntersecting)) { show(0); io.disconnect(); }
        }, { rootMargin: '200px' });
        io.observe(player);
    } else {
        show(0);
    }
}

// Capas em vídeo: um trecho de um vídeo do YouTube rodando sem som, em loop.
// Uso no HTML: <div class="project-cover project-cover-video" data-youtube="ID" data-start="s" data-end="s">
// com uma <img> dentro, que aparece até o vídeo começar (e fica, se o vídeo não carregar).
function initVideoCovers() {
    const covers = document.querySelectorAll('[data-youtube]');
    if (!covers.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const start = (cover) => {
        const { youtube: id, start: from = '0', end: to = '' } = cover.dataset;
        const params = new URLSearchParams({
            autoplay: '1', mute: '1', controls: '0', playsinline: '1', rel: '0',
            disablekb: '1', iv_load_policy: '3', enablejsapi: '1', start: from, end: to,
        });
        const frame = document.createElement('iframe');
        frame.src = `https://www.youtube-nocookie.com/embed/${id}?${params}`;
        frame.title = 'Trecho de gameplay';
        frame.allow = 'autoplay; encrypted-media';
        frame.tabIndex = -1;
        frame.setAttribute('aria-hidden', 'true');
        cover.appendChild(frame);

        // O player avisa o estado por postMessage. Quando o trecho acaba (estado 0),
        // volta para o início do trecho em vez de seguir o vídeo.
        const send = (func, args = []) => frame.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
        frame.addEventListener('load', () => frame.contentWindow?.postMessage(JSON.stringify({ event: 'listening' }), '*'));
        window.addEventListener('message', (e) => {
            if (e.source !== frame.contentWindow || typeof e.data !== 'string') return;
            let msg;
            try { msg = JSON.parse(e.data); } catch { return; }
            const state = msg.info?.playerState;
            if (state === 1) cover.classList.add('playing');
            if (state === 0) { send('seekTo', [Number(from), true]); send('playVideo'); }
        });
    };

    if (!('IntersectionObserver' in window)) { covers.forEach(start); return; }
    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            io.unobserve(entry.target);
            start(entry.target);
        });
    }, { rootMargin: '200px' });
    covers.forEach(c => io.observe(c));
}

// O site antigo registrava um service worker com cache. Ele foi removido;
// este trecho desinstala o antigo de quem já visitou o site, para ninguém
// ficar preso numa versão velha em cache.
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations()
        .then(regs => regs.forEach(r => r.unregister()))
        .catch(() => {});
}
