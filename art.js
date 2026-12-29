/* Selbst gezeichnete Ziffern, Karten und Symbole als SVG. */
(function (root) {
  'use strict';
  // Mittellinien der Ziffern (Höhe 0–100), werden mit mehreren Strichstärken übereinander gezeichnet
  const DIGITS = {
    0: ['M0 20 A20 20 0 0 1 40 20 L40 80 A20 20 0 0 1 0 80 Z', 40],
    1: ['M0 22 L22 0 L22 109', 22],
    2: ['M0 32 L0 20 A20 20 0 0 1 40 20 L40 28 C40 54 0 66 0 100 L42 100', 42],
    3: ['M0 28 L0 20 A20 20 0 0 1 40 20 L40 28 A20 20 0 0 1 20 48 L12 48 M20 48 A20 22 0 0 1 40 70 L40 80 A20 20 0 0 1 0 80 L0 72', 40],
    4: ['M10 -9 L0 66 L46 66 M31 34 L31 109', 46],
    5: ['M38 0 L2 0 L2 44 L20 44 A20 20 0 0 1 40 64 L40 80 A20 20 0 0 1 0 80 L0 72', 40],
    6: ['M40 28 L40 20 A20 20 0 0 0 0 20 L0 80 A20 20 0 0 0 40 80 L40 64 A20 20 0 0 0 0 64', 40],
    7: ['M0 0 L42 0 L14 109', 42],
    8: ['M2 19 A18 19 0 0 1 38 19 L38 29 A18 19 0 0 1 2 29 Z M0 70 A20 22 0 0 1 40 70 L40 80 A20 20 0 0 1 0 80 Z', 40],
    9: ['M0 72 L0 80 A20 20 0 0 0 40 80 L40 20 A20 20 0 0 0 0 20 L0 36 A20 20 0 0 0 40 36', 40],
    '+': ['M0 54 L46 54 M23 31 L23 77', 46],
    x: ['M0 38 L32 74 M32 38 L0 74', 32]
  };
  const COLORS = ['#b5329b', '#8f5a2e', '#8fb51a', '#dd2f6e', '#0fa3a3', '#2b9a4b', '#6d46b9', '#ea4a33', '#2b8ade', '#f07d12', '#a51d38', '#2c43b4', '#4a6472'];
  const WORDS = ['Null', 'Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf'];
  const INK = '#0c2f3a', CREAM = '#fdf3dc', HONEY = '#fbc33c', PETROL = '#0b6a71', CORAL = '#ea4a33';

  function layout(str) {
    let x = 0; const parts = [];
    for (const ch of str) { const [d, w] = DIGITS[ch]; parts.push(`<path transform="translate(${x} 0)" d="${d}"/>`); x += w + 33; }
    return { g: parts.join(''), w: x - 33 };
  }
  const layer = (g, color, w, extra = '') => `<g fill="none" stroke="${color}" stroke-width="${w}" stroke-miterlimit="2" ${extra}>${g}</g>`;
  /** Retro-Ziffer mit Schlagschatten und heller Innenlinie, zentriert um cx/cy */
  function numeral(str, cx, cy, maxW, maxH, color, opt = {}) {
    const { g, w } = layout(str);
    const s = Math.min(maxW / (w + 34), maxH / 134);
    const t = `translate(${cx - (w * s) / 2} ${cy - 50 * s}) scale(${s})`;
    if (opt.line) return `<g transform="${t}">${layer(g, opt.line, 24, 'stroke-linecap="square"')}${layer(g, opt.bg, 15, 'stroke-linecap="square"')}</g>`;
    return `<g transform="${t}">${layer(g, opt.shadow || INK, 30, 'transform="translate(5 6)"')}${layer(g, INK, 30)}${layer(g, color, 22)}${layer(g, opt.inline || CREAM, 4.5)}</g>`;
  }
  // Fächerstrahlen hinter der Ziffer
  function rays(cx, cy, r, n, color, op) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI, b = ((i + .5) / n) * 2 * Math.PI, p = (q) => `${(cx + r * Math.cos(q)).toFixed(1)} ${(cy + r * Math.sin(q)).toFixed(1)}`;
      d += `M${cx} ${cy}L${p(a)}L${p(b)}Z`;
    }
    return `<path d="${d}" fill="${color}" opacity="${op}"/>`;
  }
  // Zierrahmen mit eingezogenen Ecken
  function frame(m, r, color, w) {
    const X = 200 - m, Y = 280 - m;
    return `<path d="M${m + r} ${m}H${X - r}A${r} ${r} 0 0 0 ${X} ${m + r}V${Y - r}A${r} ${r} 0 0 0 ${X - r} ${Y}H${m + r}A${r} ${r} 0 0 0 ${m} ${Y - r}V${m + r}A${r} ${r} 0 0 0 ${m + r} ${m}Z" fill="none" stroke="${color}" stroke-width="${w}"/>`;
  }
  const corners = (m, r, color) => [[m, m], [200 - m, m], [m, 280 - m], [200 - m, 280 - m]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`).join('');
  const svg = (inner, cls = '') => `<svg class="card-svg ${cls}" viewBox="0 0 200 280" aria-hidden="true" focusable="false">${inner}</svg>`;
  const base = fill => `<rect x="3" y="3" width="194" height="274" rx="22" fill="${fill}" stroke="${INK}" stroke-width="6"/>`;
  const labelOf = id => (typeof id === 'number' ? String(id) : id); // 7, '+4', 'x2'

  /** Vorderseite; small = ohne Schriftband, für kleine Darstellung */
  function face(id, small) {
    const num = typeof id === 'number', col = num ? COLORS[id] : id === 'x2' ? CORAL : PETROL;
    const cy = small ? 140 : 118;
    let s = base(num ? CREAM : HONEY);
    s += `<svg x="15" y="15" width="170" height="250" viewBox="15 15 170 250">${rays(100, cy, 230, 24, num ? col : '#fff4c9', num ? .13 : .55)}</svg>`;
    s += frame(17, 20, col, 5) + (small ? '' : frame(25, 18, num ? HONEY : INK, 2.5)) + corners(22, 7, num ? HONEY : CORAL);
    if (small) return svg(s + numeral(labelOf(id), 100, cy, 140, 190, col));
    s += numeral(labelOf(id), 100, cy, 138, 156, col);
    const word = num ? WORDS[id] : id === 'x2' ? 'Doppelt' : 'Bonus';
    s += `<path d="M26 212H174L166 229L174 246H26L34 229Z" fill="${INK}"/><text x="100" y="238" text-anchor="middle" font-family="Fächer, sans-serif" font-weight="700" font-size="25" letter-spacing="3" fill="${CREAM}">${word.toUpperCase()}</text>`;
    return svg(s);
  }
  /** Rückseite; mit id wird die Zahl als dezente Umrisslinie gezeigt */
  function back(id) {
    let s = base('#0d5860');
    if (id === undefined) {
      let fans = '';
      for (let r = 0; r < 12; r++) for (let c = 0; c < 5; c++) {
        const x = 28 + c * 40 - (r % 2) * 20 , y = 44 + r * 20;
        for (const q of [20, 13, 6]) fans += `<path d="M${x - q} ${y}A${q} ${q} 0 0 1 ${x + q} ${y}"/>`;
      }
      s += `<svg x="27" y="27" width="146" height="226" viewBox="27 27 146 226" fill="none" stroke="#5fc4c0" stroke-width="2.5">${fans}</svg>` + frame(17, 20, HONEY, 5);
      s += `<circle cx="100" cy="140" r="37" fill="${CORAL}" stroke="${INK}" stroke-width="5"/>` + numeral('7', 100, 140, 44, 52, HONEY);
      return svg(s);
    }
    const num = typeof id === 'number';
    s += frame(17, 20, num ? '#5fc4c0' : HONEY, 4) + numeral(labelOf(id), 100, 140, 128, 164, '', { line: num ? CREAM : HONEY, bg: '#0d5860' });
    return svg(s);
  }
  const flipCard = (id, opt = {}) => `<span class="flip ${opt.cls || ''}" ${opt.style ? `style="${opt.style}"` : ''}><span class="flip-in"><span class="side back">${back(opt.plain ? undefined : id)}</span><span class="side front">${face(id, opt.small)}</span></span></span>`;

  const I = (d, extra = '') => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
  const icons = {
    share: I('<path d="M12 15V3M7.5 7 12 2.8 16.5 7M6 11H5v10h14V11h-1"/>'),
    help: I('<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.4a2.8 2.8 0 1 1 4 2.6c-.9.5-1.3 1-1.3 2M12 17.2v.1"/>'),
    close: I('<path d="M5 5l14 14M19 5 5 19"/>'),
    plus: I('<path d="M12 4v16M4 12h16"/>'),
    grip: I('<path d="M5 8h14M5 12h14M5 16h14"/>'),
    edit: I('<path d="M4 20l1-4.5L16.2 4.3a1.8 1.8 0 0 1 2.6 0l.9.9a1.8 1.8 0 0 1 0 2.6L8.5 19 4 20Z"/>'),
    check: I('<path d="M4.5 12.5 10 18 20 6.5"/>'),
    cards: I('<rect x="3" y="6" width="10" height="14" rx="2"/><path d="M9 3.6 18.4 5a2 2 0 0 1 1.7 2.3L18.6 17"/>'),
    deal: I('<rect x="8" y="3" width="11" height="15" rx="2"/><path d="M5 7v12a2 2 0 0 0 2 2h8"/>'),
    install: I('<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 7v7M9 11.4l3 3 3-3"/>')
  };
  const api = { DIGITS, COLORS, WORDS, face, back, flipCard, numeral, rays, icons, INK, CREAM, HONEY, PETROL, CORAL };
  if (typeof module !== 'undefined') module.exports = api; else root.Art = api;
})(this);
