/* TBJ Game Shell v1.1.0. Source: thebooleanjulian-games/shell. Do not edit a game's copy: change it there and copy it again.
   Startup splash, main menu, settings, news, pause, saves, tutorial, intro, credits. The game plugs in through TBJShell.create(). */
(function () {
  'use strict';
  const VERSION = '1.1.0', me = document.currentScript, root = document.documentElement;

  // ---------- words ----------
  const WORDS = {
    en: {
      play: 'Play', cont: 'Continue', saves: 'Saved games', settings: 'Settings', news: 'News', howTo: 'How to play', credits: 'Credits', back: 'Back', isNew: 'New',
      paused: 'Paused', resume: 'Resume', restart: 'Restart', quit: 'Quit to menu', liveNote: "This game is online, so it carries on while you're here.",
      restartAsk: 'Start this game over?', restartText: "You lose this game's progress.", yesRestart: 'Start over', no: 'Keep playing',
      sound: 'Sound', soundOn: 'Sound on', master: 'Overall volume', music: 'Music', sfx: 'Sound effects', graphics: 'Graphics', quality: 'Quality', auto: 'Automatic', ultra: 'Ultra', game: 'Game', high: 'High', medium: 'Medium', low: 'Low',
      controls: 'Controls', press: 'Press a key…', reset: 'Reset controls', pauseKey: 'Pause', fixed: 'Always Esc', touch: 'On a touch screen, tap the buttons and the game itself.',
      access: 'Accessibility', text: 'Text size', normal: 'Normal', large: 'Large', larger: 'Larger', motion: 'Reduce motion and flashes', language: 'Language', oneLanguage: 'More languages may come later.',
      settingsLocal: 'Settings are kept in this browser.', settingsLost: "This browser blocks storage, so settings last until you close the page.",
      release: 'Update', post: 'News', added: 'New', improved: 'Better', fixed_: 'Fixed', noNews: 'No news yet.', newsLost: "Can't load the news. Check your connection and try again.", retry: 'Try again',
      slot: n => `Slot ${n}`, empty: 'Empty', load: 'Load', del: 'Delete', delSure: 'Really delete?', replace: 'Replace', replaceSure: 'Really replace?', use: 'Use', pickSlot: 'All slots are full. Pick a game to replace.',
      where: 'Where your progress is kept', local: 'This device only', cloud: 'Online', offline: "Can't be reached now", none: 'Not saved',
      gamesLocal: "Games save by themselves in this browser. Clearing the browser's data deletes them, and they don't move to other devices.", gamesLost: "This browser blocks storage, so games can't be saved here.",
      saved: 'Saved on this device', savedShort: 'Saved', notSaved: 'Not saved', savedAt: t => `Saved on this device at ${t}`,
      next: 'Next', done: 'Got it', skip: 'Skip', of: (a, b) => `${a} of ${b}`, watch: 'Watch the intro', begin: 'Start',
      more: 'More games by TheBooleanJulian', all: 'All games', bug: 'Report a bug', built: 'Built by TheBooleanJulian', newTab: 'opens in a new tab',
      turn: 'Turn your device', turnLandscape: 'This game is made for a wide screen.', turnPortrait: 'This game is made for an upright screen.', anyway: 'Play like this anyway',
    },
    'zh-Hans': {
      play: '开始', cont: '继续', saves: '存档', settings: '设置', news: '最新消息', howTo: '玩法说明', credits: '制作名单', back: '返回', isNew: '新',
      paused: '已暂停', resume: '继续游戏', restart: '重新开始', quit: '回到主菜单', liveNote: '这是联机对局，打开菜单时对局仍会继续。',
      restartAsk: '重新开始这一局？', restartText: '这一局的进度会丢失。', yesRestart: '重新开始', no: '继续玩',
      sound: '声音', soundOn: '打开声音', master: '总音量', music: '音乐', sfx: '音效', graphics: '画面', quality: '画质', auto: '自动', ultra: '极高', game: '游戏', high: '高', medium: '中', low: '低',
      controls: '操作', press: '请按一个键…', reset: '恢复默认按键', pauseKey: '暂停', fixed: '固定为 Esc', touch: '在触摸屏上，直接点按钮和游戏画面。',
      access: '辅助功能', text: '文字大小', normal: '标准', large: '大', larger: '更大', motion: '减少动画和闪光', language: '语言', oneLanguage: '以后可能会加入更多语言。',
      settingsLocal: '设置保存在这个浏览器里。', settingsLost: '这个浏览器不允许保存数据，关闭页面后设置就会消失。',
      release: '更新', post: '消息', added: '新增', improved: '改进', fixed_: '修复', noNews: '还没有消息。', newsLost: '无法读取消息，请检查网络后再试。', retry: '再试一次',
      slot: n => `存档 ${n}`, empty: '空', load: '读取', del: '删除', delSure: '确定删除？', replace: '覆盖', replaceSure: '确定覆盖？', use: '使用', pickSlot: '存档已满，请选择要覆盖的一局。',
      where: '进度保存在哪里', local: '仅限此设备', cloud: '在线', offline: '目前无法连接', none: '未保存',
      gamesLocal: '对局会自动保存在这个浏览器里。清除浏览器数据后就会消失，也不会同步到其他设备。', gamesLost: '这个浏览器不允许保存数据，对局无法存档。',
      saved: '已保存在此设备', savedShort: '已保存', notSaved: '未保存', savedAt: t => `${t} 已保存在此设备`,
      next: '下一步', done: '知道了', skip: '跳过', of: (a, b) => `${a} / ${b}`, watch: '观看开场', begin: '开始',
      more: 'TheBooleanJulian 的其他游戏', all: '全部游戏', bug: '报告问题', built: 'Built by TheBooleanJulian', newTab: '在新标签页打开',
      turn: '请旋转设备', turnLandscape: '这个游戏适合横屏。', turnPortrait: '这个游戏适合竖屏。', anyway: '就这样玩',
    },
    'zh-Hant': {
      play: '開始', cont: '繼續', saves: '存檔', settings: '設定', news: '最新消息', howTo: '玩法說明', credits: '製作名單', back: '返回', isNew: '新',
      paused: '已暫停', resume: '繼續遊戲', restart: '重新開始', quit: '回到主選單', liveNote: '這是連線對局，打開選單時對局仍會繼續。',
      restartAsk: '重新開始這一局？', restartText: '這一局的進度會消失。', yesRestart: '重新開始', no: '繼續玩',
      sound: '聲音', soundOn: '打開聲音', master: '總音量', music: '音樂', sfx: '音效', graphics: '畫面', quality: '畫質', auto: '自動', ultra: '極高', game: '遊戲', high: '高', medium: '中', low: '低',
      controls: '操作', press: '請按一個鍵…', reset: '恢復預設按鍵', pauseKey: '暫停', fixed: '固定為 Esc', touch: '在觸控螢幕上，直接點按鈕和遊戲畫面。',
      access: '輔助功能', text: '文字大小', normal: '標準', large: '大', larger: '更大', motion: '減少動畫和閃光', language: '語言', oneLanguage: '以後可能會加入更多語言。',
      settingsLocal: '設定保存在這個瀏覽器裡。', settingsLost: '這個瀏覽器不允許保存資料，關閉頁面後設定就會消失。',
      release: '更新', post: '消息', added: '新增', improved: '改進', fixed_: '修正', noNews: '還沒有消息。', newsLost: '無法讀取消息，請檢查網路後再試。', retry: '再試一次',
      slot: n => `存檔 ${n}`, empty: '空', load: '讀取', del: '刪除', delSure: '確定刪除？', replace: '覆蓋', replaceSure: '確定覆蓋？', use: '使用', pickSlot: '存檔已滿，請選擇要覆蓋的一局。',
      where: '進度保存在哪裡', local: '僅限此裝置', cloud: '線上', offline: '目前無法連線', none: '未保存',
      gamesLocal: '對局會自動保存在這個瀏覽器裡。清除瀏覽器資料後就會消失，也不會同步到其他裝置。', gamesLost: '這個瀏覽器不允許保存資料，對局無法存檔。',
      saved: '已保存在此裝置', savedShort: '已保存', notSaved: '未保存', savedAt: t => `${t} 已保存在此裝置`,
      next: '下一步', done: '知道了', skip: '跳過', of: (a, b) => `${a} / ${b}`, watch: '觀看開場', begin: '開始',
      more: 'TheBooleanJulian 的其他遊戲', all: '全部遊戲', bug: '回報問題', built: 'Built by TheBooleanJulian', newTab: '在新分頁開啟',
      turn: '請旋轉裝置', turnLandscape: '這個遊戲適合橫向畫面。', turnPortrait: '這個遊戲適合直向畫面。', anyway: '就這樣玩',
    },
  };
  /** Shown under Credits in every game, without the game itself. Keep in step with the hub, public/index.html. */
  const GAMES = [
    ['straits-run', 'Straits Run', 'https://straits-run.thebooleanjulian.dev/', { en: "Drive and race along Singapore's expressways.", 'zh-Hans': '在新加坡的高速公路上驾驶和竞速。', 'zh-Hant': '在新加坡的高速公路上駕駛和競速。' }],
    ['wingmates', 'Wingmates', 'https://wingmates.thebooleanjulian.dev/', { en: 'Aeroplane Chess with plush pilots.', 'zh-Hans': '毛绒玩具飞行棋。', 'zh-Hant': '絨毛玩具飛行棋。' }],
    ['3dp-tycoon', '3DP Tycoon', 'https://3dp-tycoon.thebooleanjulian.dev/', { en: 'Build a 3D printing empire from a single bedroom printer.', 'zh-Hans': '从卧室里的一台打印机开始，建立 3D 打印王国。', 'zh-Hant': '從臥室裡的一台印表機開始，建立 3D 列印王國。' }],
    ['miku-kahoot', 'Miku Kahoot', 'https://miku-kahoot.thebooleanjulian.dev/', { en: 'A live Hatsune Miku quiz for any number of players.', 'zh-Hans': '人数不限的初音未来现场问答。', 'zh-Hant': '人數不限的初音未來現場問答。' }],
    ['are-you-donkey', 'Are You Donkey?', 'https://are-you-donkey.thebooleanjulian.dev/', { en: 'Plot your confidence against your actual score.', 'zh-Hans': '看看你的自信和实际得分差多少。', 'zh-Hant': '看看你的自信和實際得分差多少。' }],
  ];
  const HUB = 'https://games.thebooleanjulian.dev/';

  // ---------- helpers ----------
  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k in n && typeof v !== 'string' || ['className', 'textContent', 'type', 'value', 'id', 'href', 'src'].includes(k)) n[k] = v; else n.setAttribute(k, v === true ? '' : v);
    }
    n.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
    return n;
  }
  const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch { return false; } };
  const forget = key => { try { localStorage.removeItem(key); } catch {} };
  const canStore = () => { const k = 'tbj.test'; const ok = write(k, 1) && read(k) === 1; forget(k); return ok; };
  const settingsKey = id => `tbj.${id}.settings`;
  const num = (v, lo, hi, or) => (typeof v === 'number' && v >= lo && v <= hi ? v : or);
  const FRESH = { v: 1, muted: false, master: 80, music: 70, sfx: 80, quality: 'auto', text: 100, motion: null, keys: {} };
  /** Saved settings with anything missing or damaged replaced. */
  function loadSettings(id, defaults) {
    const base = { ...FRESH, ...defaults, keys: {} }, raw = read(settingsKey(id)) || {};
    return {
      v: 1, muted: typeof raw.muted === 'boolean' ? raw.muted : base.muted,
      master: num(raw.master, 0, 100, base.master), music: num(raw.music, 0, 100, base.music), sfx: num(raw.sfx, 0, 100, base.sfx),
      quality: ['auto', 'ultra', 'high', 'medium', 'low'].includes(raw.quality) ? raw.quality : base.quality, text: [100, 115, 130].includes(raw.text) ? raw.text : base.text,
      motion: typeof raw.motion === 'boolean' ? raw.motion : base.motion, keys: raw.keys && typeof raw.keys === 'object' && !Array.isArray(raw.keys) ? raw.keys : {},
    };
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- startup: begins as soon as this file is read, long before the game's own code ----------
  // <script src="tbj-shell.js" data-game="id" data-version="v1.0.0 (hash)" data-sound="off" data-skip="test"></script>
  /** The commit of games without a build step, from build.js (stamp.mjs writes it when the game is deployed). */
  const build = typeof window.TBJBuild === 'string' ? window.TBJBuild : 'local';
  let progress = 0, loaded, splash = null, watchers = [];
  const loading = new Promise(r => { loaded = r; });
  const query = new URLSearchParams(location.search);
  /** The page was opened for a test or a recording: no splash, menu or tutorial. `?shell` brings them back. */
  const bare = !!me && !query.has('shell') && (me.dataset.skip || '').split(' ').some(k => k && query.has(k));
  if (me && me.dataset.game && window.TBJSplash && !bare) {
    const s = loadSettings(me.dataset.game, { muted: me.dataset.sound === 'off' });
    splash = window.TBJSplash.play({ muted: s.muted || !s.master, volume: 0.7 * s.master / 100, reducedMotion: s.motion === null ? undefined : s.motion, version: (me.dataset.version || '').replace('{build}', build), loading: { done: loading, progress: () => progress } });
  }

  function create(o) {
    const id = o.id, settings = loadSettings(id, o.defaults);
    let lang = o.lang || 'en', state = 'loading', title = null, feed = null, feedFailed = false, savedAt = 0;
    const t = () => WORDS[lang] || WORDS.en, tx = v => (v && typeof v === 'object' ? v[lang] || v.en : v || '');
    const call = (f, ...a) => (typeof f === 'function' ? f(...a) : f);
    const host = el('div', { id: 'tbj-shell' }); document.body.append(host);
    const version = `v${o.version} (${o.hash || build})`;
    const link = (href, text, cls) => el('a', { href, target: '_blank', rel: 'noopener', className: cls || '', 'aria-label': `${text} (${t().newTab})` }, text);
    const button = (text, go, cls, more) => { const b = el('button', { type: 'button', className: `tbj-button ${cls || ''}`, ...more }, text); b.addEventListener('click', go); return b; };
    const foot = () => el('footer', { className: 'tbj-foot' }, el('span', { className: 'tbj-version' }, version), el('span', {}, t().built));

    // ---------- settings ----------
    const motion = () => (settings.motion === null ? calm.matches : settings.motion);
    function apply() { root.dataset.tbjMotion = motion() ? 'reduce' : 'full'; root.style.setProperty('--tbj-text', settings.text / 100); }
    function set(patch) {
      Object.assign(settings, patch); apply(); write(settingsKey(id), settings);
      for (const f of watchers) f(settings, patch);
    }
    calm.addEventListener('change', () => { apply(); for (const f of watchers) f(settings, {}); });
    apply();
    const level = kind => (settings.muted ? 0 : settings.master * (kind === 'master' ? 100 : settings[kind]) / 1e4);

    // ---------- keys ----------
    const actions = () => call(o.controls) || [];
    const codesOf = a => (typeof settings.keys[a.id] === 'string' ? [settings.keys[a.id]] : a.keys);
    function codeName(code) {
      const known = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Space: { 'zh-Hans': '空格', 'zh-Hant': '空白鍵' }[lang] || 'Space', Minus: '-', Equal: '=', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\', Backquote: '`' };
      return known[code] || code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
    }
    /** Every key code of an action, for games that ask whether a key is held down. */
    const codes = action => { const a = actions().find(x => x.id === action); return a ? codesOf(a) : []; };
    const keyName = action => { const a = actions().find(x => x.id === action); return a ? codeName(codesOf(a)[0]) : ''; };
    /** The action a keydown means, or null: while typing, with a dialog open, or for browser shortcuts. */
    function key(e) {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target && e.target.tagName) && e.target.type !== 'radio') return null;
      const a = actions().find(x => codesOf(x).includes(e.code)); return a ? a.id : null;
    }

    // ---------- panels ----------
    /** A modal panel, built afresh each time it opens. Escape and Back close it. */
    function panel(name, heading, fill, { back = true, closed, cls = '' } = {}) {
      const old = host.querySelector(`dialog[data-panel="${name}"]`); if (old) { old.onclose = null; old.close(); old.remove(); }
      const d = el('dialog', { className: `tbj-panel tbj-${name} ${o.panelClass || ''} ${cls}`, 'data-panel': name, 'aria-label': heading });
      const body = el('div', { className: 'tbj-body' });
      const draw = () => { const at = body.scrollTop; body.replaceChildren(...[fill(d, draw)].flat().filter(Boolean)); body.scrollTop = at; };
      if (back) d.append(el('header', {}, el('h2', {}, heading), button(t().back, () => d.close(), 'tbj-back')));
      d.append(body); draw();
      d.addEventListener('close', () => { d.remove(); if (closed) closed(d.returnValue); if (title && !title.hidden && !host.querySelector('dialog[open]')) drawTitle(); });
      host.append(d); d.showModal(); const first = d.querySelector('nav button, .tbj-back, .tbj-main'); if (first) first.focus({ preventScroll: true }); body.scrollTop = 0; // not the scrolling box itself
      return d;
    }
    function arrows(box) { // up and down walk through a column of buttons
      box.addEventListener('keydown', e => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!step) return;
        const all = [...box.querySelectorAll('button:not(:disabled)')].filter(b => b.offsetParent), i = all.indexOf(document.activeElement);
        e.preventDefault(); all[i < 0 ? 0 : (i + step + all.length) % all.length].focus();
      });
      return box;
    }

    // ---------- main menu ----------
    const unread = () => !!(feed && feed.length && read(`tbj.${id}.news`) !== feed[0].id);
    function drawTitle() {
      if (!title) { title = el('section', { className: `tbj-panel tbj-title ${o.panelClass || ''}`, 'aria-label': o.title }); arrows(title); host.append(title); }
      const had = title.contains(document.activeElement) ? document.activeElement.dataset.go : null, c = call(o.continue);
      const item = (go, text, act, cls) => button(text, act, cls, { 'data-go': go });
      const h1 = el('h1', { 'aria-label': o.title }); if (o.logo) h1.innerHTML = call(o.logo); else h1.textContent = o.title;
      const newsButton = item('news', t().news, openNews); if (unread()) newsButton.append(el('small', { className: 'tbj-new' }, t().isNew));
      const cont = c && item('continue', t().cont, () => { hideMenu(); c.run(); }, 'tbj-main'); if (cont && c.label) cont.append(el('small', {}, c.label));
      title.replaceChildren(h1, o.tagline ? el('p', { className: 'tbj-tagline' }, call(o.tagline)) : '', el('nav', { 'aria-label': o.title },
        cont, item('play', call(o.playLabel) || t().play, play, c ? '' : 'tbj-main'), (call(o.menu) || []).map(m => item(m.id, call(m.label), () => { hideMenu(); m.run(); })), o.saves && item('saves', t().saves, () => openSaves()), item('settings', t().settings, openSettings),
        newsButton, o.tutorial && item('howTo', t().howTo, () => coach(true)), item('credits', t().credits, openCredits)), o.aside ? el('div', { className: 'tbj-aside' }, call(o.aside)) : '', foot());
      if (had) { const b = title.querySelector(`[data-go="${had}"]`); if (b) b.focus({ preventScroll: true }); }
    }
    function showMenu() {
      state = 'menu'; if (o.onMenu) o.onMenu(); drawTitle(); title.hidden = false; title.scrollTop = 0; root.dataset.tbjScreen = 'menu';
      if (!host.querySelector('dialog[open]')) title.querySelector('.tbj-main').focus({ preventScroll: true });
    }
    function hideMenu() { state = 'game'; if (title) title.hidden = true; root.dataset.tbjScreen = 'game'; }
    async function play() { await intro(false); hideMenu(); o.play(); }

    // ---------- settings panel ----------
    function openSettings() {
      let listening = null;
      const stop = () => { if (listening) { removeEventListener('keydown', listening.on, true); listening = null; } };
      const d = panel('settings', t().settings, (dialog, draw) => {
        const w = t(), group = (name, ...kids) => el('section', { 'aria-label': name }, el('h3', {}, name), ...kids);
        const sw = (label, on, change) => { const i = el('input', { type: 'checkbox', role: 'switch', checked: on }); i.addEventListener('change', () => change(i.checked)); return el('label', { className: 'tbj-row' }, el('span', {}, label), i); };
        const slider = (label, k) => {
          const out = el('output', {}, `${settings[k]}%`), i = el('input', { type: 'range', min: '0', max: '100', step: '5', 'aria-label': label }); i.value = settings[k];
          i.addEventListener('input', () => { const was = settings.muted; set({ [k]: +i.value, muted: false }); out.textContent = `${i.value}%`; if (was) dialog.querySelector('[role=switch]').checked = true; });
          return el('label', { className: 'tbj-row tbj-slider' }, el('span', {}, label), i, out);
        };
        const choice = (label, k, items, value, change) => el('fieldset', { className: 'tbj-choice' }, el('legend', {}, label), el('div', {}, items.map(([v, text]) => {
          const i = el('input', { type: 'radio', name: `tbj-${k}`, value: String(v), checked: v === value }); i.addEventListener('change', () => change(v)); return el('label', {}, i, el('span', {}, text));
        })));
        const bind = a => {
          const b = button(listening && listening.id === a.id ? w.press : codeName(codesOf(a)[0]), () => {
            stop();
            const on = e => {
              if (/^(Shift|Control|Alt|Meta|CapsLock)/.test(e.key)) return;
              e.preventDefault(); e.stopImmediatePropagation(); stop();
              if (!/^(Escape|Tab|F\d+)$/.test(e.code)) { // the same key can't do two things: swap them
                const keys = { ...settings.keys }, other = actions().find(x => x.id !== a.id && codesOf(x).includes(e.code)); if (other) keys[other.id] = codesOf(a)[0]; keys[a.id] = e.code; set({ keys });
              }
              draw(); dialog.querySelector(`[data-bind="${a.id}"]`).focus();
            };
            listening = { id: a.id, on }; addEventListener('keydown', on, true); draw(); dialog.querySelector(`[data-bind="${a.id}"]`).focus();
          }, 'tbj-key', { 'data-bind': a.id, 'aria-label': `${call(a.label)}: ${codeName(codesOf(a)[0])}` });
          return el('div', { className: 'tbj-row' }, el('span', {}, call(a.label)), b);
        };
        /** The game's own settings: switches, choices from a list, and sliders. */
        const own = x => {
          const label = call(x.label), note = x.note && el('p', { className: 'tbj-hint' }, call(x.note));
          if (x.type === 'switch') { const row = sw(label, x.value, x.set); if (x.disabled) row.querySelector('input').disabled = true; return [row, note]; }
          if (x.type === 'range') { const i = el('input', { type: 'range', min: String(x.min), max: String(x.max), step: String(x.step), 'aria-label': label }), out = el('output', {}, call(x.show, x.value) ?? ''); i.value = x.value; i.addEventListener('input', () => { x.set(+i.value); out.textContent = call(x.show, +i.value) ?? ''; }); return [el('label', { className: 'tbj-row tbj-slider' }, el('span', {}, label), i, out), note]; }
          const s = el('select', { 'aria-label': label }, x.choices.map(([v, text]) => el('option', { value: v }, text))); s.value = x.value; s.addEventListener('change', () => x.set(s.value)); return [el('label', { className: 'tbj-row' }, el('span', {}, label), s), note];
        };
        const mine = call(o.options) || [], kinds = o.sound || ['music', 'sfx'];
        const langs = o.languages || [[lang, 'English']], pick = el('select', { 'aria-label': w.language, disabled: langs.length < 2 }, langs.map(([v, text]) => el('option', { value: v, lang: v }, text))); pick.value = lang;
        pick.addEventListener('change', () => { if (o.onLanguage) o.onLanguage(pick.value); setLang(pick.value); d.close(); openSettings(); });
        return [
          mine.length > 0 && group(w.game, mine.map(own).flat()),
          kinds.length > 0 && group(w.sound, sw(w.soundOn, !settings.muted, on => set({ muted: !on })), slider(w.master, 'master'), kinds.map(k => slider(w[k], k))),
          o.graphics !== false && group(w.graphics, choice(w.quality, 'quality', [['auto', w.auto], o.ultra && ['ultra', w.ultra], ['high', w.high], ['medium', w.medium], ['low', w.low]].filter(Boolean), settings.quality, v => set({ quality: v })), o.graphicsNote && el('p', { className: 'tbj-hint' }, call(o.graphicsNote))),
          (actions().length > 0 || o.pause) && group(w.controls, actions().map(bind), el('div', { className: 'tbj-row' }, el('span', {}, w.pauseKey), el('span', { className: 'tbj-hint' }, w.fixed)), el('p', { className: 'tbj-hint' }, w.touch),
            actions().length > 0 && button(w.reset, () => { stop(); set({ keys: {} }); draw(); }, 'tbj-small')),
          group(w.access, choice(w.text, 'text', [[100, w.normal], [115, w.large], [130, w.larger]], settings.text, v => set({ text: v })), sw(w.motion, motion(), on => set({ motion: on }))),
          group(w.language, el('label', { className: 'tbj-row' }, el('span', {}, w.language), pick), langs.length < 2 && el('p', { className: 'tbj-hint' }, w.oneLanguage)),
          el('p', { className: 'tbj-hint' }, canStore() ? w.settingsLocal : w.settingsLost), foot(),
        ];
      }, { closed: stop });
      d.addEventListener('cancel', e => { if (listening) e.preventDefault(); });
      return d;
    }

    // ---------- news ----------
    async function fetchNews() {
      if (!o.news) return;
      try {
        const data = typeof o.news === 'string' ? await fetch(o.news, { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }) : o.news;
        feed = data.entries.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)); feedFailed = false;
      } catch { feed = feed || null; feedFailed = !feed; }
      if (title && !title.hidden) drawTitle();
    }
    const day = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(lang === 'en' ? 'en-SG' : lang, { year: 'numeric', month: 'long', day: 'numeric' }); };
    function openNews() {
      const seen = read(`tbj.${id}.news`);
      panel('news', t().news, (d, draw) => {
        const w = t();
        if (!feed) return [el('p', { role: 'status' }, feedFailed || !o.news ? (o.news ? w.newsLost : w.noNews) : '…'), feedFailed && button(w.retry, () => fetchNews().then(draw))];
        if (feed[0]) write(`tbj.${id}.news`, feed[0].id);
        let fresh = seen !== (feed[0] && feed[0].id);
        return [...feed.map(e => {
          if (e.id === seen) fresh = false;
          return el('article', {}, el('p', { className: 'tbj-meta' }, el('span', { className: 'tbj-tag' }, e.type === 'release' ? w.release : w.post), e.version && el('b', {}, `v${e.version}`), el('time', { datetime: e.date }, day(e.date)), fresh && seen && el('span', { className: 'tbj-new' }, w.isNew)),
            el('h3', {}, tx(e.title)), e.text && el('p', {}, tx(e.text)),
            e.changes && el('ul', {}, e.changes.map(c => el('li', {}, el('b', {}, { new: w.added, improved: w.improved, fixed: w.fixed_ }[c.kind]), ' ', tx(c.text)))));
        }), !feed.length && el('p', {}, w.noNews), foot()];
      });
    }

    // ---------- credits ----------
    const bugLink = () => { const u = new URL(`https://github.com/${o.repo}/issues/new`); u.searchParams.set('body', `What happened:\n\n\nWhat I expected:\n\n\n---\n${o.title} ${version}, ${innerWidth}x${innerHeight}, ${lang}`); return link(u.href, t().bug, 'tbj-button'); };
    function openCredits() {
      panel('credits', t().credits, d => [
        ...(call(o.credits) || []), el('div', { className: 'tbj-links' }, o.intro && button(t().watch, () => { d.close(); void intro(true); }), o.repo && bugLink()),
        el('h3', {}, t().more), el('ul', { className: 'tbj-games' }, GAMES.filter(g => g[0] !== id).map(([, name, url, about]) => el('li', {}, link(url, name), el('span', {}, tx(about))))),
        el('div', { className: 'tbj-links' }, link(HUB, t().all), o.itch && link(o.itch, 'itch.io')), foot(),
      ]);
    }

    // ---------- saves ----------
    const slots = (o.saves && o.saves.slots) || 0, slotKey = n => `tbj.${id}.slot.${n}`;
    const saves = {
      /** Every slot, with null for an empty or unreadable one. */
      list: () => Array.from({ length: slots }, (_, i) => { const s = read(slotKey(i + 1)); return s && typeof s.at === 'number' && s.data && (!o.saves.valid || o.saves.valid(s.data)) ? { slot: i + 1, ...s } : null; }),
      latest: () => saves.list().filter(Boolean).sort((a, b) => b.at - a.at)[0] || null,
      write(slot, data, summary) { const at = Date.now(), ok = write(slotKey(slot), { at, summary, data }); mark(ok, at); return ok; },
      remove: slot => forget(slotKey(slot)),
      /** An empty slot, or the one the player agrees to replace; null if they change their mind. */
      free() { const i = saves.list().indexOf(null); return i >= 0 ? Promise.resolve(i + 1) : new Promise(done => openSaves(done)); },
    };
    const badge = (o.saves || o.autosaves) && (o.saves && o.saves.indicator || el('div', { className: 'tbj-saved tbj-saved-default' }));
    if (badge) { badge.classList.add('tbj-saved'); if (!badge.isConnected) host.append(badge); }
    let hide = 0;
    /** For games that keep their own save: shows Saved, or Not saved. */
    const saved = (ok = true) => mark(ok, Date.now());
    function mark(ok, at) {
      const first = !savedAt || at - savedAt > 15000 || !ok; if (ok) savedAt = at;
      if (!badge || !first) return;
      badge.textContent = ok ? t().savedShort : t().notSaved; badge.title = ok ? t().saved : t().gamesLost; badge.classList.toggle('tbj-bad', !ok); badge.classList.add('tbj-on');
      clearTimeout(hide); hide = setTimeout(() => badge.classList.remove('tbj-on'), 2200);
    }
    function openSaves(choose) {
      let picked = null, sure = null;
      panel('saves', t().saves, (d, draw) => {
        const w = t(), twice = (text, ask, key, act) => { const armed = sure === key; const b = button(armed ? ask : text, () => { if (armed) act(); else { sure = key; draw(); d.querySelector(`[data-sure="${key}"]`).focus(); } }, armed ? 'tbj-danger' : '', { 'data-sure': key }); return b; };
        const places = [{ name: w.saves, where: canStore() ? 'local' : 'none', note: canStore() ? w.gamesLocal : w.gamesLost }, ...(call(o.saves.places) || [])];
        return [choose && el('p', {}, w.pickSlot),
          el('ol', { className: 'tbj-slots' }, saves.list().map((s, i) => el('li', {}, el('div', {}, el('small', {}, w.slot(i + 1)), el('b', {}, s ? tx(s.summary.title) : w.empty), s && el('small', {}, [tx(s.summary.detail), new Date(s.at).toLocaleString(lang === 'en' ? 'en-SG' : lang, { dateStyle: 'medium', timeStyle: 'short' })].filter(Boolean).join(' · '))),
            s && el('div', { className: 'tbj-links' }, choose ? twice(w.replace, w.replaceSure, `r${i}`, () => { picked = i + 1; d.close(); })
              : [button(w.load, () => { d.close(); hideMenu(); o.saves.load(i + 1, s.data); }, 'tbj-main'), twice(w.del, w.delSure, `d${i}`, () => { sure = null; saves.remove(i + 1); draw(); })])))),
          el('h3', {}, w.where), el('ul', { className: 'tbj-places' }, places.map(p => el('li', {}, el('span', {}, el('b', {}, tx(p.name)), el('span', { className: `tbj-tag tbj-at-${p.where}` }, w[p.where])), p.note && el('small', {}, tx(p.note))))), foot()];
      }, { closed: () => { if (choose) choose(picked); } });
    }

    // ---------- pause ----------
    let pausePanel = null;
    /** Opens the pause menu. `live` games carry on behind it, and can't be restarted. */
    function pause() {
      if (pausePanel || document.querySelector('dialog[open]')) return;
      const live = !!call(o.pause.live);
      if (!live && o.pause.stop) o.pause.stop();
      let next = null; const leave = act => () => { next = act; pausePanel.close(); };
      pausePanel = panel('pause', t().paused, d => {
        const w = t();
        return [el('h2', {}, live ? o.title : w.paused), live && el('p', { className: 'tbj-hint' }, w.liveNote),
          !live && badge && el('p', { className: 'tbj-hint' }, savedAt ? w.savedAt(new Date(savedAt).toLocaleTimeString(lang === 'en' ? 'en-SG' : lang, { timeStyle: 'short' })) : canStore() ? '' : w.gamesLost),
          arrows(el('nav', { 'aria-label': w.paused }, button(w.resume, () => d.close(), 'tbj-main'), !live && o.pause.restart && button(w.restart, () => confirm(w.restartAsk, w.restartText, w.yesRestart, w.no, leave(o.pause.restart))), (call(o.pause.extra) || []).map(x => button(call(x.label), leave(x.run))),
            button(w.settings, openSettings), o.tutorial && button(w.howTo, () => coach(true)), button(w.quit, leave(o.pause.quit)))), foot()];
      }, { back: false, closed: () => { pausePanel = null; if (o.pause.go) o.pause.go(); if (next) next(); } });
    }
    function confirm(heading, text, yes, no, act) {
      panel('confirm', heading, d => [el('h2', {}, heading), el('p', {}, text), el('div', { className: 'tbj-links' }, button(no, () => d.close(), 'tbj-main'), button(yes, () => { d.close(); act(); }))], { back: false });
    }
    addEventListener('keydown', e => { // Escape in a dialog closes that dialog, so it never gets here
      if (e.key === 'Escape' && !e.repeat && !e.defaultPrevented && state === 'game' && !document.querySelector('dialog[open]') && o.pause && call(o.pause.can) !== false) { e.preventDefault(); pause(); }
    });

    // ---------- tutorial: cards that point at things ----------
    const flag = name => `tbj.${id}.${name}`;
    /** Shows the steps. Without `again` only the first time ever. Resolves when it's over. */
    function coach(again) {
      if (!o.tutorial || !again && read(flag('taught'))) return Promise.resolve();
      const steps = call(o.tutorial); let i = 0; write(flag('taught'), true);
      return new Promise(done => {
        const ring = el('div', { className: 'tbj-ring' }), card = el('div', { className: `tbj-card ${o.panelClass || ''}`, 'aria-live': 'polite' }), d = el('dialog', { className: 'tbj-coach', 'aria-label': t().howTo }, ring, card);
        const place = () => {
          const target = steps[i].target && document.querySelector(steps[i].target), r = target && target.getBoundingClientRect(), seen = r && r.width > 0 && r.right > 0 && r.left < innerWidth && !target.closest('[hidden]') && (state === 'game');
          ring.hidden = !seen; card.style.left = card.style.top = ''; card.classList.toggle('tbj-centre', !seen); if (!seen) return;
          const pad = 6; Object.assign(ring.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + 2 * pad}px`, height: `${r.height + 2 * pad}px` });
          const c = card.getBoundingClientRect(), gap = 16, fit = (v, size, max) => Math.max(10, Math.min(max - size - 10, v));
          const spots = [[r.left + r.width / 2 - c.width / 2, r.top - c.height - gap], [r.left + r.width / 2 - c.width / 2, r.bottom + gap], [r.left - c.width - gap, r.top + r.height / 2 - c.height / 2], [r.right + gap, r.top + r.height / 2 - c.height / 2]]
            .map(([x, y], k) => (k < 2 ? [fit(x, c.width, innerWidth), y] : [x, fit(y, c.height, innerHeight)]));
          const at = spots.find(([x, y]) => x >= 8 && y >= 8 && x + c.width <= innerWidth - 8 && y + c.height <= innerHeight - 8);
          if (at) { const z = settings.text / 100; card.style.left = `${at[0] / z}px`; card.style.top = `${at[1] / z}px`; } else card.classList.add('tbj-centre');
        };
        const draw = () => {
          const w = t(), s = steps[i], last = i === steps.length - 1, next = button(last ? w.done : w.next, () => { if (last) d.close(); else { i++; draw(); } }, 'tbj-main');
          card.replaceChildren(el('small', {}, w.of(i + 1, steps.length)), el('h2', {}, tx(s.title)), el('p', {}, tx(s.text)), el('div', { className: 'tbj-links' }, next, !last && button(w.skip, () => d.close())));
          place(); next.focus({ preventScroll: true });
        };
        addEventListener('resize', place);
        d.addEventListener('close', () => { removeEventListener('resize', place); d.remove(); done(); });
        host.append(d); d.showModal(); draw();
      });
    }

    // ---------- intro: still pictures with words ----------
    function intro(again) {
      if (!o.intro || !again && read(flag('intro'))) return Promise.resolve();
      const scenes = call(o.intro); let i = 0; write(flag('intro'), true);
      return new Promise(done => {
        const d = el('dialog', { className: 'tbj-intro', 'aria-label': t().watch });
        const draw = () => {
          const w = t(), s = scenes[i], last = i === scenes.length - 1, next = button(last ? w.begin : w.next, step, 'tbj-main');
          d.replaceChildren(s.image ? el('img', { src: s.image, alt: '' }) : '', el('div', { className: 'tbj-caption' }, el('p', { 'aria-live': 'polite' }, tx(s.text)), el('div', { className: 'tbj-links' }, el('small', {}, w.of(i + 1, scenes.length)), !last && button(w.skip, () => d.close()), next)));
          next.focus({ preventScroll: true });
        };
        const step = () => { if (i === scenes.length - 1) d.close(); else { i++; draw(); } };
        d.addEventListener('click', e => { if (e.target.tagName === 'IMG' || e.target === d) step(); });
        d.addEventListener('close', () => { d.remove(); done(); });
        for (const s of scenes) if (s.image) new Image().src = s.image;
        host.append(d); d.showModal(); draw();
      });
    }

    // ---------- which way up ----------
    if (o.orientation === 'landscape' || o.orientation === 'portrait') {
      const wrong = matchMedia(`(pointer: coarse) and (orientation: ${o.orientation === 'landscape' ? 'portrait' : 'landscape'})`); let shown = null, waived = false;
      const check = () => {
        if (wrong.matches && !waived && !shown) {
          if (state === 'game' && o.pause && o.pause.stop && !call(o.pause.live)) o.pause.stop();
          shown = el('div', { className: 'tbj-turn', role: 'alertdialog', 'aria-label': t().turn }, el('div', { className: 'tbj-phone', 'aria-hidden': 'true' }), el('h2', {}, t().turn), el('p', {}, o.orientation === 'landscape' ? t().turnLandscape : t().turnPortrait), button(t().anyway, () => { waived = true; check(); }));
          host.append(shown);
        } else if (shown && (!wrong.matches || waived)) { shown.remove(); shown = null; if (state === 'game' && !pausePanel && o.pause && o.pause.go) o.pause.go(); }
      };
      wrong.addEventListener('change', check); check();
    }

    // ---------- the game's side ----------
    function setLang(v) { lang = v; if (title && !title.hidden) drawTitle(); }
    void fetchNews();
    return {
      bare, settings, set, level, motion, key, keyName, codes, saves, saved, pause, coach, intro, setLang, openSettings, openNews, openCredits, openSaves: () => openSaves(), hideMenu,
      get screen() { return state; },
      onChange(f) { watchers.push(f); },
      progress(p) { progress = p; },
      /** The game is loaded. Shows the main menu, or leaves the screen to the game, and resolves once the splash is gone. */
      async start({ menu = true } = {}) {
        progress = 1; if (bare) { state = 'game'; loaded(); return; }
        if (menu) showMenu(); else hideMenu();
        loaded(); await splash;
        if (menu && state === 'menu' && !host.querySelector('dialog[open]')) title.querySelector('.tbj-main').focus({ preventScroll: true });
      },
      /** Loading failed: take the splash away so the game's own message can be read. */
      fail() { state = 'failed'; if (title) title.hidden = true; loaded(); },
      menu() { if (!bare) showMenu(); },
    };
  }

  window.TBJShell = { version: VERSION, create, bare };
})();
