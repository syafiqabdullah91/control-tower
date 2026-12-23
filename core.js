/* Shared logic for the lobby Control Tower (TV page and mobile page):
 * time helpers, data loading (live feed → cache → demo), and the words/numbers each card shows.
 */
window.LOBBY = (function () {
  const CFG = window.LOBBY_CONFIG;
  const Q = new URLSearchParams(location.search);
  const OFFSET = (+Q.get('offset') || 0) * 60000;          // ?offset=minutes (testing only)
  const now = () => Date.now() + OFFSET;
  const KL = 8 * 3600e3;                                   // Malaysia: UTC+8, no DST
  const pad = n => String(n).padStart(2, '0');
  const kl = ms => { const d = new Date(ms + KL); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), H: d.getUTCHours(), M: d.getUTCMinutes(), S: d.getUTCSeconds(), wd: d.getUTCDay() }; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => Number(n || 0).toLocaleString('en-MY');

  const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
  const BLN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
  const HIJRI = ['Muharram', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jamadilawal', 'Jamadilakhir', 'Rejab', 'Syaaban', 'Ramadan', 'Syawal', 'Zulkaedah', 'Zulhijjah'];

  function time(ms, plain) {
    const t = kl(ms);
    if (CFG.USE_24H) return `${pad(t.H)}:${pad(t.M)}`;
    const h = t.H % 12 || 12, ap = t.H < 12 ? 'AM' : 'PM';
    return plain ? `${h}:${pad(t.M)} ${ap}` : `${h}:${pad(t.M)}<small>${ap}</small>`;
  }
  function dayLabel(ms) {
    const t = kl(ms), n = kl(now());
    const same = (a, b) => a.y === b.y && a.m === b.m && a.d === b.d;
    if (same(t, n)) return 'hari ini';
    if (same(t, kl(now() - 864e5))) return 'semalam';
    if (same(t, kl(now() + 864e5))) return 'esok';
    return `${t.d} ${BLN[t.m - 1]}`;
  }
  const when = ms => `${time(ms, true)}${dayLabel(ms) === 'hari ini' ? '' : ', ' + dayLabel(ms)}`;
  function dur(ms) {
    const m = Math.max(0, Math.round(ms / 60000));
    if (m < 60) return `${m} min`;
    const h = Math.floor(m / 60), r = m % 60;
    if (h >= 48) return `${Math.round(h / 24)} hari`;
    return r ? `${h}j ${r}m` : `${h} jam`;
  }
  function shiftNow(ms) {
    const t = kl(ms), mins = t.H * 60 + t.M;
    const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
    return CFG.SHIFTS.find(s => { const a = toMin(s.from), b = toMin(s.to); return a < b ? mins >= a && mins < b : mins >= a || mins < b; }) || null;
  }

  /* ---------------- Hijri date: JAKIM (waktusolat.app) → browser calendar ---------------- */
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  let hijriMap = {};
  async function loadHijri() {
    const t = kl(now()), key = `hj_${CFG.ZONE}_${t.y}-${pad(t.m)}`;
    let j = store.get(key);
    if (!j) {
      try {
        const r = await fetchT(`https://api.waktusolat.app/v2/solat/${CFG.ZONE}?year=${t.y}&month=${t.m}`, 10000);
        const d = await r.json();
        if (d && Array.isArray(d.prayers)) { j = {}; d.prayers.forEach(p => { if (p.day && p.hijri) j[p.day] = p.hijri; }); store.set(key, j); }
      } catch (e) { }
    }
    if (j) hijriMap[`${t.y}-${t.m}`] = j;
  }
  function hijri(ms) {
    const t = kl(ms), j = hijriMap[`${t.y}-${t.m}`];
    if (j && j[t.d] && !CFG.HIJRI_OFFSET) { const [hy, hm, hd] = j[t.d].split('-').map(Number); return `${hd} ${HIJRI[hm - 1]} ${hy}H`; }
    try {
      const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' })
        .formatToParts(new Date(ms + (CFG.HIJRI_OFFSET || 0) * 864e5));
      const g = k => +((parts.find(p => p.type === k) || {}).value || '').replace(/\D/g, '');
      if (g('month')) return `${g('day')} ${HIJRI[g('month') - 1]} ${g('year')}H`;
    } catch (e) { }
    return '';
  }

  /* ---------------- data ---------------- */
  function fetchT(url, ms) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    return fetch(url, { signal: c.signal, cache: 'no-store' }).finally(() => clearTimeout(t));
  }
  function jsonp(url, ms) {
    return new Promise((res, rej) => {
      const cb = '__lobby' + Date.now(), s = document.createElement('script');
      const done = () => { delete window[cb]; s.remove(); clearTimeout(t); };
      const t = setTimeout(() => { done(); rej(new Error('timeout')); }, ms);
      window[cb] = d => { done(); res(d); };
      s.onerror = () => { done(); rej(new Error('jsonp')); };
      s.src = url + '&callback=' + cb; document.head.appendChild(s);
    });
  }
  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  const valid = d => d && Array.isArray(d.machines) && d.machines.length && !d.error;

  async function demoData() {
    if (!window.ctBuildLobby) await loadScript('../lobby-demo/engine.js');
    if (!window.DEMO_ROWS) await loadScript('../lobby-demo/demo-rows.js');
    const routes = ctDefaultRoutes(), events = ctParseRows(window.DEMO_ROWS, 'v3', routes);
    let t = now(), st = ctBuildState(events, routes, t, CT_SETTINGS_DEFAULT);
    if (st.lastEventTs && t - st.lastEventTs > 24 * 3600e3) { t = st.lastEventTs + 6 * 3600e3; st = ctBuildState(events, routes, t, CT_SETTINGS_DEFAULT); }
    return ctBuildLobby(st, {});
  }

  /** → { data, mode: 'live' | 'cache' | 'demo' | 'none', fetchedAt, error } */
  async function load() {
    const useDemo = !CFG.FEED_URL || Q.get('demo');
    if (useDemo) {
      try { const d = await demoData(); return { data: d, mode: 'demo', fetchedAt: now() }; }
      catch (e) { return { data: null, mode: 'none', error: 'Feed belum disambung. Isi FEED_URL dalam config.js.' }; }
    }
    const url = `${CFG.FEED_URL}${CFG.FEED_URL.includes('?') ? '&' : '?'}feed=lobby&key=${encodeURIComponent(CFG.FEED_KEY)}`;
    let d = null, err = '';
    try { const r = await fetchT(url, 25000); d = await r.json(); } catch (e) { err = 'fetch'; }
    if (!valid(d) && !(d && d.error)) { try { d = await jsonp(url, 25000); } catch (e) { err = 'network'; } }
    if (valid(d)) { store.set('lobby_last', { data: d, at: now() }); return { data: d, mode: 'live', fetchedAt: now() }; }
    if (d && d.error) err = d.error;
    const c = store.get('lobby_last');
    if (c && valid(c.data)) return { data: c.data, mode: 'cache', fetchedAt: c.at, error: err || 'network' };
    return { data: null, mode: 'none', error: err || 'network' };
  }

  /* ---------------- words on each card ---------------- */
  const STATUS = {
    run: { bm: 'BERJALAN', en: 'Running' },
    down: { bm: 'HENTI', en: 'Stopped' },
    check: { bm: 'SEMAK', en: 'Needs update' },
    done: { bm: 'SIAP', en: 'Completed' },
    idle: { bm: 'TIADA OPERASI', en: 'Idle' }
  };
  const ICON = {
    run: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    down: '<svg viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11" rx="1.5" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M12 3.5 22 20.5H2z" fill="currentColor"/><path d="M12 9.5v5M12 17.2v.3" stroke="#1a1306" stroke-width="2.4" stroke-linecap="round"/></svg>',
    done: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    idle: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-dasharray="3.2 3"/></svg>'
  };

  function unitWord(j) {
    const u = j.lastUnit || j.current || '';
    const w = u.split(' ')[0];
    return w || 'Unit';
  }

  /** Short downtime reason: drops the "e.g., …" examples from the V3 drop-down text. */
  const reason = d => String(d || '').replace(/\s*(e\.g\.,?|\().*$/i, '').trim();

  /** Everything a machine card shows, as plain values. */
  function card(m, t) {
    const j = m.jobs[0] || null;
    const c = {
      id: m.id, group: m.group, status: m.status, s: STATUS[m.status], icon: ICON[m.status],
      en: m.en, bm: m.bm, model: m.model, art: m.art,
      product: '', batch: '', step: '', progress: null, progLabel: '', right: '', rightTone: '', note: '', noteTone: '',
      more: '', eta: null
    };
    const multiStep = m.id === 'disp' || m.id === 'gran' || m.id === 'caps';
    if (m.jobs.length > 1) {
      const extra = m.jobs.slice(1);
      c.more = extra.every(x => x.batch === m.jobs[0].batch) ? '+ ' + extra.map(x => x.process).join(', ') : `+${extra.length} batch`;
    }
    if (j) {
      c.product = j.product; c.batch = j.batch; c.step = multiStep ? j.process : '';
      if (j.total) { c.progress = Math.min(1, j.units / j.total); c.progLabel = `${unitWord(j)} ${j.units}/${j.total}`; }
      else if (j.eta && j.start) { c.progress = Math.max(0, Math.min(1, (t - j.start) / (j.eta - j.start))); c.progLabel = j.qty ? `Qty ${num(j.qty)}` : `Mula ${when(j.start)}`; }
      else if (j.qty) c.progLabel = `Qty ${num(j.qty)}`;
      else if (j.units) c.progLabel = `${j.units} ${unitWord(j).toLowerCase()} siap`;
      if (j.current && j.total) c.progLabel += ` · ${j.current}`;
    }
    if (m.status === 'run') {
      if (j.eta && j.over) { c.right = `Lewat ${dur(t - j.eta)}`; c.rightTone = 'warn'; }
      else if (j.eta) { c.right = `Siap ~${when(j.eta)}`; c.eta = j.eta; }
      else if (j.start) c.right = `Mula ${when(j.start)}`;
      if (j.downtime) { c.note = ['Downtime' + (j.downtime.minutes ? ' ' + dur(j.downtime.minutes * 60000) : ''), reason(j.downtime.desc)].filter(Boolean).join(' · '); c.noteTone = 'warn'; }
    } else if (m.status === 'down') {
      const st = j.stop || {};
      c.progLabel = st.since ? `Sejak ${when(st.since)}` : (st.shiftTs ? `Sejak syif ${when(st.shiftTs)}` : 'Masa belum diisi');
      if (st.since) { c.right = dur(t - st.since); c.rightTone = 'bad'; }
      c.note = reason(st.desc) || (st.kind === 'pause' ? 'Dijeda · sebab belum direkod' : 'Downtime · sebab belum direkod');
      c.noteTone = 'bad';
    } else if (m.status === 'check') {
      c.right = j.lastTs ? `Tiada kemas kini ${dur(t - j.lastTs)}` : 'Tiada kemas kini';
      c.rightTone = 'warn';
      c.note = 'Penyelia sila kemas kini tracker'; c.noteTone = 'warn';
    } else if (m.status === 'done') {
      const d = m.lastDone;
      c.product = d.product; c.batch = d.batch; c.step = multiStep ? d.process : '';
      c.progress = 1; c.progLabel = d.output ? `${num(d.output)} OC` : 'Proses selesai';
      c.right = `Siap ${when(d.at)}`;
    } else {
      if (m.next) {
        c.idleHead = 'Seterusnya';
        c.product = m.next.product; c.batch = m.next.batch;
        c.right = m.next.readiness === 'ready' ? 'Sedia dimulakan' : 'Menunggu proses sebelum';
      } else if (m.lastDone) {
        c.idleHead = 'Terakhir';
        c.product = m.lastDone.product; c.batch = m.lastDone.batch;
        c.right = `Siap ${when(m.lastDone.at)}`;
      } else c.idleHead = 'Tiada batch';
    }
    return c;
  }


  /* ---------------- card DOM (shared by TV and mobile) ---------------- */
  const prevStatus = {};
  function cardShell(m) {
    const el = document.createElement('article');
    el.className = 'mc'; el.id = 'm-' + m.id;
    el.innerHTML = `<div class="band"></div><div class="mc-h"><div class="mc-t"><h3></h3><p></p></div><div class="hd"><span class="more" hidden></span><span class="model" hidden></span></div></div>
      <div class="mc-art" data-art="${esc(m.art)}">${MACHINE_ART.svg(m.art)}</div><div class="mc-i"></div><div class="note" hidden></div><div class="mc-f"></div>`;
    return el;
  }
  function paintCard(el, m, t) {
    if (!el) return;
    const c = card(m, t), cls = 'mc st-' + c.status;
    if (el.className.replace(' flash', '') !== cls) {
      const changed = prevStatus[m.id] && prevStatus[m.id] !== c.status;
      el.className = cls + (changed ? ' flash' : '');
      if (changed) setTimeout(() => el.classList.remove('flash'), 3400);
    }
    prevStatus[m.id] = c.status;
    el.setAttribute('aria-label', `${c.en}: ${c.s.en}${c.batch ? ', batch ' + c.batch : ''}`);
    el.querySelector('h3').textContent = c.en;
    el.querySelector('.mc-t p').textContent = c.bm !== c.en ? c.bm : (c.model ? 'Mesin ' + c.model : '');
    el.querySelector('.band').innerHTML = `${c.icon}<b>${c.s.bm}</b><small>${c.s.en}</small>`;
    const mo = el.querySelector('.model'); mo.hidden = !c.model; mo.textContent = c.model;
    const more = el.querySelector('.more'); more.hidden = !c.more; more.textContent = c.more;
    const note = el.querySelector('.note'); note.hidden = !c.note; note.textContent = c.note; note.className = 'note ' + c.noteTone;
    const box = el.querySelector('.mc-art');       // a shared card changes drawing with the machine in use
    if (box.dataset.art !== m.art) { box.dataset.art = m.art; box.innerHTML = MACHINE_ART.svg(m.art); }
    const svg = el.querySelector('svg.art');
    try { if (c.status === 'run') svg.unpauseAnimations(); else svg.pauseAnimations(); } catch (e) { }
    const barCls = c.progress !== null ? '' : (c.status === 'run' ? 'indet' : 'none');
    el.querySelector('.mc-i').innerHTML =
      (c.status === 'idle' ? `<div class="ih">${esc(c.idleHead)}</div>` : `<div class="pr"><span class="pn">${esc(c.product)}</span></div>`) +
      `<div class="bn num">${esc(c.batch || '—')}${c.status === 'idle' && c.product ? `<small>${esc(c.product)}</small>` : ''}</div>` +
      (c.step ? `<span class="ps">${esc(c.step)}</span>` : '');
    el.querySelector('.mc-f').innerHTML =
      `<div class="bar ${barCls}"><i style="--p:${c.progress || 0}"></i></div>` +
      `<div class="meta"><span>${esc(c.progLabel)}</span><span class="r ${c.rightTone}">${esc(c.right)}</span></div>`;
  }

  /**
   * Put the cards in their row. A filling machine and the packing after it share one frame,
   * joined by an arrow that moves while the filling machine runs.
   */
  function layoutCards(data, rows) {
    Object.keys(rows).forEach(g => rows[g].querySelectorAll('.mc,.pair').forEach(e => e.remove()));
    for (let i = 0; i < data.machines.length; i++) {
      const m = data.machines[i], n = data.machines[i + 1];
      if (n && /^pk/.test(n.id)) {
        const p = document.createElement('div');
        p.className = 'pair'; p.dataset.from = m.id;
        p.append(cardShell(m), cardShell(n));
        p.insertAdjacentHTML('beforeend', '<div class="join" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 5l7 7-7 7M12 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>');
        rows[m.group].appendChild(p); i++;
      } else rows[m.group].appendChild(cardShell(m));
    }
  }
  function paintPairs(data) {
    document.querySelectorAll('.pair').forEach(p => {
      const m = data.machines.find(x => x.id === p.dataset.from);
      p.classList.toggle('flow', !!m && m.status === 'run');
    });
  }
  /** Batches per stage. A feed from before this panel existed has no wip block. */
  function wipCells(data) {
    const w = data.wip;
    if (!w) return '';
    return w.stages.map(s => `<div class="wc${s.count ? '' : ' zero'}"><b class="num">${s.count}</b><span>${esc(s.en)}</span></div>`).join('');
  }

  /** The running job that will finish soonest (for the "next to finish" panel). */
  function nextToFinish(data, t) {
    let best = null;
    data.machines.forEach(m => m.jobs.forEach(j => {
      if (j.state === 'run' && j.eta && j.eta > t && (!best || j.eta < best.j.eta)) best = { m, j };
    }));
    return best;
  }

  function tickerItems(data) {
    const out = [];
    (data.recent || []).slice(0, 6).forEach(r => {
      out.push(`✓ ${r.process} siap · ${r.batch} ${r.product} · ${when(r.at)}${r.output ? ' · ' + num(r.output) + ' OC' : ''}`);
    });
    return out;
  }

  return { cardShell, paintCard, layoutCards, paintPairs, wipCells, CFG, Q, now, kl, pad, esc, num, time, when, dur, shiftNow, hijri, loadHijri, load, card, nextToFinish, tickerItems, STATUS, ICON, HARI, BULAN, store };
})();
