// Site de Michelle Santiago — comportamento da página.
// Tudo que é visual fica em css/style.css; aqui só tem interação.

// Textos curtos nos dois idiomas (i18n.js); sem ele, fica em português.
const L = window.L || ((pt) => pt);

// Lista de playable ads exibidos no player. Para adicionar um novo,
// coloque o .html em playables/ e acrescente uma linha aqui.
const PLAYABLES = [
    { title: 'Zooba', url: 'playables/zoba_p_202202_03_auto_applovin-7b297096-0bd4-4b6d-9cec-09d5b01d69ce.html' },
    { title: 'Sniper 3D', url: 'playables/sniper3d_p_202207_17_auto_applovin-a4a08b7c-4bba-4d53-bd21-ce2e1891e246.html' },
    { title: 'Tennis Clash', url: 'playables/tennisclash_p_202210_10_auto_applovin-70d9e62a-e75e-485e-bd37-3ad513f92c77.html' },
    { title: 'Zooba Kart', url: 'playables/zoba_p_202307_03_auto_applovin-ba634f6e-dc37-4347-83cd-78c5fdb1d149.html' },
    { title: 'Sky Warriors', url: 'playables/skywarriors_p_202202_03_auto_applovin-f529df1b-55ff-4500-8ee6-226a0bcd506c.html' },
    { title: 'AFK Soccer', url: 'playables/afksoccer_p_202305_01_auto_applovin-75cdaab8-62ea-4c0f-8f3b-ddb4cd844d10.html' },
    { title: 'Color by Number', url: 'playables/colorbynumber_p_202305_08_auto_applovin-1601c6e7-186c-4686-8e40-9431878df279.html' },
    { title: 'Gilded Gardens', url: 'playables/gildedgardens_p_202301_06_auto_applovin-72c43c65-f2f1-48ef-bba0-6d0550fe0132.html' },
    { title: 'Battle Tanks', url: 'playables/battletanks_p_202206_04_auto_applovin-75a4ec4a-fd70-4e15-b870-eaf16e33b30f.html' },
];

document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initHeroSnakes();
    initDarkSnakes();
    initSeamSnakes();
    initReveal();
    initJourney();
    initScrollState();
    initPlayables();
    initVideoCovers();
    initLightbox();
    initShotCarousels();
    initContactForm();
    document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
});

function initMobileMenu() {
    const toggle = document.querySelector('.nav-toggle');
    const links = document.getElementById('nav-links');
    if (!toggle || !links) return;

    const setOpen = (open) => {
        links.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? L('Fechar menu', 'Close menu') : L('Abrir menu', 'Open menu'));
        toggle.querySelector('i').className = open ? 'fas fa-times' : 'fas fa-bars';
    };

    toggle.addEventListener('click', () => setOpen(!links.classList.contains('open')));
    links.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
}

// Chama onEnter quando o elemento chega perto da tela e onLeave quando sai.
// Sem suporte a IntersectionObserver, chama onEnter direto.
function whenVisible(el, onEnter, onLeave = () => {}) {
    if (!('IntersectionObserver' in window)) { onEnter(); return; }
    new IntersectionObserver((entries) => {
        entries.forEach(e => (e.isIntersecting ? onEnter() : onLeave()));
    }, { rootMargin: '200px' }).observe(el);
}

// Sombra no cabeçalho, botão de voltar ao topo e link ativo no menu.
function initScrollState() {
    const header = document.querySelector('.site-header');
    const backToTop = document.querySelector('.back-to-top');
    const onScroll = () => {
        header?.classList.toggle('scrolled', window.scrollY > 40);
        backToTop?.classList.toggle('visible', window.scrollY > 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
    // O #inicio entra na lista para apagar o destaque quando a pessoa volta ao topo.
    const sections = ['#inicio', ...navLinks.map(a => a.getAttribute('href'))]
        .map(id => document.querySelector(id)).filter(Boolean);
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => observer.observe(s));
}

// Player de playable ads. O jogo só carrega quando o player chega perto da tela
// e é descarregado quando sai, para não ficar rodando em segundo plano.
function initPlayables() {
    const player = document.querySelector('[data-playables]');
    if (!player) return;

    const frame = player.querySelector('iframe');
    const title = player.querySelector('.player-title');
    const loading = player.querySelector('.player-loading');
    const dotsBox = player.querySelector('.player-dots');
    const counter = player.querySelector('[data-count]');
    let current = 0;

    const dots = !dotsBox ? [] : PLAYABLES.map((game, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'player-dot';
        dot.setAttribute('aria-label', game.title);
        dot.addEventListener('click', () => show(i));
        dotsBox.appendChild(dot);
        return dot;
    });

    function load() {
        const game = PLAYABLES[current];
        title.textContent = game.title;
        if (counter) counter.textContent = `${current + 1} / ${PLAYABLES.length}`;
        dots.forEach((d, j) => d.setAttribute('aria-pressed', String(j === current)));
        document.querySelectorAll('[data-play]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.play) === current)));
        loading.hidden = false;
        frame.src = game.url;
    }

    function show(index) {
        const i = (index + PLAYABLES.length) % PLAYABLES.length;
        if (i === current && frame.getAttribute('src') !== 'about:blank') return;
        current = i;
        load();
    }

    frame.addEventListener('load', () => {
        if (frame.getAttribute('src') !== 'about:blank') loading.hidden = true;
    });
    player.querySelector('[data-prev]').addEventListener('click', () => show(current - 1));
    player.querySelector('[data-next]').addEventListener('click', () => show(current + 1));
    const fullscreenBtn = player.querySelector('[data-fullscreen]');
    // iPhone não tem tela cheia para elementos: o botão some em vez de não fazer nada.
    fullscreenBtn.hidden = !document.fullscreenEnabled;
    fullscreenBtn.addEventListener('click', () => {
        const screen = player.querySelector('.player-screen');
        if (document.fullscreenElement) document.exitFullscreen();
        else screen.requestFullscreen();
    });

    // Setas do teclado trocam de jogo enquanto o player está na tela.
    let inView = false;
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: .5 }).observe(player);
    document.addEventListener('keydown', e => {
        if (!inView || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
    });

    // Os cartões em volta do celular também trocam o jogo.
    document.querySelectorAll('[data-play]').forEach(btn => {
        btn.addEventListener('click', () => show(Number(btn.dataset.play)));
    });

    whenVisible(player, load, () => {
        if (!document.fullscreenElement) frame.src = 'about:blank';
    });
}

// Formulário de contato. O site não tem servidor, então ao enviar ele abre
// o programa de e-mail da pessoa com a mensagem já preenchida.
function initContactForm() {
    const form = document.querySelector('[data-contact-form]');
    if (!form) return;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const { name, email, message } = Object.fromEntries(new FormData(form));
        const subject = `${L('Contato pelo site', 'Contact from website')}: ${name}`;
        const body = `${message}\n\n${name} (${email})`;
        window.location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
}

// Capas em vídeo: um trecho de um vídeo do YouTube rodando sem som, em loop.
// Uso no HTML: <div class="project-cover project-cover-video" data-youtube="ID" data-start="s" data-end="s">
// com uma <img> dentro, que aparece até o vídeo começar (e fica, se o vídeo não carregar).
// O vídeo pausa quando a capa sai da tela.
function initVideoCovers() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Trechos curtos em loop (ex.: trailer da loja): tocam só quando estão na tela.
    document.querySelectorAll('video[data-loop]').forEach(video => {
        whenVisible(video, () => { video.play().catch(() => {}); }, () => video.pause());
    });
    document.querySelectorAll('[data-youtube]').forEach(cover => {
        let send = null;
        whenVisible(cover, () => {
            if (send) send('playVideo');
            else send = startVideoCover(cover);
        }, () => send?.('pauseVideo'));
    });
}

// Cria o player e devolve uma função para mandar comandos a ele.
function startVideoCover(cover) {
    const { youtube: id, start: from = '0', end: to = '' } = cover.dataset;
    const params = new URLSearchParams({
        autoplay: '1', mute: '1', controls: '0', playsinline: '1', rel: '0',
        disablekb: '1', iv_load_policy: '3', enablejsapi: '1', start: from, end: to,
        cc_load_policy: '0', // não força legendas (a preferência da conta do YouTube ainda pode ligar)
    });
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?${params}`;
    frame.title = L('Trecho de gameplay', 'Gameplay clip');
    frame.allow = 'autoplay; encrypted-media';
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    cover.appendChild(frame);
    cover.classList.add('loading');

    // O player avisa estado e tempo por postMessage. Quando o trecho acaba (estado 0)
    // ou o tempo passa do fim (o YouTube só respeita o "end" na primeira vez),
    // volta para o início do trecho.
    const post = (msg) => frame.contentWindow?.postMessage(JSON.stringify(msg), '*');
    const send = (func, args = []) => post({ event: 'command', func, args });
    let hideTimer;
    frame.addEventListener('load', () => post({ event: 'listening' }));
    window.addEventListener('message', (e) => {
        if (e.source !== frame.contentWindow || typeof e.data !== 'string') return;
        let msg;
        try { msg = JSON.parse(e.data); } catch { return; }
        const state = msg.info?.playerState;
        if (state === 1) {
            clearTimeout(hideTimer);
            cover.classList.remove('loading');
            if (!cover.classList.contains('playing')) {
                cover.classList.add('playing');
                // Legendas ficam por cima do jogo; desliga as do player (as do próprio vídeo não dá).
                // Repete por alguns segundos: com conta do YouTube logada o módulo pode carregar depois.
                const noCaptions = () => {
                    send('unloadModule', ['captions']);
                    send('unloadModule', ['cc']);
                    send('setOption', ['captions', 'track', {}]);
                };
                [0, 1000, 3000, 6000].forEach(ms => setTimeout(noCaptions, ms));
            }
        } else if (state !== undefined && state !== 0) {
            // Anúncio ou carregamento longo: a capa volta a cobrir o player até o trecho tocar de novo.
            clearTimeout(hideTimer);
            hideTimer = setTimeout(() => {
                cover.classList.remove('playing');
                cover.classList.add('loading');
            }, 800);
        }
        const passedEnd = to && msg.info?.currentTime > Number(to);
        if (state === 0 || passedEnd) { send('seekTo', [Number(from), true]); send('playVideo'); }
    });
    return send;
}

// Versões antigas do site registravam um service worker com cache.
// O sw.js atual se desinstala sozinho; ver README para quando apagar.

// Fundo do topo: uma grade de ladrilhos bem clarinhos. "Cobrinhas" andam de
// ladrilho em ladrilho e o mouse deixa um rastro; cada ladrilho aceso apaga devagar.
// Só anima enquanto o topo está na tela. Com "reduzir movimento", fica só a grade parada.
function initHeroSnakes() {
    const canvas = document.querySelector('.hero-snakes');
    const hero = canvas?.closest('.hero');
    if (!canvas || !hero) return;

    const ctx = canvas.getContext('2d');
    const TILE = 22;
    const SNAKES = 9;
    const STEP = 0.16;        // segundos por passo da cobrinha
    const FADE = 0.55;        // quanto o ladrilho apaga por segundo (igual à prévia aprovada)
    const LARANJA = '240,89,19', AMARELO = '245,203,64';
    const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0, h = 0, cols = 0, rows = 0, energy = new Float32Array(0), snakes = [];
    let mouseX = -999, mouseY = -999, last = 0, running = false;

    const randInt = (n) => Math.floor(Math.random() * n);
    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = hero.clientWidth; h = hero.clientHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cols = Math.ceil(w / TILE) + 1; rows = Math.ceil(h / TILE) + 1;
        energy = new Float32Array(cols * rows);
        snakes = Array.from({ length: SNAKES }, () => ({ i: randInt(cols), j: randInt(rows), d: randInt(4), t: 0 }));
        if (still) draw();
    }

    function lightAround(x, y, radius) {
        const ci = Math.floor(x / TILE), cj = Math.floor(y / TILE), n = Math.ceil(radius / TILE) + 1;
        for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) {
            if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
            const e = Math.max(0, 1 - Math.hypot(i * TILE + TILE / 2 - x, j * TILE + TILE / 2 - y) / radius);
            const k = j * cols + i;
            if (e > energy[k]) energy[k] = e;
        }
    }

    function draw(dt = 0) {
        ctx.clearRect(0, 0, w, h);
        const base = TILE - 8;
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
            const k = j * cols + i, e = energy[k], x = i * TILE, y = j * TILE;
            energy[k] = Math.max(0, e - dt * FADE);
            ctx.fillStyle = `rgba(${LARANJA},.0315)`;
            ctx.beginPath(); ctx.roundRect(x + 4, y + 4, base, base, 3); ctx.fill();
            if (e > 0.01) {
                const size = (TILE - 6) * (0.6 + 0.4 * e);
                ctx.fillStyle = `rgba(${e > 0.7 ? AMARELO : LARANJA},${Math.min(0.6, e * 0.31)})`;
                ctx.beginPath(); ctx.roundRect(x + (TILE - size) / 2, y + (TILE - size) / 2, size, size, 3); ctx.fill();
            }
        }
    }

    function frame(t) {
        if (!running) return;
        const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
        if (mouseX > -900) lightAround(mouseX, mouseY, TILE * 2.2);
        for (const s of snakes) {
            s.t += dt;
            if (s.t < STEP) continue;
            s.t = 0;
            if (Math.random() < 0.18) s.d = (s.d + (Math.random() < 0.5 ? 1 : 3)) % 4;
            s.i = (s.i + DIRS[s.d][0] + cols) % cols;
            s.j = (s.j + DIRS[s.d][1] + rows) % rows;
            const k = s.j * cols + s.i;
            energy[k] = Math.max(energy[k], 0.75);
        }
        draw(dt);
        requestAnimationFrame(frame);
    }

    new ResizeObserver(resize).observe(hero);
    resize();
    if (still) return;

    hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        mouseX = e.clientX - r.left; mouseY = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', () => { mouseX = mouseY = -999; });
    whenVisible(hero,
        () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } },
        () => { running = false; });
}

// Seções escuras: as mesmas cobrinhas do topo, bem mais discretas para não tirar
// a atenção dos trabalhos. As cobrinhas andam pela seção inteira e rolam junto
// com ela; o canvas fica preso na tela e desenha só o pedaço visível.
function initDarkSnakes() {
    document.querySelectorAll('.dark-snakes').forEach((canvas) => {
        const area = canvas.parentElement;
        const ctx = canvas.getContext('2d');
        const TILE = 22, STEP = 0.16, FADE = 0.55;
        const LARANJA = '240,89,19', AMARELO = '245,203,64';
        const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let w = 0, vh = 0, cols = 0, rows = 0, energy = new Float32Array(0), snakes = [];
        let mouseX = -999, mouseY = -999, last = 0, running = false;
        const randInt = (n) => Math.floor(Math.random() * n);

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = area.clientWidth; vh = window.innerHeight;
            canvas.width = w * dpr; canvas.height = vh * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            cols = Math.ceil(w / TILE) + 1; rows = Math.ceil(area.scrollHeight / TILE) + 1;
            energy = new Float32Array(cols * rows);
            // Mesma densidade do topo: 9 cobrinhas por tela de altura.
            const count = Math.max(9, Math.round(9 * area.scrollHeight / Math.max(vh, 600)));
            snakes = Array.from({ length: count }, () => ({ i: randInt(cols), j: randInt(rows), d: randInt(4), t: 0 }));
            if (still) draw(0);
        }
        const offsetY = () => canvas.getBoundingClientRect().top - area.getBoundingClientRect().top;

        function lightAround(x, y, radius) {
            const ci = Math.floor(x / TILE), cj = Math.floor(y / TILE), n = Math.ceil(radius / TILE) + 1;
            for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) {
                if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
                const e = Math.max(0, 1 - Math.hypot(i * TILE + TILE / 2 - x, j * TILE + TILE / 2 - y) / radius);
                const k = j * cols + i;
                if (e > energy[k]) energy[k] = e;
            }
        }

        function draw(dt) {
            for (let k = 0; k < energy.length; k++) if (energy[k] > 0) energy[k] = Math.max(0, energy[k] - dt * FADE);
            ctx.clearRect(0, 0, w, vh);
            const oy = offsetY(), j0 = Math.max(0, Math.floor(oy / TILE)), j1 = Math.min(rows - 1, Math.ceil((oy + vh) / TILE));
            const base = TILE - 8;
            for (let j = j0; j <= j1; j++) for (let i = 0; i < cols; i++) {
                const e = energy[j * cols + i], x = i * TILE, y = j * TILE - oy;
                ctx.fillStyle = 'rgba(255,255,255,.01)';
                ctx.beginPath(); ctx.roundRect(x + 4, y + 4, base, base, 3); ctx.fill();
                if (e > 0.01) {
                    const size = (TILE - 6) * (0.6 + 0.4 * e);
                    ctx.fillStyle = `rgba(${e > 0.7 ? AMARELO : LARANJA},${Math.min(0.15, e * 0.08)})`;
                    ctx.beginPath(); ctx.roundRect(x + (TILE - size) / 2, y + (TILE - size) / 2, size, size, 3); ctx.fill();
                }
            }
        }

        function frame(t) {
            if (!running) return;
            const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
            if (mouseX > -900) lightAround(mouseX, mouseY, TILE * 2.2);
            for (const s of snakes) {
                s.t += dt;
                if (s.t < STEP) continue;
                s.t = 0;
                if (Math.random() < 0.18) s.d = (s.d + (Math.random() < 0.5 ? 1 : 3)) % 4;
                s.i = (s.i + DIRS[s.d][0] + cols) % cols;
                s.j = (s.j + DIRS[s.d][1] + rows) % rows;
                const k = s.j * cols + s.i;
                energy[k] = Math.max(energy[k], 0.75);
            }
            draw(dt);
            requestAnimationFrame(frame);
        }

        new ResizeObserver(resize).observe(area);
        resize();
        if (still) return;
        area.addEventListener('pointermove', (e) => {
            const r = area.getBoundingClientRect();
            mouseX = e.clientX - r.left; mouseY = e.clientY - r.top;
        });
        area.addEventListener('pointerleave', () => { mouseX = mouseY = -999; });
        whenVisible(area,
            () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } },
            () => { running = false; });
    });
}

// Sobre, Experiência e Habilidades: as cobrinhas do topo continuam só nas emendas,
// sumindo logo no começo do Sobre e voltando depois do último texto de Habilidades,
// a caminho do escuro dos Projetos. Cada faixa tem as suas cobrinhas, longe dos textos.
function initSeamSnakes() {
    const canvas = document.querySelector('.light-snakes');
    const area = canvas?.parentElement;
    if (!canvas || !area) return;
    const ctx = canvas.getContext('2d');
    const TILE = 22, STEP = 0.16, FADE = 0.55;
    const LARANJA = '240,89,19', AMARELO = '245,203,64';
    const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, vh = 0, H = 0, cols = 0, rows = 0, energy = new Float32Array(0), snakes = [], bands = [];
    let mouseX = -999, mouseY = -999, last = 0, running = false;
    const randInt = (n) => Math.floor(Math.random() * n);
    const topOf = (el) => el.getBoundingClientRect().top - area.getBoundingClientRect().top;

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = area.clientWidth; vh = window.innerHeight; H = area.scrollHeight;
        canvas.width = w * dpr; canvas.height = vh * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cols = Math.ceil(w / TILE) + 1; rows = Math.ceil(H / TILE) + 1;
        energy = new Float32Array(cols * rows);
        // Faixa de cima: até o primeiro texto do Sobre. Faixa de baixo: depois do último texto.
        const first = area.querySelector('.section > .container');
        const lastText = [...area.querySelectorAll('.section > .container')].pop();
        const topEnd = Math.max(TILE * 3, topOf(first) - TILE);
        const bottomStart = Math.min(H - TILE * 3, topOf(lastText) + lastText.offsetHeight + TILE);
        bands = [
            { j0: 0, j1: Math.floor(topEnd / TILE), fade: (y) => 1 - y / topEnd },
            { j0: Math.ceil(bottomStart / TILE), j1: rows - 1, fade: (y) => (y - bottomStart) / (H - bottomStart) }
        ];
        snakes = [];
        bands.forEach((b) => {
            const n = Math.max(3, Math.round(9 * (b.j1 - b.j0) * TILE / Math.max(vh, 600)));
            for (let s = 0; s < n; s++) snakes.push({ b, i: randInt(cols), j: b.j0 + randInt(b.j1 - b.j0 + 1), d: randInt(4), t: 0 });
        });
        if (still) draw(0);
    }

    function strength(j) {
        const y = j * TILE + TILE / 2;
        for (const b of bands) if (j >= b.j0 && j <= b.j1) return Math.max(0, Math.min(1, b.fade(y)));
        return 0;
    }

    function draw(dt) {
        for (let k = 0; k < energy.length; k++) if (energy[k] > 0) energy[k] = Math.max(0, energy[k] - dt * FADE);
        ctx.clearRect(0, 0, w, vh);
        const oy = canvas.getBoundingClientRect().top - area.getBoundingClientRect().top;
        const j0 = Math.max(0, Math.floor(oy / TILE)), j1 = Math.min(rows - 1, Math.ceil((oy + vh) / TILE));
        const base = TILE - 8;
        for (let j = j0; j <= j1; j++) {
            const f = strength(j);
            if (f <= 0) continue;
            for (let i = 0; i < cols; i++) {
                const e = energy[j * cols + i], x = i * TILE, y = j * TILE - oy;
                ctx.fillStyle = `rgba(${LARANJA},${0.0315 * f})`;
                ctx.beginPath(); ctx.roundRect(x + 4, y + 4, base, base, 3); ctx.fill();
                if (e > 0.01) {
                    const size = (TILE - 6) * (0.6 + 0.4 * e);
                    ctx.fillStyle = `rgba(${e > 0.7 ? AMARELO : LARANJA},${Math.min(0.6, e * 0.31) * f})`;
                    ctx.beginPath(); ctx.roundRect(x + (TILE - size) / 2, y + (TILE - size) / 2, size, size, 3); ctx.fill();
                }
            }
        }
    }

    function frame(t) {
        if (!running) return;
        const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
        if (mouseX > -900) {
            const ci = Math.floor(mouseX / TILE), cj = Math.floor(mouseY / TILE), radius = TILE * 2.2;
            for (let j = cj - 3; j <= cj + 3; j++) for (let i = ci - 3; i <= ci + 3; i++) {
                if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
                const e = Math.max(0, 1 - Math.hypot(i * TILE + TILE / 2 - mouseX, j * TILE + TILE / 2 - mouseY) / radius);
                const k = j * cols + i;
                if (e > energy[k]) energy[k] = e;
            }
        }
        for (const s of snakes) {
            s.t += dt;
            if (s.t < STEP) continue;
            s.t = 0;
            if (Math.random() < 0.18) s.d = (s.d + (Math.random() < 0.5 ? 1 : 3)) % 4;
            const span = s.b.j1 - s.b.j0 + 1;
            s.i = (s.i + DIRS[s.d][0] + cols) % cols;
            s.j = s.b.j0 + ((s.j - s.b.j0 + DIRS[s.d][1] + span) % span);
            const k = s.j * cols + s.i;
            energy[k] = Math.max(energy[k], 0.75);
        }
        draw(dt);
        requestAnimationFrame(frame);
    }

    new ResizeObserver(resize).observe(area);
    resize();
    if (still) return;
    area.addEventListener('pointermove', (e) => {
        const r = area.getBoundingClientRect();
        mouseX = e.clientX - r.left; mouseY = e.clientY - r.top;
    });
    area.addEventListener('pointerleave', () => { mouseX = mouseY = -999; });
    whenVisible(area,
        () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } },
        () => { running = false; });
}

// Capítulos e cartões aparecem deslizando quando chegam na tela.
function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('in')); return; }
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.15 });
    items.forEach(el => observer.observe(el));
}

// Linha da carreira: acende o marcador da fase que está no meio da tela.
function initJourney() {
    const phases = document.querySelectorAll('.phase');
    if (!phases.length || !('IntersectionObserver' in window)) { phases.forEach(p => p.classList.add('active')); return; }
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => entry.target.classList.toggle('active', entry.isIntersecting));
    }, { rootMargin: '-45% 0px -45% 0px' });
    phases.forEach(p => observer.observe(p));
}

// Ampliar mídia: clicar numa imagem ou vídeo dos capítulos abre a mídia grande na própria página.
function initLightbox() {
    const items = [...document.querySelectorAll('.media')].filter(m => m.querySelector(':scope > img, :scope > video') && !m.matches('[data-youtube], [data-play], [data-external]'));
    if (!items.length) return;

    const box = document.createElement('div');
    box.className = 'lightbox';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<button type="button" class="lightbox-close"><i class="fas fa-times" aria-hidden="true"></i></button><figure class="lightbox-figure"><div class="lightbox-stage"></div><figcaption class="lightbox-caption"></figcaption></figure>';
    document.body.appendChild(box);
    const stage = box.querySelector('.lightbox-stage');
    const caption = box.querySelector('.lightbox-caption');
    const closeBtn = box.querySelector('.lightbox-close');
    let lastFocus = null;

    // Imagens da Google Play aceitam um tamanho maior trocando o sufixo da URL.
    const bigger = (src) => src.replace(/=w\d+-h\d+(-rw)?$/, '=w1920');

    const close = () => {
        box.hidden = true;
        stage.innerHTML = '';
        document.body.classList.remove('lightbox-open');
        lastFocus?.focus();
    };
    const open = (media) => {
        const source = media.querySelector(':scope > img, :scope > video');
        lastFocus = media;
        stage.innerHTML = '';
        let el;
        if (source.tagName === 'VIDEO') {
            el = document.createElement('video');
            el.src = source.currentSrc || source.src;
            el.poster = source.poster;
            el.controls = true; el.loop = true; el.muted = true; el.playsInline = true; el.autoplay = true;
        } else {
            el = document.createElement('img');
            el.src = bigger(source.currentSrc || source.src);
            el.alt = source.alt || '';
        }
        // Telas cortadas (.shot-crop) abrem com o mesmo corte, maiores.
        if (media.classList.contains('shot-crop')) {
            const crop = document.createElement('div');
            crop.className = 'lightbox-crop';
            crop.style.cssText = media.style.cssText;
            const ratio = media.clientWidth / media.clientHeight || 16 / 9;
            crop.style.aspectRatio = String(ratio);
            crop.style.width = `min(92vw, calc(82vh * ${ratio}))`;
            crop.appendChild(el);
            el = crop;
        }
        stage.appendChild(el);
        caption.textContent = source.alt || source.getAttribute('aria-label') || '';
        box.hidden = false;
        document.body.classList.add('lightbox-open');
        closeBtn.focus();
    };

    // Rótulos no idioma atual (refeitos quando a pessoa troca PT/EN).
    const label = () => {
        box.setAttribute('aria-label', L('Mídia ampliada', 'Expanded media'));
        closeBtn.setAttribute('aria-label', L('Fechar', 'Close'));
        items.forEach(media => {
            const name = media.querySelector('img, video')?.getAttribute('alt') || media.querySelector('video')?.getAttribute('aria-label') || L('mídia', 'media');
            media.setAttribute('aria-label', L('Ampliar: ', 'Expand: ') + name);
        });
    };
    label();
    document.addEventListener('langchange', label);

    items.forEach(media => {
        media.classList.add('zoomable');
        if (media.tagName !== 'A') { media.tabIndex = 0; media.setAttribute('role', 'button'); }
        media.addEventListener('click', (e) => { e.preventDefault(); open(media); });
        media.addEventListener('keydown', (e) => { if (media.tagName !== 'A' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(media); } });
    });
    closeBtn.addEventListener('click', close);
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) close(); });
}

// Carrossel de telas (Gazeus): troca sozinho a cada 4,5 s quando está na tela; os botões com o nome do jogo trocam na hora.
// Pausa com o mouse em cima ou foco dentro; sem troca automática para quem prefere menos movimento.
function initShotCarousels() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('[data-carousel]').forEach(box => {
        const slides = [...box.querySelectorAll('.shot-slide')];
        const dots = [...box.querySelectorAll('.shot-dot')];
        if (slides.length < 2) return;
        const ms = 4500;
        box.style.setProperty('--shot-ms', ms + 'ms');
        let current = 0, timer = null, visible = false, hover = false;
        const show = (i) => {
            current = (i + slides.length) % slides.length;
            slides.forEach((s, n) => { s.classList.toggle('is-on', n === current); s.setAttribute('aria-hidden', String(n !== current)); });
            dots.forEach((d, n) => {
                d.classList.toggle('is-on', n === current);
                d.setAttribute('aria-current', n === current ? 'true' : 'false');
                if (n === current) { d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; }
            });
            schedule();
        };
        const schedule = () => {
            clearTimeout(timer);
            box.classList.toggle('paused', !visible || hover || reduce);
            if (visible && !hover && !reduce) timer = setTimeout(() => show(current + 1), ms);
        };
        dots.forEach((d, n) => d.addEventListener('click', () => show(n)));
        box.addEventListener('mouseenter', () => { hover = true; schedule(); });
        box.addEventListener('mouseleave', () => { hover = false; show(current); });
        box.addEventListener('focusin', () => { hover = true; schedule(); });
        box.addEventListener('focusout', () => { hover = false; schedule(); });
        whenVisible(box, () => { visible = true; box.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = 'eager'; }); show(current); }, () => { visible = false; schedule(); });
    });
}
