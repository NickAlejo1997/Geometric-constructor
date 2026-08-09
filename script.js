const $ = id => document.getElementById(id);
const modal = $('info-modal'), closeModal = () => modal.hidden = true;
$('modal-close').onclick = closeModal;
modal.addEventListener('click', event => { if (event.target === modal) closeModal() });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !modal.hidden) closeModal() });

const defaults = [40, 60, 40, 60, 40, 60], letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const names = ['Triángulo', 'Cuadrilátero', 'Pentágono', 'Hexágono', 'Heptágono', 'Octágono', 'Eneágono', 'Decágono', 'Endecágono', 'Dodecágono'];
let lengths = [...defaults], zoom = Number(localStorage.getItem('poligono-zoom') || 1), viewStyle = localStorage.getItem('poligono-view') || 'interior';
const fmt = n => Number(Number(n).toFixed(2)).toString();

function inputRows() {
    const n = Math.max(3, Math.min(12, parseInt($('sides').value) || 6));
    $('sides').value = n;
    while (lengths.length < n) lengths.push(Number((lengths[lengths.length - 1] || 4) + .1).toFixed(2));
    lengths = lengths.slice(0, n);
    $('side-count').textContent = n + ' lados';
    $('side-inputs').innerHTML = lengths.map((v, i) => `
        <div class="side-row" data-od-id="lado-${letters[i]}${letters[(i + 1) % n]}">
            <label for="l${i}">${letters[i]}${letters[(i + 1) % n]}</label>
            <input id="l${i}" type="number" min="0.01" step="0.01" value="${fmt(v)}" aria-label="Longitud ${letters[i]}${letters[(i + 1) % n]}">
            <span id="u${i}">${$('unit').value || 'u'}</span>
        </div>`).join('');
    lengths.forEach((_, i) => $('l' + i).addEventListener('input', () => {
        lengths[i] = Math.max(.01, parseFloat($('l' + i).value) || 0);
        draw()
    }));
    draw()
}
function cyclicData(s) {
    const max = Math.max(...s), total = s.reduce((a, b) => a + b, 0);
    if (max >= total - max) return null;
    let lo = max / 2, hi = total * 8;
    for (let k = 0;
        k < 100;
        k++) {
        const r = (lo + hi) / 2,
            arc = s.reduce((a, x) => a + 2 * Math.asin(Math.min(1, x / (2 * r))), 0);
        if (arc > 2 * Math.PI) lo = r;
        else hi = r
    } const radius = hi,
        central = s.map(x => 2 * Math.asin(x / (2 * radius)));
    return {
        radius, central, angles: central.map((a, i) => 180 - (a + central[(i - 1 + s.length) % s.length]) * 90 / Math.PI)
    }
}
function draw() {
    const n = lengths.length,
        unit = $('unit').value.trim() || 'u',
        sum = (n - 2) * 180,
        cx = 380, cy = 248,
        data = cyclicData(lengths);
    if (!data) {
        $('status').textContent = 'MEDIDAS INVÁLIDAS';
        $('status').style.color = 'oklch(50% .18 30)';
        $('svg').innerHTML = '';
        $('angle-list').innerHTML = '';
        $('perimeter').textContent = fmt(lengths.reduce((a, b) => a + b, 0)) + ' ' + unit;
        $('angle-sum').textContent = '—';
        $('notice').textContent = 'No se puede cerrar una figura convexa: el lado más largo debe ser menor que la suma de los demás.';
        return
    } $('status').textContent = 'GEOMETRÍA VÁLIDA';
    $('status').style.color = '';
    const scale = (155 / data.radius) * zoom, r = data.radius * scale;
    let run = -Math.PI / 2, pts = [];
    for (let i = 0; i < n; i++) {
        pts.push({
            x: cx + r * Math.cos(run),
            y: cy + r * Math.sin(run)
        });
        run += data.central[i]
    }
    let poly = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
        out = `<polygon class="svg-side" points="${poly}"/>`;
    pts.forEach((p, i) => {
        let q = pts[(i + 1) % n],
            dx = q.x - p.x,
            dy = q.y - p.y,
            d = Math.hypot(dx, dy),
            mx = (p.x + q.x) / 2,
            my = (p.y + q.y) / 2,
            nx = -(dy / d),
            ny = dx / d;
        if ((mx - cx) * nx + (my - cy) * ny < 0) {
            nx = -nx;
            ny = -ny
        } if (viewStyle === 'exterior') {
            nx = -nx;
            ny = -ny
        }
        let prev = pts[(i - 1 + n) % n],
            a1 = Math.atan2(prev.y - p.y, prev.x - p.x),
            a2 = Math.atan2(q.y - p.y, q.x - p.x),
            delta = ((a2 - a1 + Math.PI * 3) % (Math.PI * 2)) - Math.PI,
            insideBis = a1 + delta / 2,
            vx = viewStyle === 'exterior' ? p.x + 34 * Math.cos(insideBis) : p.x + nx * 20,
            vy = viewStyle === 'exterior' ? p.y + 34 * Math.sin(insideBis) : p.y + ny * 20;
        out += `<circle class="vertex" cx="${p.x}"cy="${p.y}" r="4.5"/>
        <text class="vname" x="${vx}" y="${vy}" text-anchor="middle" dominant-baseline="central">${letters[i]}</text>
        <text class="slabel" x="${mx + nx * 17}" y="${my + ny * 17}" text-anchor="middle" dominant-baseline="central">${fmt(lengths[i])} ${unit}</text>`;
        let end = a1 + delta,
            ar = 22, x1 = p.x + ar * Math.cos(a1),
            y1 = p.y + ar * Math.sin(a1),
            x2 = p.x + ar * Math.cos(end),
            y2 = p.y + ar * Math.sin(end),
            bis = a1 + delta / 2;
        if (viewStyle === 'exterior') {
            let incoming = a1,
                turn = delta > 0 ? -1 : 1,
                ending = a2;
            bis = bis + Math.PI;
            let tx = p.x + ar * Math.cos(incoming),
                ty = p.y + ar * Math.sin(incoming),
                ux = p.x + ar * Math.cos(ending),
                uy = p.y + ar * Math.sin(ending);
            out += `<path class="angle" d="M ${tx} ${ty} A ${ar} ${ar} 0 1 ${turn > 0 ? 1 : 0} ${ux} ${uy}"/>`
        } else {
            out += `<path class="angle" d="M ${x1} ${y1} A ${ar} ${ar} 0 0 0 ${x2} ${y2}"/>`
        }
        out += `<text class="alabel" x="${p.x + 42 * Math.cos(bis)}" y="${p.y + 42 * Math.sin(bis)}" text-anchor="middle" dominant-baseline="central">${fmt(viewStyle === 'interior' ? data.angles[i] : 360 - data.angles[i])}°</text>`
    });
    $('svg').innerHTML = out;
    $('shape-title').textContent = names[n - 3] || n + ' lados';
    $('perimeter').textContent = fmt(lengths.reduce((a, b) => a + b, 0)) + ' ' + unit;
    $('angle-sum').textContent = fmt(sum) + '°';
    $('angle-list').innerHTML = pts.map((_, i) => `
        <div data-od-id="angulo-${letters[i]}">
            <dt>∠ ${letters[(i - 1 + n) % n]}${letters[i]}${letters[(i + 1) % n]}</dt>
            <dd>${fmt(viewStyle === 'interior' ? data.angles[i] : 180 - data.angles[i])}°</dd>
        </div>`).join('');
    $('notice').textContent = `Modelo: polígono convexo cíclico. Los ángulos se calculan a partir de las longitudes introducidas y suman ${fmt(sum)}°.`
}
const viewSelect = $('view-style');
viewSelect.value = viewStyle;
viewSelect.onchange = () => {
    viewStyle = viewSelect.value;
    localStorage.setItem('poligono-view', viewStyle);
    draw()
};
$('zoom-in').onclick = () => {
    zoom = Math.min(1.45, Number((zoom + .1).toFixed(2)));
    localStorage.setItem('poligono-zoom', zoom);
    draw()
};
$('zoom-out').onclick = () => {
    zoom = Math.max(.6, Number((zoom - .1).toFixed(2)));
    localStorage.setItem('poligono-zoom', zoom);
    draw()
};

const backgroundStyle = $('background-style'), drawing = document.querySelector('.drawing');
function setBackground(style) {
    drawing.classList.remove('bg-grid', 'bg-dots', 'bg-vertical', 'bg-horizontal', 'bg-none');
    drawing.classList.add('bg-' + style);
    backgroundStyle.value = style;
    localStorage.setItem('poligono-background', style)
} setBackground(localStorage.getItem('poligono-background') || 'grid');
backgroundStyle.onchange = () => setBackground(backgroundStyle.value);

const themeToggle = $('theme-toggle');
function setTheme(dark) {
    document.body.classList.toggle('dark', dark);
    themeToggle.setAttribute('aria-pressed', dark);
    themeToggle.querySelector('span').textContent = dark ? 'Modo claro' : 'Modo oscuro';
    localStorage.setItem('poligono-theme', dark ? 'dark' : 'light')
} setTheme(localStorage.getItem('poligono-theme') === 'dark');
themeToggle.onclick = () => setTheme(!document.body.classList.contains('dark'));

$('reset-figure').onclick = () => {
    lengths = [...defaults];
    $('sides').value = defaults.length;
    $('unit').value = 'cm';
    inputRows()
};

$('minus').onclick = () => {
    $('sides').value = Math.max(3, (+$('sides').value || 6) - 1);
    inputRows()
};
$('plus').onclick = () => {
    $('sides').value = Math.min(12, (+$('sides').value || 6) + 1);
    inputRows()
};
$('sides').addEventListener('change', inputRows);
$('unit').addEventListener('input', () => {
    document.querySelectorAll('[id^="u"]').forEach(x => x.textContent = $('unit').value || 'u');
    draw()
});
$('download-image').onclick = () => {
    const w = 760, h = 500, scale = 2, canvas = document.createElement('canvas'), ctx = canvas.getContext('2d'), svg = $('svg').cloneNode(true), link = document.createElement('a'), bg = backgroundStyle.value;
    canvas.width = w * scale;
    canvas.height = h * scale;
    ctx.scale(scale, scale);
    ctx.fillStyle = document.body.classList.contains('dark') ? '#28313d' : '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = document.body.classList.contains('dark') ? '#44505e' : '#d6dce4';
    ctx.lineWidth = 1;
    if (bg === 'grid' || bg === 'vertical') for (let x = 0;
        x <= w;
        x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke()
    } if (bg === 'grid' || bg === 'horizontal') for (let y = 0;
        y <= h;
        y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke()
    } if (bg === 'dots') {
        ctx.fillStyle = ctx.strokeStyle;
        for (let x = 0;
            x <= w;
            x += 18)for (let y = 0;
                y <= h;
                y += 18)ctx.fillRect(x, y, 2, 2)
    }
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.insertAdjacentHTML('afterbegin', '<style>.svg-side{fill:#b8e1c7;fill-opacity:.55;stroke:#18232d;stroke-width:3}.vertex{fill:#fff;stroke:#29914e;stroke-width:3}.vname,.slabel,.alabel{fill:#18232d;font-family:Arial,sans-serif;font-weight:700;paint-order:stroke;stroke:#fff;stroke-width:4;stroke-linejoin:round}.angle{fill:none;stroke:#29914e;stroke-width:2.5}</style>');
    const image = new Image();
    image.onload = () => {
        ctx.drawImage(image, 0, 0, w, h);
        link.href = canvas.toDataURL();
        link.download = 'poligono-geometrico.png';
        link.click()
    };
    image.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(new XMLSerializer().serializeToString(svg))))
}; inputRows();