declare global { interface Window { __syncFav?: (t: string) => void; } }

const W = window, D = document, R = D.documentElement, M = Math;
const red = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = W.matchMedia('(pointer: fine)').matches;
const $ = <T extends HTMLElement = HTMLElement>(id: string) => D.getElementById(id) as T;
const $$ = <T extends Element = HTMLElement>(s: string, p: ParentNode = D) => Array.from(p.querySelectorAll<T>(s));
const on = (el: EventTarget, ev: string, fn: (e: Event) => void, o?: AddEventListenerOptions) => el.addEventListener(ev, fn, o);
const cl = (el: Element, c: string, f?: boolean) => el.classList.toggle(c, f);
const clamp = (v: number, a: number, b: number) => M.max(a, M.min(b, v));
const rel = (ev: Event, el: Element) => {
  const e = ev as PointerEvent, r = el.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5, e.clientX - r.left, e.clientY - r.top];
};
const io = (sel: string, th: number, fn: (el: HTMLElement, ob: IntersectionObserver) => void) => {
  const ob = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && fn(e.target as HTMLElement, ob)), { threshold: th });
  $$<HTMLElement>(sel).forEach((el) => ob.observe(el));
};

cl(R, 'js-ready', true);

// 1. Scroll progress + sticky header (y > 140)
const prog = $('scrollProgress'), hdr = $('siteHeader');
const onScroll = () => {
  const y = W.scrollY || 0, m = R.scrollHeight - W.innerHeight;
  prog.style.transform = `scaleX(${m > 0 ? clamp(y / m, 0, 1) : 0})`;
  cl(hdr, 'is-scrolled', y > 140);
};
on(W, 'scroll', onScroll, { passive: true });
onScroll();

// 2. Synced icon-only theme toggles + dynamic favicon
const toggles = $$<HTMLButtonElement>('[data-theme-toggle]');
const syncTheme = () => {
  const cur = R.dataset.theme || 'dark', lbl = cur === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  toggles.forEach((b) => { b.setAttribute('aria-label', lbl); b.title = lbl; });
  W.__syncFav?.(cur);
};
syncTheme();
toggles.forEach((b) => on(b, 'click', () => {
  const next = (R.dataset.theme || 'dark') === 'dark' ? 'light' : 'dark';
  R.dataset.theme = next;
  syncTheme();
  try { localStorage.setItem('ameer-v1-slate-teal-theme', next); } catch {}
}));

// 3. Mobile nav + scrollspy + reveal
const mBtn = $('mobileMenuBtn'), mNav = $('mobileNavDrawer'), stage = $('roamingStage'), navs = $$<HTMLAnchorElement>('.nav-link');
on(mBtn, 'click', () => mBtn.setAttribute('aria-expanded', String(cl(mNav, 'open'))));
$$('a', mNav).forEach((a) => on(a, 'click', () => { cl(mNav, 'open', false); mBtn.setAttribute('aria-expanded', 'false'); }));
io('[data-scene-trigger]', 0.28, (el) => {
  stage.dataset.scene = el.dataset.sceneTrigger || 'hero';
  navs.forEach((l) => {
    const m = Boolean(el.id && l.dataset.nav === el.id);
    cl(l, 'is-active', m);
    m ? l.setAttribute('aria-current', 'location') : l.removeAttribute('aria-current');
  });
});
red ? $$('.reveal').forEach((el) => cl(el, 'in-view', true)) : io('.reveal', 0.08, (el, ob) => { cl(el, 'in-view', true); ob.unobserve(el); });

// 4. Shared desktop pointer (agents + trailing cursor with cursorSeen guard)
let px = -120, py = -120, pOn = false, rx = -120, ry = -120, cursorSeen = false, cRaf = 0;
const dot = $('cursorDot'), ring = $('cursorRing');
if (fine) {
  const stepC = () => {
    rx += (px - rx) * 0.22; ry += (py - ry) * 0.22;
    ring.style.transform = `translate3d(${(rx - (ring.offsetWidth || 34) / 2) | 0}px,${(ry - (ring.offsetHeight || 34) / 2) | 0}px,0)`;
    cRaf = M.abs(px - rx) > 0.3 || M.abs(py - ry) > 0.3 ? requestAnimationFrame(stepC) : 0;
  };
  on(W, 'pointermove', (ev) => {
    const e = ev as PointerEvent; px = e.clientX; py = e.clientY; pOn = true;
    if (red) return;
    if (!cursorSeen) { rx = px; ry = py; cursorSeen = true; }
    dot.style.opacity = ring.style.opacity = '1';
    dot.style.transform = `translate3d(${(px - 3.5) | 0}px,${(py - 3.5) | 0}px,0)`;
    const hit = (e.target as Element | null)?.closest?.('[data-cursor]');
    ring.textContent = hit?.getAttribute('data-cursor') || '';
    cl(ring, 'labeled', Boolean(hit));
    if (!cRaf) cRaf = requestAnimationFrame(stepC);
  }, { passive: true });
  on(D, 'pointerleave', () => { pOn = false; dot.style.opacity = ring.style.opacity = '0'; });
}

// 5. 5-Agent peek-and-scatter + RAF roaming + hover reactions
const ambBtn = $('ambientToggle'), ambLbl = $('ambientLabel'), pStage = $('portraitStage'), drawer = $('caseDrawer');
let paused = red, rid = 0;
const vw0 = W.innerWidth || 1280, vh0 = W.innerHeight || 800, pr0 = pStage.getBoundingClientRect();
const [acx, acy, ahw, ahh] = pr0.width > 40
  ? [pr0.left + pr0.width * 0.5, pr0.top + pr0.height * 0.46, pr0.width * 0.48, pr0.height * 0.46]
  : [vw0 * 0.74, vh0 * 0.46, 180, 220];
const sx = acx - 36, sy = acy - 36;

// 0:x 1:y 2:vx 3:vy 4:px 5:py 6:tx 7:ty 8:r 9:f 10:ru 11:cu 12:dx 13:ti
const ag = $$<HTMLElement>('.roam-actor', stage).map((el, i) => {
  const p = el.dataset.p!.split(','), dx = +p[0], ti = +p[2];
  const tx = clamp(+p[4] * vw0 + (M.random() - 0.5) * 90, 44, vw0 - 88);
  const ty = clamp(+p[5] * vh0 + (M.random() - 0.5) * 70, 80, vh0 - 96);
  const ang = M.random() * 6.283, spd = 34 + i * 5;
  return {
    el, popEl: el.querySelector<HTMLElement>('.comic-pop')!, lbl: el.dataset.label!, pop: p[3],
    n: [red ? tx : sx, red ? ty : sy, M.cos(ang) * spd, M.sin(ang) * spd, sx + dx * ahw, sy + +p[1] * ahh, tx, ty, 0, 1, 0, 0, dx, ti],
  };
});
type Ag = (typeof ag)[number];
const draw = ({ el, n }: Ag) => { el.style.transform = `translate3d(${n[0] | 0}px,${n[1] | 0}px,0) rotate(${n[8] | 0}deg) scaleX(${n[9]})`; };
const react = (a: Ag, dx: number, dy: number, d: number, vx: number, vy: number, now: number, dur: number, cd: number, lbl: string) => {
  const n = a.n;
  n[2] = (d > 1 ? dx / d : M.random() > 0.5 ? 1 : -1) * vx;
  n[3] = (d > 1 ? dy / d : -0.6) * vy;
  if (now > n[11]) { n[10] = now + dur; n[11] = now + cd; cl(a.el, 'is-reacting', true); cl(a.el, 'show-pop', true); a.popEl.textContent = lbl; }
};
ag.forEach(draw);
const t0 = performance.now();
let prev = t0;

const tick = (now: number) => {
  if (paused || document.hidden) { rid = 0; return; }
  const dt = clamp((now - prev) / 1e3, 0.008, 0.05);
  prev = now;
  const elap = now - t0, vw = W.innerWidth || 1280, vh = W.innerHeight || 800, sz = vw <= 768 ? 50 : 72, h = sz * 0.5;
  const sc = stage.dataset.scene || 'hero', sm = sc === 'work' ? 1.32 : sc === 'about' ? 0.78 : 1;
  const dOpen = drawer.classList.contains('open');

  ag.forEach((a, i) => {
    const n = a.n;
    if (elap < 2750) {
      const ps = 250 + i * 120;
      if (elap < ps) { n[0] = sx; n[1] = sy; n[8] = 0; cl(a.el, 'is-hop', false); cl(a.el, 'show-pop', false); }
      else if (elap < 1350) {
        const k = 1 - (1 - M.min(1, (elap - ps) / 460)) ** 3;
        n[0] = sx + (n[4] - sx) * k; n[1] = sy + (n[5] - sy) * k; n[8] = n[13] * k; n[9] = n[12] < 0 ? -1 : 1;
      } else if (elap < 1750) {
        n[0] = n[4]; n[1] = n[5]; n[8] = n[13] * 0.5; cl(a.el, 'is-hop', true); cl(a.el, 'show-pop', true); a.popEl.textContent = a.pop;
      } else {
        const t = M.min(1, (elap - 1750) / 1e3), k = 1 - (1 - t) ** 3, q = 1 - k;
        const cx = (acx + n[6]) * 0.5 + (i % 2 ? 90 : -90), cy = M.max(64, (acy + n[7]) * 0.5 - 70);
        n[0] = q * q * n[4] + 2 * q * k * cx + k * k * n[6];
        n[1] = q * q * n[5] + 2 * q * k * cy + k * k * n[7];
        n[8] = (n[6] >= n[4] ? 10 : -10) * q; n[9] = n[6] >= n[4] ? 1 : -1;
        cl(a.el, 'is-hop', false); if (t > 0.35) cl(a.el, 'show-pop', false);
      }
      return draw(a);
    }
    if (n[10] && now >= n[10]) { n[10] = 0; cl(a.el, 'is-reacting', false); cl(a.el, 'show-pop', false); }
    if (fine && pOn && !dOpen && now > n[11]) {
      const dx = n[0] + h - px, dy = n[1] + h - py, d = M.hypot(dx, dy);
      if (d < 52) react(a, dx, dy, d, 165, 145, now, 900, 1500, a.lbl);
    }
    const st = M.sin(now * 0.0012 + i * 1.9) * 14;
    n[2] += M.cos(now * 0.0009 + i) * st * dt; n[3] += M.sin(now * 0.0011 + i * 1.3) * st * dt;
    const spd = M.hypot(n[2], n[3]) || 1, hi = n[10] > now ? 190 : 58 * sm, lo = 24 * sm;
    const mul = spd > hi ? (n[10] > now ? 0.96 : 0.94) : spd < lo ? lo / spd : 1;
    n[2] *= mul; n[3] *= mul; n[0] += n[2] * dt; n[1] += n[3] * dt;

    if (sc === 'hero') {
      const pr = pStage.getBoundingClientRect(), cx = n[0] + h, cy = n[1] + h;
      if (cx > pr.left - 12 && cx < pr.right + 12 && cy > pr.top - 12 && cy < pr.bottom + 12) {
        const dir = cx < (pr.left + pr.right) * 0.5 ? -1 : 1;
        n[2] = dir * M.max(55, M.abs(n[2])); n[0] += dir * 4;
      }
    }
    const nx = clamp(n[0], 14, vw - sz - 14), ny = clamp(n[1], 76, vh - sz - 18);
    if (nx !== n[0]) { n[0] = nx; n[2] = -n[2]; }
    if (ny !== n[1]) { n[1] = ny; n[3] = -n[3]; }
    n[9] = n[2] >= 0 ? 1 : -1; n[8] = clamp(n[3] * 0.08, -9, 9);
    draw(a);
  });

  if (elap >= 2750) {
    const g = ag[1].n, m = ag[4], dx = m.n[0] - g[0], dy = m.n[1] - g[1], d = M.hypot(dx, dy);
    if (d > 1 && d < 96) react(m, dx, dy, d, 140, 120, now, 620, 1300, 'NOPE!');
  }
  rid = requestAnimationFrame(tick);
};

const start = () => { if (!paused && !document.hidden && !rid) { prev = performance.now(); rid = requestAnimationFrame(tick); } };
const stop = () => { if (rid) { cancelAnimationFrame(rid); rid = 0; } };
const syncP = () => { cl(stage, 'paused', paused); ambBtn.setAttribute('aria-pressed', String(paused)); ambLbl.textContent = paused ? 'Play agents' : 'Pause agents'; paused ? stop() : start(); };
on(D, 'visibilitychange', () => (document.hidden ? stop() : !paused && start()));
paused ? syncP() : start();
on(ambBtn, 'click', () => { paused = !paused; syncP(); });

// 6. Portrait tilt + magnetic CTAs
const pTilt = $('portraitTilt'), pHalo = $('portraitHalo');
if (fine && !red) {
  const pills = $$<HTMLElement>('.orbit-pill', pStage);
  const tilt = (x: number, y: number) => {
    pTilt.style.setProperty('--rx', `${(-y * 7).toFixed(1)}deg`); pTilt.style.setProperty('--ry', `${(x * 8).toFixed(1)}deg`);
    pHalo.style.setProperty('--hx', `${(x * 16) | 0}px`); pHalo.style.setProperty('--hy', `${(y * 16) | 0}px`);
    pills.forEach((p) => { const m = +p.dataset.orbit!; p.style.setProperty('--ox', `${(x * 18 * m) | 0}px`); p.style.setProperty('--oy', `${(y * 14 * m) | 0}px`); });
  };
  on(pStage, 'pointermove', (e) => { const [x, y] = rel(e, pStage); tilt(x, y); });
  on(pStage, 'pointerleave', () => tilt(0, 0));
  $$<HTMLElement>('.magnetic-cta').forEach((b) => {
    on(b, 'pointermove', (e) => { const [x, y] = rel(e, b); b.style.transform = `translate3d(${(x * 9) | 0}px,${(y * 7) | 0}px,0)`; });
    on(b, 'pointerleave', () => { b.style.transform = 'translate3d(0,0,0)'; });
  });
}

// 7. Bento filters + Pre-rendered Case-Study Drawer
const cards = $$<HTMLButtonElement>('.bento-card'), filters = $$<HTMLButtonElement>('.filter-pill');
filters.forEach((b) => on(b, 'click', () => {
  const f = b.dataset.filter!;
  filters.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  cards.forEach((c) => cl(c, 'is-hidden', f !== 'All' && c.dataset.category !== f));
}));

const backdrop = $('drawerBackdrop'), dClose = $<HTMLButtonElement>('drawerClose'), dPrev = $<HTMLButtonElement>('stepPrev'), dNext = $<HTMLButtonElement>('stepNext');
let curS = 0, stepCount = 0, lastTrig: HTMLElement | null = null;

const renderStep = () => {
  $$('.sch-node', drawer).forEach((n, i) => cl(n, 'is-active', i === curS));
  $$('.sch-line', drawer).forEach((l, i) => cl(l, 'is-done', i < curS));
  const tabs = $$<HTMLButtonElement>('.step-tab', drawer);
  tabs.forEach((t, i) => t.setAttribute('aria-selected', String(i === curS)));
  $('stepProgressFill').style.transform = `scaleX(${(curS + 1) / stepCount})`;
  $('stepDetail').textContent = tabs[curS].dataset.detail!;
  dPrev.disabled = curS === 0;
  dNext.disabled = curS === stepCount - 1;
};

const openDrawer = (id: string, trig: HTMLElement) => {
  const tpl = $<HTMLTemplateElement>(`tpl-${id}`);
  const frag = tpl.content.cloneNode(true) as DocumentFragment;
  for (const [k, v] of Object.entries(tpl.dataset)) $(k).textContent = v || '';
  for (const el of Array.from(frag.children) as HTMLElement[]) $(el.dataset.slot!).replaceChildren(...el.childNodes);
  const tabs = $$('.step-tab', drawer);
  stepCount = tabs.length; curS = 0; lastTrig = trig;
  [...tabs, ...$$('.sch-node', drawer)].forEach((el) => on(el, 'click', () => { curS = +el.getAttribute('data-idx')!; renderStep(); }));
  renderStep();
  backdrop.hidden = drawer.hidden = false;
  requestAnimationFrame(() => { cl(backdrop, 'open', true); cl(drawer, 'open', true); dClose.focus(); });
};

const closeDrawer = () => {
  cl(backdrop, 'open', false); cl(drawer, 'open', false);
  setTimeout(() => { backdrop.hidden = drawer.hidden = true; lastTrig?.focus(); }, red ? 0 : 240);
};

cards.forEach((c) => {
  if (fine) on(c, 'pointermove', (e) => { const [, , x, y] = rel(e, c); c.style.setProperty('--sx', `${x | 0}px`); c.style.setProperty('--sy', `${y | 0}px`); });
  on(c, 'click', () => openDrawer(c.dataset.projectId!, c));
});
[dPrev, dNext].forEach((b, i) => on(b, 'click', () => { curS = clamp(curS + (i ? 1 : -1), 0, stepCount - 1); renderStep(); }));
[dClose, backdrop].forEach((el) => on(el, 'click', closeDrawer));
on(D, 'keydown', (ev) => {
  const e = ev as KeyboardEvent;
  if (drawer.hidden) return;
  if (e.key === 'Escape') return closeDrawer();
  if (e.key === 'Tab') {
    const fs = $$<HTMLElement>('button:not([disabled]),a[href]', drawer), idx = e.shiftKey ? 0 : fs.length - 1;
    if (D.activeElement === fs[idx]) { e.preventDefault(); fs[fs.length - 1 - idx].focus(); }
  }
});

// 8. Dispatch Console + Karachi Clock + Copy Toast + Human/Agent toggle
const chips = $$<HTMLButtonElement>('.intent-chip');
chips.forEach((c) => on(c, 'click', () => {
  chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
  $('intentHint').textContent = c.dataset.hint!;
  $<HTMLAnchorElement>('dispatchEmail').href = c.dataset.mail!;
  $<HTMLAnchorElement>('dispatchWa').href = c.dataset.wa!;
}));

const tickClock = () => {
  $('karachiClock').textContent = `Karachi ${new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date())} PKT`;
};
tickClock();
setInterval(tickClock, 3e4);

let tTimer = 0;
$$<HTMLElement>('[data-msg]').forEach((b) => on(b, 'click', () => {
  const show = () => {
    const t = $('agentToast'); t.textContent = b.dataset.msg!; cl(t, 'show', true);
    clearTimeout(tTimer); tTimer = W.setTimeout(() => cl(t, 'show', false), 2200);
  };
  const txt = b.dataset.copy || $('llmsPre').textContent || '';
  navigator.clipboard?.writeText ? navigator.clipboard.writeText(txt).then(show, show) : show();
}));

const coffee = $('coffeeAgent'), cCap = $('coffeeCaption'), cIdle = cCap.textContent!;
$$('.dispatch-cta').forEach((el) => {
  on(el, 'pointerenter', () => { cl(coffee, 'waving', true); cCap.textContent = cCap.dataset.hover!; });
  on(el, 'pointerleave', () => { cl(coffee, 'waving', false); cCap.textContent = cIdle; });
});

const mH = $('modeHuman'), mA = $('modeAgent'), lPan = $('llmsPanel');
[mH, mA].forEach((b, i) => on(b, 'click', () => {
  mH.setAttribute('aria-pressed', String(!i));
  mA.setAttribute('aria-pressed', String(Boolean(i)));
  lPan.hidden = !i;
}));
