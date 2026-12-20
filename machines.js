/* Isometric machine illustrations for the lobby Control Tower.
 * Drawn in code (crisp on 4K, tiny file size). Moving parts use SMIL animation,
 * which the page pauses when a machine is not running.
 * MACHINE_ART.svg(kind) → '<svg>…</svg>'   kinds: gran tab coat caps blister campak leepack carton
 */
(function () {
  const C = 0.8660254, S = 0.5;
  let B = null;                       // bounds of the drawing being built
  let uid = 0;
  const P = (x, y, z) => {
    const sx = (x - y) * C, sy = (x + y) * S - z;
    if (B) { B[0] = Math.min(B[0], sx); B[1] = Math.min(B[1], sy); B[2] = Math.max(B[2], sx); B[3] = Math.max(B[3], sy); }
    return [sx, sy];
  };
  const f = n => (Math.round(n * 10) / 10);
  const pts = a => a.map(p => { const q = P(p[0], p[1], p[2]); return f(q[0]) + ',' + f(q[1]); }).join(' ');
  const EDGE = 'stroke="rgba(6,16,38,.38)" stroke-width=".6" stroke-linejoin="round"';

  const STEEL = { t: '#eef3fa', l: '#c5d0e0', r: '#97a6be' };
  const STEEL2 = { t: '#dde5f0', l: '#aebbd0', r: '#8291aa' };
  const NAVY = { t: '#3b4d72', l: '#22325a', r: '#18264a' };
  const BELT = { t: '#3a4760', l: '#aebbd0', r: '#8291aa' };
  const GLASS = { t: 'rgba(200,230,255,.10)', l: 'rgba(190,225,255,.13)', r: 'rgba(170,210,255,.08)', glass: true };
  const WHITE = { t: '#ffffff', l: '#e6ebf3', r: '#c9d2e0' };
  const KRAFT = { t: '#d9b483', l: '#bf955f', r: '#a37a47' };
  const BLUE = { t: '#3d7fe0', l: '#2a64bd', r: '#1f4f99' };

  function box(x, y, z, w, d, h, c) {
    c = c || STEEL;
    const e = c.glass ? 'stroke="rgba(220,240,255,.45)" stroke-width=".7" stroke-linejoin="round"' : EDGE;
    return `<polygon points="${pts([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]])}" fill="${c.l}" ${e}/>` +
      `<polygon points="${pts([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]])}" fill="${c.r}" ${e}/>` +
      `<polygon points="${pts([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]])}" fill="${c.t}" ${e}/>`;
  }
  // flat drawing on a face. top: u→x, v→y. left (y const): u→x, v down. right (x const): u→-y, v down.
  function plane(kind, x, y, z, inner) {
    const o = P(x, y, z);
    const m = kind === 'top' ? [C, S, -C, S] : kind === 'left' ? [C, S, 0, 1] : [C, -S, 0, 1];
    return `<g transform="matrix(${m.join(',')},${f(o[0])},${f(o[1])})">${inner}</g>`;
  }
  function cyl(cx, cy, z, r, h, side, top, extra) {
    const b = P(cx, cy, z), t = P(cx, cy, z + h), rx = r * 1.2247, ry = r * 0.7071;
    P(cx - r, cy + r, z); P(cx + r, cy - r, z + h); P(cx + r, cy + r, z);
    return `<path d="M${f(b[0] - rx)},${f(t[1])} L${f(b[0] - rx)},${f(b[1])} A${f(rx)},${f(ry)} 0 0 0 ${f(b[0] + rx)},${f(b[1])} L${f(b[0] + rx)},${f(t[1])} Z" fill="${side}" ${EDGE}/>` +
      `<ellipse cx="${f(t[0])}" cy="${f(t[1])}" rx="${f(rx)}" ry="${f(ry)}" fill="${top}" ${EDGE} ${extra || ''}/>`;
  }
  const spin = (dur, rev) => `<animateTransform attributeName="transform" type="rotate" from="0" to="${rev ? -360 : 360}" dur="${dur}s" repeatCount="indefinite"/>`;
  const slide = (dx, dy, dur) => `<animateTransform attributeName="transform" type="translate" from="0 0" to="${f(dx)} ${f(dy)}" dur="${dur}s" repeatCount="indefinite"/>`;
  function pad(x, y, w, d) {
    return `<polygon class="pad" points="${pts([[x, y, 0], [x + w, y, 0], [x + w, y + d, 0], [x, y + d, 0]])}"/>`;
  }
  function andon(x, y, z) {
    let s = cyl(x, y, z, 1.1, 7, '#8291aa', '#aebbd0');
    [['g', 7], ['a', 13.5], ['r', 20]].forEach(([k, dz]) => {
      const c = P(x, y, z + dz + 3.2);
      s += `<circle class="lglow lglow-${k}" cx="${f(c[0])}" cy="${f(c[1])}" r="12"/>`;
      s += cyl(x, y, z + dz, 3.5, 6.5, '', '', '').replace(/fill=""/g, `class="lamp lamp-${k}"`);
    });
    s += cyl(x, y, z + 26.5, 3.8, 2, '#5b6a86', '#7d8ba3');
    return s;
  }
  function hmi(w, h) {
    return `<rect x="0" y="0" width="${w}" height="${h}" rx="1.2" fill="#0d1d3d" stroke="#5d6f92" stroke-width=".6"/>` +
      `<rect class="hmi" x="1.6" y="1.6" width="${w - 3.2}" height="${h - 3.2}" rx=".6"/>` +
      `<path d="M3 ${h * .62} L${w * .35} ${h * .45} L${w * .6} ${h * .55} L${w - 3} ${h * .3}" stroke="#7ff0e0" stroke-width=".7" fill="none" opacity=".8"/>`;
  }
  function hull(points) {
    const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    p.forEach(q => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
    p.slice().reverse().forEach(q => { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); });
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  // clip region for things sliding along x between x0 and x1
  function clipX(id, x0, x1, y0, y1, z0, z1) {
    const saved = B; B = null;
    const c = [];
    [x0, x1].forEach(x => [y0, y1].forEach(y => [z0, z1].forEach(z => c.push(P(x, y, z)))));
    B = saved;
    return `<clipPath id="${id}"><polygon points="${hull(c).map(q => f(q[0]) + ',' + f(q[1])).join(' ')}"/></clipPath>`;
  }

  const ART = {
    gran() {
      const id = 'g' + (++uid);
      let s = pad(-8, -8, 92, 72);
      s += box(0, 0, 0, 76, 56, 30, STEEL);
      s += plane('left', 0, 56, 30, `<g transform="translate(8,6)">${hmi(20, 13)}</g><g fill="#8291aa">${[0, 1, 2, 3].map(i => `<rect x="${40 + i * 6}" y="9" width="3.5" height="12" rx="1"/>`).join('')}</g>`);
      s += plane('right', 76, 56, 30, `<rect x="8" y="8" width="16" height="14" rx="1.5" fill="#8291aa"/><circle cx="16" cy="15" r="4" fill="#5b6a86"/>`);
      s += box(2, 20, 30, 10, 12, 58, STEEL2);                       // lid column
      s += cyl(42, 28, 30, 20, 22, 'url(#mt-steel)', '#9aa8bf');       // bowl
      s += plane('top', 42, 28, 52, `<circle r="17.5" fill="#26324b"/><circle r="15" fill="#2f3d5a"/>` +
        `<g>${spin(1.1)}<path d="M0 -13 Q4 -6 1.4 0 L-1.4 0 Q-4 -6 0 -13Z" fill="#dfe7f2"/><path d="M0 -13 Q4 -6 1.4 0 L-1.4 0 Q-4 -6 0 -13Z" fill="#c5d0e0" transform="rotate(120)"/><path d="M0 -13 Q4 -6 1.4 0 L-1.4 0 Q-4 -6 0 -13Z" fill="#dfe7f2" transform="rotate(240)"/><circle r="3" fill="#eef3fa"/></g>` +
        `<g opacity=".55">${spin(2.2)}<circle cx="9" cy="3" r="1.3" fill="#f6dc93"/><circle cx="-6" cy="8" r="1.1" fill="#f6dc93"/><circle cx="-4" cy="-9" r="1.2" fill="#f6dc93"/><circle cx="11" cy="-5" r="1" fill="#f6dc93"/></g>`);
      s += box(2, 23, 84, 42, 6, 5, STEEL2);                          // arm
      s += cyl(42, 28, 74, 19, 4, 'url(#mt-steel)', '#e6ecf5');       // raised lid
      s += cyl(42, 28, 78, 6, 8, 'url(#mt-steel)', '#c5d0e0');        // motor
      s += andon(72, 4, 30);
      return s;
    },
    tab() {
      let s = pad(-8, -8, 78, 78);
      s += box(0, 0, 0, 62, 62, 28, STEEL);
      s += plane('left', 0, 62, 28, `<g transform="translate(6,6)">${hmi(18, 12)}</g><rect x="34" y="6" width="20" height="16" rx="1.5" fill="#8291aa"/>`);
      s += plane('top', 31, 31, 28, `<circle r="25" fill="#7d8ba3"/><g>${spin(3.2)}<circle r="21" fill="#c5d0e0" stroke="#8291aa" stroke-width=".8"/>` +
        Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return `<circle cx="${f(Math.cos(a) * 16.5)}" cy="${f(Math.sin(a) * 16.5)}" r="2.3" fill="#3a4760"/>`; }).join('') +
        `<circle r="6" fill="#eef3fa"/><rect x="-1" y="-14" width="2" height="8" fill="#97a6be"/></g>`);
      s += box(0, 0, 28, 62, 62, 26, GLASS);
      s += box(0, 0, 54, 62, 62, 9, STEEL);
      s += cyl(31, 31, 63, 10, 8, 'url(#mt-steel)', '#dfe7f2');
      s += cyl(31, 31, 71, 13, 7, 'url(#mt-steel)', '#eef3fa');
      s += box(62, 40, 12, 12, 8, 3, STEEL2);                         // chute
      s += cyl(84, 46, 0, 9, 15, 'url(#mt-blue)', '#5b95ea');          // collection drum
      const a = P(76, 44, 12), b = P(84, 46, 15);
      s += `<g>${[0, 1, 2].map(i => `<ellipse cx="${f(a[0])}" cy="${f(a[1])}" rx="1.8" ry="1.1" fill="#fff"><animateTransform attributeName="transform" type="translate" values="0 0;${f(b[0] - a[0])} ${f(b[1] - a[1] - 2)}" dur="0.9s" begin="${i * 0.3}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" dur="0.9s" begin="${i * 0.3}s" repeatCount="indefinite"/></ellipse>`).join('')}</g>`;
      s += andon(4, 4, 63);
      return s;
    },
    coat() {
      let s = pad(-8, -8, 96, 74);
      s += cyl(18, 16, 64, 6, 16, 'url(#mt-steel)', '#c5d0e0');      // exhaust duct
      s += box(0, 0, 0, 80, 58, 64, STEEL);
      s += box(40, 8, 64, 28, 20, 8, STEEL2);                         // air handler
      s += plane('left', 0, 58, 64, `<g transform="translate(9,10)">${hmi(22, 15)}</g><g fill="#97a6be">${[0, 1, 2, 3, 4].map(i => `<rect x="44" y="${12 + i * 5}" width="22" height="2.4" rx="1"/>`).join('')}</g><rect x="9" y="34" width="22" height="22" rx="2" fill="#aebbd0"/>`);
      s += plane('right', 80, 58, 64, `<g transform="translate(29,33)"><circle r="24" fill="#e6ecf5" stroke="#8291aa" stroke-width="1"/><circle r="20.5" fill="#152038"/>` +
        `<g>${spin(5.5)}${Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2; return `<circle cx="${f(Math.cos(a) * 17.5)}" cy="${f(Math.sin(a) * 17.5)}" r="1" fill="#4b5d80"/>`; }).join('')}` +
        `<path d="M-17 0 A17 17 0 0 1 17 0" stroke="#3a4b6e" stroke-width="1.2" fill="none"/></g>` +
        `<g>${spin(5.5)}` + [[-8, 12], [-3, 14], [2, 14.5], [7, 13], [11, 10], [-12, 8], [-5, 10], [0, 11], [5, 10], [-9, 4], [9, 6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="1.5" fill="#f3e2c4"/>`).join('') + `</g>` +
        `<ellipse cx="-6" cy="-8" rx="7" ry="4" fill="#fff" opacity=".10"/><circle r="20.5" fill="none" stroke="#5d6f92" stroke-width="1.4"/><rect x="21" y="-3" width="4" height="6" rx="1" fill="#8291aa"/></g>`);
      s += andon(74, 4, 72);
      return s;
    },
    caps() {
      let s = pad(-8, -8, 104, 70);
      s += box(0, 0, 0, 66, 54, 30, STEEL);
      s += box(0, 0, 30, 66, 16, 32, STEEL2);                         // back column
      s += cyl(20, 8, 62, 9, 10, 'url(#mt-steel)', '#dfe7f2');        // hopper
      s += cyl(20, 8, 72, 12, 6, 'url(#mt-steel)', '#eef3fa');
      s += plane('left', 0, 54, 30, `<g transform="translate(6,6)">${hmi(18, 12)}</g><rect x="34" y="7" width="24" height="14" rx="1.5" fill="#8291aa"/>`);
      s += plane('top', 40, 34, 30, `<circle r="16" fill="#7d8ba3"/><g>${spin(4)}<circle r="13.5" fill="#d3dcea" stroke="#8291aa" stroke-width=".6"/>` +
        Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<g transform="translate(${f(Math.cos(a) * 10)},${f(Math.sin(a) * 10)}) rotate(${f(a * 57.3)})"><rect x="-2.4" y="-1.2" width="2.4" height="2.4" rx="1.2" fill="#e6bd57"/><rect x="0" y="-1.2" width="2.4" height="2.4" rx="1.2" fill="#1f4f99"/></g>`; }).join('') +
        `<circle r="3.5" fill="#eef3fa"/></g>`);
      s += box(0, 0, 30, 66, 54, 22, GLASS);
      s += box(66, 30, 12, 12, 8, 3, STEEL2);
      s += cyl(88, 36, 0, 9, 15, 'url(#mt-blue)', '#5b95ea');
      const a = P(80, 34, 12), b = P(88, 36, 15);
      s += [0, 1, 2].map(i => `<g><animateTransform attributeName="transform" type="translate" values="0 0;${f(b[0] - a[0])} ${f(b[1] - a[1] - 2)}" dur="1s" begin="${i * 0.33}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" dur="1s" begin="${i * 0.33}s" repeatCount="indefinite"/><g transform="translate(${f(a[0])},${f(a[1])}) rotate(${30 + i * 40})"><rect x="-3" y="-1.3" width="3" height="2.6" rx="1.3" fill="#e6bd57"/><rect x="0" y="-1.3" width="3" height="2.6" rx="1.3" fill="#2a64bd"/></g></g>`).join('');
      s += andon(62, 4, 62);
      return s;
    },
    blister() {
      const id = 'mc' + (++uid);
      let s = pad(-8, -8, 152, 50);
      s += box(0, 0, 0, 136, 34, 22, STEEL);
      s += plane('left', 0, 34, 22, `<g fill="#97a6be">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${20 + i * 18}" y="7" width="12" height="9" rx="1.2"/>`).join('')}</g>`);
      s += box(9, 15, 22, 3, 4, 20, STEEL2);                           // reel post
      s += plane('left', 10.5, 17, 44, `<circle r="13" fill="#e6ecf5" stroke="#8291aa" stroke-width=".8"/><circle r="9.5" fill="#cfd8e6"/><g>${spin(3)}<rect x="-1" y="-9.5" width="2" height="19" fill="#97a6be"/><rect x="-9.5" y="-1" width="19" height="2" fill="#97a6be"/></g><circle r="2.5" fill="#5b6a86"/>`);
      // moving PVC web with pockets
      s += plane('top', 0, 0, 22, `<defs><clipPath id="${id}"><rect x="16" y="10" width="120" height="14"/></clipPath></defs>` +
        `<rect x="16" y="10" width="120" height="14" fill="#cfe3f5"/><g clip-path="url(#${id})"><g>${slide(9, 0, 0.9)}` +
        Array.from({ length: 16 }, (_, i) => `<rect x="${8 + i * 9}" y="12" width="5.5" height="4" rx="2" fill="#a9c7e6" stroke="#fff" stroke-width=".4"/><rect x="${8 + i * 9}" y="18" width="5.5" height="4" rx="2" fill="#a9c7e6" stroke="#fff" stroke-width=".4"/>`).join('') +
        `</g></g>`);
      s += box(24, 4, 22, 20, 26, 16, STEEL2);                         // forming
      s += box(58, 4, 22, 24, 26, 20, STEEL);                          // sealing
      s += plane('left', 58, 30, 42, `<g transform="translate(4,4)">${hmi(16, 11)}</g>`);
      s += box(98, 4, 22, 20, 26, 14, STEEL2);                         // cutting
      s += box(140, 6, 0, 16, 22, 12, STEEL2);                         // outfeed
      s += plane('top', 140, 6, 12, `<g>${[0, 1, 2].map(i => `<rect x="${3 + i * 4}" y="${4 + i * 4}" width="9" height="12" rx="1" fill="#f3f6fb" stroke="#97a6be" stroke-width=".4"/>`).join('')}</g>`);
      s += andon(130, 4, 22);
      return s;
    },
    campak() {
      const id = 'mc' + (++uid);
      let s = pad(-8, -24, 154, 52);
      s += box(54, -18, 0, 24, 14, 62, STEEL);                          // tower (behind)
      s += cyl(66, -11, 62, 10, 14, 'url(#mt-steel)', '#eef3fa');       // powder hopper
      s += plane('left', 54, -4, 62, `<g transform="translate(4,6)">${hmi(16, 11)}</g>`);
      s += box(0, 0, 0, 140, 18, 16, BELT);                              // conveyor
      s += plane('top', 0, 0, 16, `<g stroke="#4d5b76" stroke-width=".5">${Array.from({ length: 28 }, (_, i) => `<path d="M${i * 5} 1 V17"/>`).join('')}</g>`);
      s += `<defs>${clipX(id, 2, 138, 2, 16, 15, 34)}</defs>`;
      let bottles = '';
      for (let i = -1; i < 7; i++) {
        const x = 6 + i * 22;
        bottles += cyl(x, 9, 16, 4.6, 10, 'url(#mt-amber)', '#b86a1c') + cyl(x, 9, 26, 3.2, 3, '#f3f6fb', '#ffffff');
      }
      const d = P(22, 0, 0), o = P(0, 0, 0);
      s += `<g clip-path="url(#${id})"><g>${slide(d[0] - o[0], d[1] - o[1], 2.2)}${bottles}</g></g>`;
      s += box(54, -4, 46, 24, 18, 8, STEEL2);                           // filling bridge
      s += cyl(66, 9, 38, 2.4, 8, '#97a6be', '#c5d0e0');                 // nozzle
      s += andon(58, -14, 76);
      return s;
    },
    leepack() {
      let s = pad(-8, -8, 88, 80);
      s += box(0, 0, 0, 72, 64, 28, STEEL);
      s += plane('left', 0, 64, 28, `<g transform="translate(6,6)">${hmi(18, 12)}</g><rect x="36" y="7" width="26" height="14" rx="1.5" fill="#8291aa"/>`);
      s += plane('top', 38, 32, 28, `<circle r="27" fill="#7d8ba3"/><g>${spin(6)}<circle r="24.5" fill="#d3dcea" stroke="#8291aa" stroke-width=".6"/>` +
        Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2, x = f(Math.cos(a) * 19), y = f(Math.sin(a) * 19); return `<circle cx="${x}" cy="${y}" r="4.4" fill="#c07325" stroke="#7a4512" stroke-width=".5"/><circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`; }).join('') +
        `</g>`);
      s += cyl(38, 32, 28, 6, 36, 'url(#mt-steel)', '#dfe7f2');
      s += box(30, 6, 60, 16, 30, 6, STEEL2);
      s += cyl(38, 32, 66, 12, 12, 'url(#mt-steel)', '#eef3fa');
      s += cyl(38, 13, 50, 2.2, 10, '#97a6be', '#c5d0e0');
      s += andon(66, 4, 28);
      return s;
    },
    carton() {
      const id = 'mc' + (++uid);
      let s = pad(-8, -24, 162, 54);
      s += box(34, -20, 0, 40, 14, 46, STEEL);                           // cartoner body (behind)
      s += plane('left', 34, -6, 46, `<g transform="translate(5,6)">${hmi(16, 11)}</g><rect x="25" y="6" width="10" height="26" rx="1.5" fill="#97a6be"/>`);
      s += box(0, 0, 0, 124, 22, 14, BELT);
      s += plane('top', 0, 0, 14, `<g stroke="#4d5b76" stroke-width=".5">${Array.from({ length: 25 }, (_, i) => `<path d="M${i * 5} 1 V21"/>`).join('')}</g>`);
      s += `<defs>${clipX(id, 2, 122, 5, 17, 13, 26)}</defs>`;
      let cartons = '';
      for (let i = -1; i < 5; i++) {
        const x = 4 + i * 26;
        cartons += box(x, 5, 14, 14, 12, 9, WHITE) + plane('right', x + 14, 17, 23, `<rect x="0" y="3" width="12" height="2.6" fill="#f28c28"/><rect x="0" y="6" width="12" height="1.2" fill="#1f3a6b"/>`);
      }
      const d = P(26, 0, 0), o = P(0, 0, 0);
      s += `<g clip-path="url(#${id})"><g>${slide(d[0] - o[0], d[1] - o[1], 2.6)}${cartons}</g></g>`;
      s += box(34, -6, 30, 40, 28, 6, STEEL2);                           // tunnel roof
      s += box(34, 20, 14, 40, 2, 16, GLASS);                            // glass front
      s += box(128, 0, 0, 24, 22, 13, KRAFT);                            // shipper stack
      s += box(128, 0, 13, 24, 22, 13, KRAFT);
      s += plane('top', 128, 0, 26, `<path d="M0 11 H24" stroke="#a37a47" stroke-width="1.2"/>`);
      s += andon(70, -16, 46);
      return s;
    }
  };

  const W = 184, H = 138;
  function svg(kind, cls) {
    const fn = ART[kind] || ART.carton;
    B = [1e9, 1e9, -1e9, -1e9];
    const inner = fn();
    const b = B; B = null;
    const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    const w = b[2] - b[0] + 10, h = b[3] - b[1] + 10;
    const vb = [f(cx - w / 2), f(cy - h / 2), f(w), f(h)].join(' ');
    return `<svg class="art ${cls || ''}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">${inner}</svg>`;
  }

  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="mt-steel" x1="0" x2="1"><stop offset="0" stop-color="#aebbd0"/><stop offset=".35" stop-color="#f3f6fb"/><stop offset=".7" stop-color="#c5d0e0"/><stop offset="1" stop-color="#8291aa"/></linearGradient>
    <linearGradient id="mt-blue" x1="0" x2="1"><stop offset="0" stop-color="#1f4f99"/><stop offset=".4" stop-color="#3d7fe0"/><stop offset="1" stop-color="#1a3f7a"/></linearGradient>
    <linearGradient id="mt-amber" x1="0" x2="1"><stop offset="0" stop-color="#7a4512"/><stop offset=".4" stop-color="#d98a34"/><stop offset="1" stop-color="#6b3c10"/></linearGradient>
    <radialGradient id="mt-glow-g"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".3" stop-color="#3ddc84" stop-opacity=".7"/><stop offset="1" stop-color="#3ddc84" stop-opacity="0"/></radialGradient>
    <radialGradient id="mt-glow-a"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".3" stop-color="#ffb648" stop-opacity=".7"/><stop offset="1" stop-color="#ffb648" stop-opacity="0"/></radialGradient>
    <radialGradient id="mt-glow-r"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".3" stop-color="#ff5c5c" stop-opacity=".7"/><stop offset="1" stop-color="#ff5c5c" stop-opacity="0"/></radialGradient>

  </defs></svg>`;

  window.MACHINE_ART = {
    svg,
    kinds: Object.keys(ART),
    mountDefs() { if (!document.getElementById('mt-steel')) document.body.insertAdjacentHTML('afterbegin', DEFS); }
  };
})();
