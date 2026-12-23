/* Isometric machine illustrations for the lobby Control Tower.
 * Drawn in code (crisp on 4K, tiny file size). Moving parts use SMIL animation,
 * which the page pauses when a machine is not running.
 * MACHINE_ART.svg(kind) → '<svg>…</svg>'   kinds: disp gran tab coat caps blister campak leepack carton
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

  /* Things standing on a turntable. Each one only travels to its neighbour's place and then
   * restarts there, so the loop is seamless and nothing ever crosses the drawing order.
   * item(i) → { svg, parts:[{ svg, z:[from,to] }] }: parts also rise or drop on the way. */
  function carousel(cx, cy, z, r, n, dur, item, dwell, half) {
    const midY = P(cx, cy, z)[1];
    const at = i => { const a = (i / n) * Math.PI * 2 + Math.PI / 4; return P(cx + r * Math.cos(a), cy + r * Math.sin(a), z); };
    const tm = dwell ? 'keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .2 1;0 0 1 1"' : '';
    const vals = (a, b) => `values="${a};${b}${dwell ? ';' + b : ''}" ${tm} dur="${dur}s" repeatCount="indefinite"`;
    return Array.from({ length: n }, (_, i) => i).map(i => {
      const p = at(i), q = at(i + 1), it = item(i);
      const mv = (a, b) => `<animateTransform attributeName="transform" type="translate" ${vals(a, b)}/>`;
      return { y: (p[1] + q[1]) / 2, svg: `<g transform="translate(${f(p[0])} ${f(p[1])})"><g>${mv('0 0', f(q[0] - p[0]) + ' ' + f(q[1] - p[1]))}${it.svg || ''}` +
        (it.parts || []).map(k => `<g transform="translate(0 ${f(-k.z[0])})">${mv('0 ' + f(-k.z[0]), '0 ' + f(-k.z[1]))}${k.svg}</g>`).join('') + '</g></g>' };
    }).filter(o => !half || (half === 'back') === (o.y < midY)).sort((a, b) => a.y - b.y).map(o => o.svg).join('');
  }
  const capsuleArt = (w, h) => ({
    body: `<path d="M${-w / 2} ${-h / 2} V${-w / 2} A${w / 2} ${w / 2} 0 0 0 ${w / 2} ${-w / 2} V${-h / 2} Z" fill="#ffc53d" stroke="#8a5a10" stroke-width=".5"/>`,
    cap: `<path d="M${-w / 2 - .4} ${-h / 2 + 1} V${-h + w / 2} A${w / 2 + .4} ${w / 2 + .4} 0 0 1 ${w / 2 + .4} ${-h + w / 2} V${-h / 2 + 1} Z" fill="#e2483d" stroke="#7a1d16" stroke-width=".5"/><path d="M${-w / 4} ${-h + w / 2} V${-h / 2}" stroke="#fff" stroke-width=".8" opacity=".6" stroke-linecap="round"/>`
  });

  const ART = {
    /* Double cone blender: the vessel tumbles end over end on a horizontal shaft. */
    gran() {
      const cx = 38, cy = 28, cz = 50, R = 25, h1 = 4, H = 39, r2 = 6.5, N = 36, T = 5;
      const frames = Array.from({ length: N + 1 }, (_, k) => {
        const t = k / N * Math.PI * 2 + .15, ax = [0, Math.sin(t), Math.cos(t)], v = [0, Math.cos(t), -Math.sin(t)];
        const pt = (h, r, a) => P(cx + r * Math.cos(a), cy + ax[1] * h + v[1] * r * Math.sin(a), cz + ax[2] * h + v[2] * r * Math.sin(a));
        const mid = Math.atan2(v[1] + v[2], 1);                      // middle of the side facing the viewer
        const ring = (h, r) => Array.from({ length: 24 }, (_, i) => pt(h, r, i / 24 * Math.PI * 2));
        const arc = (h, r) => Array.from({ length: 13 }, (_, i) => pt(h, r, mid + (i / 12 - .5) * Math.PI));
        const all = [].concat(ring(h1, R), ring(-h1, R), ring(H, r2), ring(-H, r2));
        const hullPts = Array.from({ length: 48 }, (_, i) => {
          const a = i / 48 * Math.PI * 2, c = Math.cos(a), d = Math.sin(a);
          return all.reduce((m, q) => q[0] * c + q[1] * d > m[0] * c + m[1] * d ? q : m);
        });
        const face = ax[1] + ax[2];                                    // > 0: the +H end faces the viewer
        const cap = sgn => { const c0 = pt(sgn * H, 0, 0); return ring(sgn * H, r2).map(q => face * sgn > 0 ? q : c0); };
        const lit = Array.from({ length: 5 }, (_, i) => pt(h1, R, mid + (i / 4 * .22 - .3) * Math.PI)).concat(Array.from({ length: 5 }, (_, i) => pt(-h1, R, mid + (-i / 4 * .22 - .08) * Math.PI)));
        return { hull: hullPts, band: arc(h1, R).concat(arc(-h1, R).reverse()), lit, a: cap(1), b: cap(-1) };
      });
      const str = a => 'M' + a.map(q => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z';
      const morph = (key, attrs) => `<path d="${str(frames[0][key])}" ${attrs}><animate attributeName="d" dur="${T}s" repeatCount="indefinite" values="${frames.map(o => str(o[key])).join(';')}"/></path>`;
      let s = pad(-14, 0, 112, 58);
      s += box(-8, 8, 0, 100, 40, 5, STEEL2);                                // base frame
      s += box(-6, 20, 5, 9, 16, 53, STEEL);                                // rear stand
      s += plane('right', 3, cy, cz, `<circle r="6" fill="#5b6a86"/>`);
      s += `<path d="M${f(P(60, cy, cz)[0])} ${f(P(60, cy, cz)[1])} L${f(P(78, cy, cz)[0])} ${f(P(78, cy, cz)[1])}" stroke="#33435f" stroke-width="8"/><path d="M${f(P(60, cy, cz)[0])} ${f(P(60, cy, cz)[1])} L${f(P(78, cy, cz)[0])} ${f(P(78, cy, cz)[1])}" stroke="#97a6be" stroke-width="6.4"/>`;
      s += `<g>` + morph('hull', 'fill="url(#mt-vessel)" stroke="#33435f" stroke-width="1" stroke-linejoin="round"') +
        morph('band', 'fill="#f3f7fc" stroke="#6f7f9b" stroke-width=".9" stroke-linejoin="round"') +
        morph('lit', 'fill="#fff" opacity=".9"') +
        morph('a', 'fill="#ffb648" stroke="#8a5a10" stroke-width="1"') + morph('b', 'fill="#3d7fe0" stroke="#173a75" stroke-width="1"') + `</g>`;
      s += box(76, 22, 5, 9, 12, 53, STEEL);                               // front stand with the drive
      s += plane('right', 85, cy, cz, `<circle r="5.6" fill="#22325a" stroke="#5d6f92" stroke-width=".8"/><g>${spin(T)}<path d="M0 -5 V5 M-5 0 H5" stroke="#ffc53d" stroke-width="1.8"/></g>`);
      s += plane('left', 76, 34, 34, `<g transform="translate(1,0) scale(.4)">${hmi(18, 24)}</g>`);
      s += andon(80, 26, 58);
      return s;
    },
    /* Rotary tablet press: punches ride round the turret, dip at the front to press, and tablets run down the chute. */
    tab() {
      const cx = 32, cy = 32, n = 12, T = .55;
      // height of the upper punch by position: raised at the back, pressing at the front
      const lift = i => 1 + 9 * (1 - Math.pow(Math.max(0, Math.cos((i / n) * Math.PI * 2)), 1.4));
      let s = pad(-8, -8, 104, 80);
      s += box(0, 0, 0, 64, 64, 24, STEEL);
      s += plane('left', 0, 64, 24, `<g transform="translate(6,5)">${hmi(20, 13)}</g><rect x="34" y="5" width="24" height="14" rx="1.5" fill="#97a6be"/>`);
      s += box(0, 0, 24, 5, 5, 54, STEEL2) + box(59, 0, 24, 5, 5, 54, STEEL2) + box(0, 59, 24, 5, 5, 54, STEEL2);
      s += cyl(cx, cy, 24, 19, 9, 'url(#mt-steel)', '#8291aa');              // lower turret
      s += cyl(cx, cy, 33, 27, 6, 'url(#mt-steel)', '#dfe7f2');              // die table
      s += plane('top', cx, cy, 39, `<g>${spin(T * n)}${Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return `<circle cx="${f(Math.cos(a) * 22)}" cy="${f(Math.sin(a) * 22)}" r="3.3" fill="#26324b"/><circle cx="${f(Math.cos(a) * 22)}" cy="${f(Math.sin(a) * 22)}" r="2.2" fill="#fff"/>`; }).join('')}</g><circle r="15" fill="#aebbd0"/>`);
      const punch = i => ({ parts: [{ z: [lift(i), lift(i + 1)],
        svg: `<rect x="-2" y="-27" width="4" height="20" rx=".6" fill="#8fa0ba" stroke="#33435f" stroke-width=".6"/><rect x="-3" y="-8" width="6" height="7.5" rx="1" fill="#ffb648" stroke="#8a5a10" stroke-width=".6"/>` }] });
      s += carousel(cx, cy, 39, 22, n, T, punch, false, 'back') + cyl(cx, cy, 39, 12, 30, 'url(#mt-steel)', '#c5d0e0') + carousel(cx, cy, 39, 22, n, T, punch, false, 'front');
      s += cyl(cx, cy, 66, 27, 7, 'url(#mt-steel)', '#dfe7f2');              // upper cam
      s += box(0, 0, 76, 64, 64, 8, STEEL);                                  // roof
      s += plane('left', 0, 64, 84, `<rect x="5" y="2.4" width="54" height="3.2" rx="1.4" class="hmi"/>`);
      s += cyl(cx, cy, 84, 7, 6, 'url(#mt-steel)', '#dfe7f2') + cyl(cx, cy, 90, 13, 8, 'url(#mt-steel)', '#f3e2c4'); // powder hopper
      // tablets leave the die table, down the chute, into the drum
      const c1 = P(58, 36, 36), c2 = P(80, 36, 17);
      s += `<path d="M${f(c1[0])} ${f(c1[1])} L${f(c2[0])} ${f(c2[1])}" stroke="#5b6a86" stroke-width="9" stroke-linecap="round"/><path d="M${f(c1[0])} ${f(c1[1])} L${f(c2[0])} ${f(c2[1])}" stroke="#cbd6e6" stroke-width="6" stroke-linecap="round"/>`;
      s += cyl(84, 38, 0, 11, 15, 'url(#mt-blue)', '#5b95ea') + plane('top', 84, 38, 15, `<circle r="8.6" fill="#1a3f7a"/>${[[-4, -2], [2, -4], [4, 2], [-1, 3], [-5, 4], [0, -1]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#fff" stroke="#97a6be" stroke-width=".5"/>`).join('')}`);
      const e = P(84, 38, 15);
      s += [0, 1, 2, 3].map(i => `<g transform="translate(${f(c1[0])} ${f(c1[1] - 1)})"><g><animateTransform attributeName="transform" type="translate" values="0 0;${f(c2[0] - c1[0])} ${f(c2[1] - c1[1])};${f(e[0] - c1[0])} ${f(e[1] - c1[1])}" keyTimes="0;.75;1" dur="1.1s" begin="${f(-i * .275 * 10) / 10}s" repeatCount="indefinite"/><ellipse rx="3.1" ry="2.1" fill="#fff" stroke="#7f8da6" stroke-width=".6"/></g></g>`).join('');
      s += andon(60, 4, 84);
      return s;
    },
    /* Coating pan, door open: the pan turns, tablets climb and roll back down, three guns spray them. */
    coat() {
      const id = 'mc' + (++uid), rnd = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
      let s = pad(-8, -8, 108, 48);
      s += cyl(20, 12, 90, 7, 12, 'url(#mt-steel)', '#5b6a86');               // exhaust duct
      s += box(0, 0, 0, 92, 32, 90, STEEL);
      s += box(48, 6, 90, 28, 18, 6, STEEL2);
      // tablets fill a disc; only the part inside the bed shows
      const tabs = [];
      for (let k = 0, i = 0; k < 5; k++) { const r = 29 - k * 5.2, n = Math.floor(r * 1.08); for (let j = 0; j < n; j++, i++) { const a = (j + rnd(i) * .35) / n * Math.PI * 2; tabs.push(`<ellipse cx="${f(Math.cos(a) * r)}" cy="${f(Math.sin(a) * r)}" rx="2.9" ry="2.1" transform="rotate(${f(rnd(i + 90) * 180)} ${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)})" fill="${['#ff9f8f', '#ffd9d1', '#ff8674'][i % 3]}" stroke="#a8483a" stroke-width=".4"/>`); } }
      const roll = Array.from({ length: 12 }, (_, i) => `<ellipse cx="${-42 + i * 7}" cy="${i % 2 ? .6 : -.8}" rx="3.1" ry="2.2" fill="${i % 2 ? '#ffe9e4' : '#ff9f8f'}" stroke="#a8483a" stroke-width=".45"/>`).join('');
      const gun = (x, y, i) => `<g transform="translate(${x} ${y})"><path d="M-1 3 L-8 17 H8 L1 3 Z" fill="#8fd3ff" opacity=".5"><animate attributeName="opacity" values=".25;.65;.25" dur=".5s" begin="${-i * .17}s" repeatCount="indefinite"/></path>` +
        `<g stroke="#eaf7ff" stroke-width="1.3" stroke-dasharray="2.4 3" stroke-linecap="round">${[-5, 0, 5].map(d => `<path d="M${d * .15} 4 L${d} 17"><animate attributeName="stroke-dashoffset" from="5.4" to="0" dur=".28s" repeatCount="indefinite"/></path>`).join('')}</g>` +
        `<rect x="-2.6" y="-4" width="5.2" height="7" rx="1" fill="#3d7fe0" stroke="#173a75" stroke-width=".6"/></g>`;
      s += plane('left', 46, 32, 45, `<g transform="scale(1.24)"><defs><clipPath id="${id}p"><circle r="30"/></clipPath><clipPath id="${id}b"><path d="M-40 -6 Q-6 6 32 19 V40 H-40 Z"/></clipPath></defs>` +
        `<circle r="35" fill="#8291aa"/><circle r="33.6" fill="#eef3fa" stroke="#5d6f92" stroke-width=".8"/><circle r="30" fill="#14203c"/>` +
        `<g clip-path="url(#${id}p)"><g>${spin(7)}${Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return [27, 22].map(r => `<circle cx="${f(Math.cos(a) * r)}" cy="${f(Math.sin(a) * r)}" r="1.1" fill="#5f7399"/>`).join(''); }).join('')}${[0, 120, 240].map(a => `<path d="M0 -30 L4 -21 L-3 -23 Z" transform="rotate(${a})" fill="#97a6be"/>`).join('')}</g>` +
        `<g clip-path="url(#${id}b)"><rect x="-32" y="-12" width="64" height="44" fill="#c4584a"/><g>${spin(7)}${tabs.join('')}</g></g>` +
        `<g transform="translate(-4 6) rotate(19)"><g>${slide(14, 0, .8)}${roll}</g></g>` +
        `<path d="M-30 -21 L26 -9" stroke="#c5d0e0" stroke-width="3" stroke-linecap="round"/>${gun(-14, -14, 0)}${gun(1, -11, 1)}${gun(16, -7.6, 2)}</g>` +
        `<circle r="30" fill="none" stroke="#5d6f92" stroke-width="1.6"/><path d="M-22 -19 A29 29 0 0 1 -4 -28.6" stroke="#fff" stroke-width="2" opacity=".35" fill="none" stroke-linecap="round"/></g>`);
      s += plane('right', 92, 32, 90, `<g transform="translate(7,10)">${hmi(18, 14)}</g><g fill="#7d8ba3">${[0, 1, 2, 3, 4].map(i => `<rect x="7" y="${52 + i * 6}" width="18" height="3" rx="1"/>`).join('')}</g>`);
      s += andon(86, 5, 90);
      return s;
    },
    /* Capsule filler: on the indexing table each capsule opens, takes powder, closes, and leaves by the chute. */
    caps() {
      const cx = 36, cy = 38, n = 10, T = 1.5, c = capsuleArt(8, 15), Z = 33;
      // gap between cap and body by position (0 = front): open on the left side, where the powder drops
      const gap = i => [0, 5, 12, 13, 9, 2, 0, 0, 0, 0][((i % n) + n) % n];
      const slot = (i, z) => { const a = i / n * Math.PI * 2 + Math.PI / 4; return P(cx + 24 * Math.cos(a), cy + 24 * Math.sin(a), z); };
      let s = pad(-8, -8, 108, 86);
      s += box(0, 0, 0, 72, 70, 26, STEEL);
      s += plane('left', 0, 70, 26, `<g transform="translate(6,6)">${hmi(20, 13)}</g><rect x="36" y="6" width="28" height="15" rx="1.5" fill="#97a6be"/>`);
      s += box(0, 0, 26, 72, 8, 46, NAVY);                                    // back panel
      s += cyl(58, 14, 72, 9, 6, 'url(#mt-steel)', '#dfe7f2') + cyl(58, 14, 78, 13, 8, 'url(#mt-steel)', '#8a2a22'); // empty capsule hopper
      s += cyl(cx, cy, 26, 32, 7, 'url(#mt-steel)', '#dfe7f2');               // indexing table
      s += plane('top', cx, cy, Z, `<circle r="29.5" fill="none" stroke="#8291aa" stroke-width="1"/><circle r="16" fill="#aebbd0"/>`);
      s += carousel(cx, cy, Z, 24, n, T, i => ({ svg: `<ellipse rx="5.6" ry="3.2" fill="#26324b"/>` }), true);
      const caps = i => ({ svg: c.body, parts: [{ svg: c.cap, z: [gap(i), gap(i + 1)] }] });
      s += carousel(cx, cy, Z, 24, n, T, caps, true, 'back') + cyl(cx, cy, Z, 9, 36, 'url(#mt-steel)', '#c5d0e0');
      const front = carousel(cx, cy, Z, 24, n, T, caps, true, 'front');
      // powder dosing over the open bodies
      const q = slot(3, Z), top = slot(3, Z + 46);
      s += `<path d="M${f(q[0])} ${f(top[1] + 12)} V${f(q[1] - 7)}" stroke="#fff3d6" stroke-width="3.4" stroke-dasharray="4 2.6"><animate attributeName="stroke-dashoffset" from="6.6" to="0" dur=".3s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.48;.54;.94;1" dur="${T}s" repeatCount="indefinite"/></path>`;
      const da = 3 / n * Math.PI * 2 + Math.PI / 4, dx = cx + 24 * Math.cos(da), dy = cy + 24 * Math.sin(da);
      const h0 = P(cx, cy, Z + 34), h2 = P(dx, dy, Z + 41);
      s += `<path d="M${f(h0[0])} ${f(h0[1])} L${f(h2[0])} ${f(h2[1])}" stroke="#33435f" stroke-width="6"/><path d="M${f(h0[0])} ${f(h0[1])} L${f(h2[0])} ${f(h2[1])}" stroke="#aebbd0" stroke-width="4.6"/>`;
      s += cyl(dx, dy, Z + 32, 3.4, 6, '#97a6be', '#c5d0e0') + cyl(dx, dy, Z + 38, 10, 10, 'url(#mt-steel)', '#f3e2c4');
      s += front + box(72, 34, 14, 14, 10, 3, STEEL2);
      s += cyl(92, 40, 0, 11, 16, 'url(#mt-blue)', '#5b95ea');
      const lie = `<rect x="-6" y="-2.8" width="7" height="5.6" rx="2.8" fill="#ffc53d" stroke="#8a5a10" stroke-width=".5"/><rect x="-.6" y="-3.1" width="6.8" height="6.2" rx="3.1" fill="#e2483d" stroke="#7a1d16" stroke-width=".5"/>`;
      const e = P(92, 40, 16), a = P(70, 39, 27);
      s += `<g transform="translate(${f(e[0])} ${f(e[1])})"><ellipse rx="11" ry="6.2" fill="#1a3f7a"/><g transform="translate(-4 -1) rotate(20) scale(.8)">${lie}</g><g transform="translate(4 -1) rotate(-30) scale(.8)">${lie}</g><g transform="translate(0 2.4) rotate(5) scale(.8)">${lie}</g></g>`;
      s += [0, 1].map(i => `<g transform="translate(${f(a[0])} ${f(a[1])})"><g><animateTransform attributeName="transform" type="translate" values="0 0;${f((e[0] - a[0]) * .7)} ${f((e[1] - a[1]) * .45)};${f(e[0] - a[0])} ${f(e[1] - a[1])}" dur="${T}s" begin="${-i * T / 2}s" repeatCount="indefinite"/><g transform="rotate(${25 + i * 30})">${lie}</g></g></g>`).join('');
      s += andon(68, 3, 72);
      return s;
    },
    /* Blister line: film reel → forming → filling → sealing with foil → cutting → finished blisters.
     * The web advances one pack, stops, and the stations press, as on the real machine. */
    blister() {
      const id = 'mc' + (++uid), T = 2.2, PITCH = 20, TOP = 20;
      const step = (dx, dy) => `<animateTransform attributeName="transform" type="translate" values="0 0;${f(dx)} ${f(dy)};${f(dx)} ${f(dy)}" keyTimes="0;.45;1" calcMode="spline" keySplines=".4 0 .2 1;0 0 1 1" dur="${T}s" repeatCount="indefinite"/>`;
      const press = d => `<animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 ${d};0 ${d};0 0" keyTimes="0;.47;.6;.82;1" dur="${T}s" repeatCount="indefinite"/>`;
      const turn = a => `<animateTransform attributeName="transform" type="rotate" values="0;${a};${a}" keyTimes="0;.45;1" calcMode="spline" keySplines=".4 0 .2 1;0 0 1 1" dur="${T}s" repeatCount="indefinite"/>`;
      // one pack = 2 columns × 3 pockets
      const pack = (x, kind) => {
        let q = '';
        for (let c = 0; c < 2; c++) for (let r = 0; r < 3; r++) {
          const px = x + 2 + c * 8.6, py = 13 + r * 7;
          if (kind === 'foil') q += `<rect x="${px}" y="${py}" width="7" height="4.6" rx="2.3" fill="#f7f9fc" stroke="#7f8da6" stroke-width=".7"/>`;
          else {
            q += `<rect x="${px}" y="${py}" width="7" height="4.6" rx="2.3" fill="#6fa9e6" stroke="#fff" stroke-width=".6"/>`;
            if (kind === 'full') q += `<rect x="${px + .9}" y="${py + .8}" width="2.8" height="3" rx="1.4" fill="#ffc53d"/><rect x="${px + 3}" y="${py + .8}" width="3.1" height="3" rx="1.4" fill="#e2483d"/>`;
          }
        }
        return q + `<path d="M${x} 10 V34" stroke="${kind === 'foil' ? '#8b99b1' : '#e8f3ff'}" stroke-width=".7" stroke-dasharray="1.6 1.2"/>`;
      };
      const web = (x0, x1, kind, fill) => {
        const c = id + kind;
        let q = `<clipPath id="${c}"><rect x="${x0}" y="10" width="${x1 - x0}" height="24"/></clipPath><rect x="${x0}" y="10" width="${x1 - x0}" height="24" fill="${fill}"/><g clip-path="url(#${c})"><g>${step(PITCH, 0)}`;
        for (let x = Math.floor(x0 / PITCH) * PITCH - PITCH; x < x1; x += PITCH) q += pack(x, kind);
        return q + '</g></g>';
      };
      // a roll of film lying across the web, seen from its front face
      const reel = (x, z, r, side, face, spoke, a) => {
        let q = '';
        for (let y = 11; y <= 29; y += 3) q += plane('left', x, y, z, `<circle r="${r}" fill="${side}"/>`);
        return q + plane('left', x, 31, z, `<circle r="${r}" fill="${face}" stroke="#5d6f92" stroke-width=".8"/><circle r="${r * .72}" fill="none" stroke="${spoke}" stroke-width=".8" opacity=".7"/>` +
          `<g>${turn(a)}<path d="M0 ${-r * .9} V${r * .9} M${-r * .9} 0 H${r * .9}" stroke="${spoke}" stroke-width="2.2"/></g><circle r="${r * .26}" fill="#22325a"/>`);
      };
      const station = (x, w, h, c) => box(x, 7, TOP, 3, 3, h + 8, STEEL2) + box(x + w - 3, 7, TOP, 3, 3, h + 8, STEEL2) +
        `<g>${press(h - 3)}${box(x, 8, TOP + h, w, 27, 5, c)}</g>`;

      let s = pad(-10, -6, 152, 54);
      s += box(0, 0, 0, 116, 40, TOP, STEEL);
      s += plane('left', 0, 40, TOP, `<g transform="translate(6,4)">${hmi(18, 12)}</g><g fill="#97a6be">${[0, 1, 2].map(i => `<rect x="${32 + i * 27}" y="4" width="23" height="12" rx="1.2"/>`).join('')}</g><g fill="#5b6a86">${[0, 1, 2].map(i => `<rect x="${51 + i * 27}" y="8" width="1.6" height="4"/>`).join('')}</g>`);
      s += box(20, 0, TOP, 92, 6, 30, NAVY);                             // back panel that carries the stations
      s += plane('top', 0, 0, TOP, `<rect x="4" y="8" width="112" height="28" fill="#5b6a86"/>` +
        web(8, 34, 'empty', '#b9dbfa') + web(34, 66, 'full', '#b9dbfa') + web(66, 114, 'foil', '#c9d2df'));
      s += reel(10, TOP + 17, 15, '#8fc1f0', '#cfe6fb', '#3d7fe0', 90);   // forming film
      s += station(28, 14, 11, { t: '#ffb648', l: '#e2912a', r: '#b96f16' }); // forming, heated
      s += cyl(52, 14, TOP + 18, 6, 9, 'url(#mt-steel)', '#ffc53d');      // product hopper
      const a = P(52, 22, TOP + 16), b = P(52, 22, TOP + 1);
      s += [0, 1, 2].map(i => `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 ${f(b[1] - a[1])}" dur=".7s" begin="${f(i * .23)}s" repeatCount="indefinite"/><rect x="${f(a[0] - 4 + i * 3)}" y="${f(a[1])}" width="2.4" height="4.4" rx="1.2" fill="${i % 2 ? '#e2483d' : '#ffc53d'}"/></g>`).join('');
      s += station(66, 18, 11, { t: '#ff7a6b', l: '#d94c3f', r: '#a93329' }); // sealing, hot plate
      s += reel(75, TOP + 40, 11, '#aeb9ca', '#eef2f7', '#7f8da6', 120);  // lidding foil
      s += station(98, 12, 9, STEEL);                                    // cutting
      // finished blisters leave on the outfeed belt
      s += box(118, 6, 0, 24, 32, 11, BELT);
      const d = P(PITCH + 4, 0, 0), o = P(0, 0, 0);
      const card = x => box(x, 10, 11, 17, 24, 1.6, { t: '#dfe6ef', l: '#aebbd0', r: '#8291aa' }) +
        plane('top', x, 0, 12.6, [0, 1].map(c => [0, 1, 2].map(r => `<rect x="${1.4 + c * 7.6}" y="${12.4 + r * 7}" width="6.6" height="4.8" rx="2.4" fill="#f7f9fc" stroke="#7f8da6" stroke-width=".7"/>`).join('')).join(''));
      s += `<defs>${clipX(id + 'o', 117, 142, 4, 38, 11, 30)}</defs><g clip-path="url(#${id}o)"><g>${step(d[0] - o[0], d[1] - o[1])}${card(97)}${card(121)}</g></g>`;
      s += andon(108, 3, TOP + 30);
      return s;
    },
    /* Dispensing booth: material drops from the hopper into a drum on the floor scale. */
    disp() {
      let s = pad(-8, -8, 112, 70);
      s += box(0, 0, 0, 80, 8, 66, STEEL);                                // back wall
      s += plane('left', 0, 8, 66, `<g fill="#aebbd0">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${6 + i * 12}" y="10" width="9" height="34" rx="1"/>`).join('')}</g>`);
      s += cyl(16, 22, 0, 9, 22, 'url(#mt-blue)', '#5b95ea');             // raw material drums
      s += cyl(12, 44, 0, 8, 16, 'url(#mt-blue)', '#5b95ea');
      s += box(30, 14, 0, 36, 36, 5, { t: '#5b6a86', l: '#aebbd0', r: '#8291aa' }); // floor scale
      s += plane('top', 30, 14, 5, `<rect x="2.5" y="2.5" width="31" height="31" fill="none" stroke="#e6bd57" stroke-width="1.2"/>`);
      s += cyl(48, 32, 5, 12.5, 20, 'url(#mt-steel)', '#26324b');         // drum being filled
      s += plane('top', 48, 32, 24, `<ellipse rx="10.5" ry="10.5" fill="#f3e2c4"><animate attributeName="rx" values="4;10.5;10.5" keyTimes="0;.85;1" dur="5s" repeatCount="indefinite"/><animate attributeName="ry" values="4;10.5;10.5" keyTimes="0;.85;1" dur="5s" repeatCount="indefinite"/></ellipse>`);
      s += box(0, 0, 66, 80, 20, 9, STEEL);                                // laminar flow hood
      s += plane('left', 0, 20, 75, `<rect x="5" y="2.6" width="70" height="3.6" rx="1.4" class="hmi"/>`);
      const a = P(48, 32, 50), b = P(48, 32, 26);
      s += `<path d="M${f(a[0])} ${f(a[1])} V${f(b[1])}" stroke="#f6e7cc" stroke-width="4" stroke-linecap="round" stroke-dasharray="5 3.5"><animate attributeName="stroke-dashoffset" from="8.5" to="0" dur=".45s" repeatCount="indefinite"/></path>`;
      s += cyl(48, 32, 49, 4, 5, '#97a6be', '#c5d0e0');                    // spout
      s += cyl(48, 32, 54, 11, 9, 'url(#mt-steel)', '#eef3fa');            // hopper
      s += box(86, 34, 0, 4, 4, 30, STEEL2);                               // weight display on a post
      s += plane('left', 75, 38, 46, `<rect width="26" height="17" rx="2" fill="#0d1d3d" stroke="#aebbd0" stroke-width="1"/><rect class="hmi" x="2.4" y="2.4" width="21.2" height="7.2" rx="1"/><rect x="2.4" y="11.6" width="21.2" height="2.8" rx="1.4" fill="#2a3a5e"/><rect x="2.4" y="11.6" width="16" height="2.8" rx="1.4" fill="#ffc53d"><animate attributeName="width" values="2;21.2;21.2" keyTimes="0;.85;1" dur="5s" repeatCount="indefinite"/></rect>`);
      s += andon(74, 6, 75);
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
    leepack() { return ART.campak(); },                               // shown the same as CAMPAK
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
    <linearGradient id="mt-vessel" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#8fa0ba"/><stop offset=".3" stop-color="#e4ebf5"/><stop offset=".65" stop-color="#aebbd0"/><stop offset="1" stop-color="#6b7b98"/></linearGradient>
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
