/* Canless – Brücke zur iPhone-/Android-App
   Läuft nur in der echten App (Capacitor), nicht im Browser.
   Enthält: Erinnerungen (lokale Mitteilungen), Widget-Daten, Trinkgeld über Apple/Google. */
(function () {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = C.Plugins || {};
  const LN = P.LocalNotifications, WG = P.CanlessWidget, APP = P.App;
  const api = () => window.CanlessAPI;
  const T = s => (api() ? api().tr(s) : s);
  const ready = fn => (api() ? fn() : setTimeout(() => ready(fn), 300));

  /* ---------- Erinnerungen: Regeln ----------
     - freiwillig, standardmässig aus (einmalige Frage nach der Einrichtung)
     - höchstens 1 Mitteilung pro Tag, nur zwischen 9 und 21 Uhr
     - positiv, das Wort «Snus» kommt nie vor (auch nicht auf dem Sperrbildschirm)
     - kein Nachhaken nach einem Tag über dem Limit
     - je länger die Serie, desto seltener (ab 14 Tagen nur noch Wochenrückblick und Meilensteine) */
  const DEF = { on: false, evening: true, time: '20:00', weekly: true, asked: false };
  const MILE = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365];
  const IDS = Array.from({ length: 10 }, (_, i) => 7100 + i);
  const cfg = () => ({ ...DEF, ...((api() && api().state().notif) || {}) });
  const EVE = ['Ein guter Tag geht zu Ende. Schau kurz, wie weit du schon bist 🦀',
    'Dein Krebs freut sich über jeden Tag mit dir 🦀',
    'Kleiner Abend-Check: Du bist auf einem guten Weg 💚',
    'Du machst das gut. Schau dir deinen Fortschritt an 🌱'];

  function at(d, hm) {
    let [h, m] = (hm || '20:00').split(':').map(Number);
    if (!(h >= 0)) h = 20; if (!(m >= 0)) m = 0;
    h = Math.min(21, Math.max(9, h)); if (h === 21) m = 0;
    const x = new Date(); x.setDate(x.getDate() + d); x.setHours(h, m, 0, 0); return x;
  }
  function plan() {
    const c = cfg(), s = api().state(), out = [], now = Date.now();
    if (!c.on || !s.signedIn || !s.planSet) return out;
    for (let d = 0; d < 8; d++) {
      const date = new Date(); date.setDate(date.getDate() + d);
      const sun = date.getDay() === 0, futureStreak = s.over ? d : s.streak + d;
      let n = null;
      if (s.mode !== 'track' && MILE.includes(futureStreak) && !(d === 0 && s.over))
        n = { at: at(d, c.time), body: T('🎉 {0} Tage am Stück! Dein Krebs feiert mit dir.').replace('{0}', futureStreak) };
      else if (c.weekly && sun)
        n = { at: at(d, '18:00'), body: d === 0 ? T('Diese Woche hast du schon {0} gespart 🦀').replace('{0}', s.weekSavedTxt) : T('Schau dir an, wie viel du diese Woche gespart hast 🦀') };
      else if (c.evening && (s.streak < 14 || s.mode === 'track')) {
        if (d === 0 && s.over) n = null;                                   // kein Nachhaken
        else if (d === 1 && s.over) n = { at: at(1, '10:00'), body: T('Neuer Tag, neue Chance 🌱') };
        else if (d === 0 && s.mode !== 'track' && s.streak >= 1) n = { at: at(0, c.time), body: T('Tag {0} im Limit, fast geschafft. Dein Krebs ist stolz auf dich 🦀').replace('{0}', s.streak) };
        else n = { at: at(d, c.time), body: T(EVE[date.getDate() % EVE.length]) };
      }
      if (n && n.at.getTime() > now + 60000) out.push(n);
    }
    return out.slice(0, IDS.length);
  }
  let schedT = null;
  async function schedule() {
    if (!LN || !api()) return;
    try {
      await LN.cancel({ notifications: IDS.map(id => ({ id })) });
      const list = plan(); if (!list.length) return;
      await LN.schedule({ notifications: list.map((n, i) => ({ id: IDS[i], title: 'Canless', body: n.body, schedule: { at: n.at } })) });
    } catch (e) { console.warn('Erinnerungen', e); }
  }
  const queue = () => { clearTimeout(schedT); schedT = setTimeout(() => { schedule(); widget(); drawCard(); }, 1200); };

  async function enable(on) {
    if (on && LN) {
      try { const r = await LN.requestPermissions(); if (r.display !== 'granted') { api().setNotif({ on: false, asked: true }); drawCard(); return; } } catch (e) {}
    }
    api().setNotif({ on, asked: true }); queue();
  }

  /* einmalige, freundliche Frage nach der Einrichtung */
  function askOnce() {
    const s = api().state(), c = cfg();
    if (c.asked || !s.signedIn || !s.planSet || document.querySelector('.tour:not([hidden])') || document.querySelector('#onb:not([hidden])')) return;
    const w = document.createElement('div'); w.className = 'askw';
    w.innerHTML = `<div class="askb"><p class="askt" style="font-size:18px;margin-bottom:6px">🦀 ${T('Darf dein Krebs dir abends eine kurze, freundliche Nachricht schicken?')}</p><p class="small muted" style="margin:0 0 14px">${T('Höchstens eine pro Tag, ohne Erwähnung von Snus. Du kannst es jederzeit in den Einstellungen ändern.')}</p><div class="row2"><button class="btn2" data-a="no">${T('Nein, danke')}</button><button class="btn" data-a="ok">${T('Ja, gern')}</button></div></div>`;
    document.body.appendChild(w);
    w.querySelector('[data-a=no]').onclick = () => { w.remove(); api().setNotif({ on: false, asked: true }); drawCard(); };
    w.querySelector('[data-a=ok]').onclick = () => { w.remove(); enable(true); };
  }

  /* ---------- Widget-Daten ---------- */
  async function widget() {
    if (!WG || !api()) return;
    const s = api().state();
    try {
      await WG.setData({
        streak: s.streak, day: s.day, saved: s.savedTxt, mode: s.mode, planSet: s.planSet,
        lStreak: T('Tage am Stück'), lSaved: T('Gespart'), lDay: T('Tag {0}').replace('{0}', s.day)
      });
    } catch (e) {}
  }

  /* ---------- Trinkgeld über Apple / Google (In-App-Käufe) ---------- */
  const TIPS = [
    { id: 'canless.tip.small', icon: '☕', name: 'Kleines Trinkgeld' },
    { id: 'canless.tip.medium', icon: '🦀', name: 'Mittleres Trinkgeld' },
    { id: 'canless.tip.large', icon: '💚', name: 'Grosses Trinkgeld' }];
  let store = null, tipReady = false;
  function initTips() {
    const CP = window.CdvPurchase; if (!CP) return;
    store = CP.store;
    const platform = C.getPlatform() === 'ios' ? CP.Platform.APPLE_APPSTORE : CP.Platform.GOOGLE_PLAY;
    store.register(TIPS.map(t => ({ id: t.id, type: CP.ProductType.CONSUMABLE, platform })));
    store.when()
      .productUpdated(() => { tipReady = TIPS.some(t => store.get(t.id) && store.get(t.id).canPurchase); drawCard(); })
      .approved(tr => tr.verify())
      .verified(r => r.finish())
      .finished(() => { api().addTip(); api().toast(T('Danke für deine Unterstützung! Dein Krebs tanzt vor Freude 💚')); drawCard(); });
    store.error(e => console.warn('Kauf', e));
    store.initialize([platform]).catch(() => {});
  }
  async function buy(id) {
    try { const p = store && store.get(id); const o = p && p.getOffer(); if (o) await o.order(); } catch (e) {}
  }

  /* ---------- Einstellungen: Karten «Erinnerungen» und «Unterstütze Canless» ---------- */
  function drawCard() {
    const slot = document.getElementById('natSlot'); if (!slot || !api()) return;
    const c = cfg(), s = api().state();
    const tipBtns = tipReady ? TIPS.map(t => { const p = store.get(t.id); return p && p.canPurchase ? `<button class="btn2 ntip" data-tip="${t.id}"><span>${t.icon}</span><b>${p.pricing ? p.pricing.price : ''}</b><small>${T(t.name)}</small></button>` : ''; }).join('') : '';
    slot.innerHTML = `
    <div class="card" style="margin-top:16px"><h2>${T('Erinnerungen')}</h2>
      <label class="tog"><input type="checkbox" id="nOn" ${c.on ? 'checked' : ''}> <span>${T('Freundliche Mitteilungen erlauben')}</span></label>
      <div ${c.on ? '' : 'hidden'} id="nOpts">
        <label class="tog"><input type="checkbox" id="nEve" ${c.evening ? 'checked' : ''}> <span>${T('Abendmeldung')}</span></label>
        <div class="set" style="margin:4px 0 8px"><label for="nTime">${T('Uhrzeit')}</label><input type="time" id="nTime" min="09:00" max="21:00" value="${c.time}"></div>
        <label class="tog"><input type="checkbox" id="nWeek" ${c.weekly ? 'checked' : ''}> <span>${T('Wochenrückblick am Sonntag')}</span></label>
      </div>
      <p class="small muted" style="margin:8px 0 0">${T('Höchstens eine Mitteilung pro Tag, nur zwischen 9 und 21 Uhr. Canless erwähnt dabei nie Snus und meldet sich nicht nach einem Tag über dem Limit. Je länger du durchhältst, desto seltener wirst du benachrichtigt.')}</p>
    </div>
    ${tipBtns ? `<div class="card" style="margin-top:16px"><h2>${T('Unterstütze Canless')} ☕</h2><p class="small muted" style="margin:0 0 12px">${T('Canless ist gratis und ohne Werbung. Wenn dir die App hilft, freue ich mich über ein kleines Trinkgeld.')}</p><div class="ntips">${tipBtns}</div>${s.tipped ? `<p class="small" style="margin:10px 0 0;text-align:center">💚 ${T('Danke, dass du Canless unterstützt!')}</p>` : ''}</div>` : ''}`;
    const $ = id => document.getElementById(id);
    $('nOn').onchange = e => enable(e.target.checked);
    if ($('nEve')) $('nEve').onchange = e => { api().setNotif({ evening: e.target.checked }); queue(); };
    if ($('nWeek')) $('nWeek').onchange = e => { api().setNotif({ weekly: e.target.checked }); queue(); };
    if ($('nTime')) $('nTime').onchange = e => { api().setNotif({ time: e.target.value || '20:00' }); queue(); };
    slot.querySelectorAll('[data-tip]').forEach(b => b.onclick = () => buy(b.dataset.tip));
  }
  const css = document.createElement('style');
  css.textContent = '.ntips{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.ntip{display:flex;flex-direction:column;align-items:center;gap:2px;padding:12px 6px;min-height:92px}.ntip span{font-size:24px}.ntip b{font-size:16px}.ntip small{font-size:11px;color:var(--mut);text-align:center;line-height:1.2}';
  document.head.appendChild(css);

  ready(() => {
    drawCard(); queue(); widget(); initTips();
    addEventListener('canless:change', queue);
    if (APP) APP.addListener('appStateChange', st => { if (st.isActive) queue(); });
    setInterval(askOnce, 4000);
  });
})();
