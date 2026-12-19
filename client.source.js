window.__ModuleLoader__.load({
  id: 'dsh-Tipsy-Drift',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const [probe, squash, music, masks] = __LOCAL_MEDIA__;
    // The chin follows the perimeter. Ease through 45 degrees at each corner.
    function pose(w, h, phase, reacting) {
      const s = Math.min(148, Math.max(88, w * .104), w * .3, h * .3);
      const perimeter = 2 * (w + h);
      const d = (phase * perimeter + w / 2) % perimeter;
      const turns = [0, w, w + h, 2 * w + h, perimeter];
      let side = 0;
      while (side < 3 && d >= turns[side + 1]) side++;
      const u = d - turns[side], v = turns[side + 1] - d;
      const ease = t => t * t * (3 - 2 * t);
      const r = Math.min(s * .4, w * .16, h * .16);
      const turn = u < r ? ease(.5 + u/(2*r)) - 1 : v < r ? ease(.5 - v/(2*r)) : 0;
      const a = (side + turn) * Math.PI / 2;
      const anchorX = [w - u, 0, u, w][side];
      const anchorY = [h, h - u, 0, u][side];
      // Place the lower-face/chin pivot directly on the frame edge. The
      // upright head then always points inward, including while turning.
      if (!reacting) return {x: anchorX, y: anchorY, a, s, pivot: .72};
      // Keep the entire rotated reaction frame inside the viewport.
      const pad = s * (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))) / 2;
      return {x: Math.max(pad, Math.min(w - pad, anchorX)),
        y: Math.max(pad, Math.min(h - pad, anchorY)), a, s, pivot: .5};
    }

    function Menu({point, close, t, bgm, speed, setSpeed, triggerRef}) {
      const state = React.useSyncExternalStore(bgm.subscribe, bgm.get);
      const menuRef = React.useRef(null);
      React.useLayoutEffect(() => {
        const doc = menuRef.current?.ownerDocument;
        const win = doc?.defaultView;
        if (!doc || !win) return undefined;
        const first = win.requestAnimationFrame(() => menuRef.current?.querySelector('input[type="radio"]:checked')?.focus());
        const outside = event => { if (!menuRef.current?.contains(event.target)) close(); };
        const lostFocus = () => close();
        const keydown = event => {
          if (event.key === 'Escape') {
            event.preventDefault(); event.stopPropagation(); close(); triggerRef.current?.focus({preventScroll:true});
          }
        };
        doc.addEventListener('pointerdown', outside, true);
        doc.addEventListener('focusin', outside, true);
        doc.addEventListener('keydown', keydown, true);
        doc.addEventListener('visibilitychange', lostFocus);
        win.addEventListener('blur', lostFocus);
        win.addEventListener('resize', close);
        return () => {
          win.cancelAnimationFrame(first);
          doc.removeEventListener('pointerdown', outside, true);
          doc.removeEventListener('focusin', outside, true);
          doc.removeEventListener('keydown', keydown, true);
          doc.removeEventListener('visibilitychange', lostFocus);
          win.removeEventListener('blur', lostFocus);
          win.removeEventListener('resize', close);
        };
      }, []);
      const [position, setPosition] = React.useState({left: point.x + 8, top: point.y + 8});
      React.useLayoutEffect(() => {
        const node = menuRef.current;
        if (!node) return undefined;
        const win = node.ownerDocument.defaultView;
        const rect = node.getBoundingClientRect();
        const width = Math.min(rect.width, Math.max(1, win.innerWidth - 16));
        const height = Math.min(rect.height, Math.max(1, win.innerHeight - 16));
        const left = point.x + width + 16 > win.innerWidth ? point.x - width - 8 : point.x + 8;
        const top = point.y + height + 16 > win.innerHeight ? point.y - height - 8 : point.y + 8;
        setPosition({left: Math.max(8, Math.min(win.innerWidth - width - 8, left)),
          top: Math.max(8, Math.min(win.innerHeight - height - 8, top))});
        return undefined;
      }, [point.x, point.y]);
      const choices = [[0, t('still')], [0.5, '0.5×'], [0.75, '0.75×'], [1, '1×'], [1.5, '1.5×'], [2, '2×']];
      const item = {display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', boxSizing: 'border-box',
        minHeight: 34, padding: '6px 9px', color: 'var(--dsw-alias-label-primary)', background: 'transparent',
        border: 0, borderRadius: 7, font: 'inherit', textAlign: 'left', cursor: 'pointer'};
      return h('section', {ref: menuRef, role: 'dialog', 'aria-label': t('menu'),
        onPointerDown: e => e.stopPropagation(), onClick: e => e.stopPropagation(),
        style: {position: 'fixed', left: position.left, top: position.top, zIndex: 10000, width: 232, maxWidth: 'calc(100vw - 16px)',
          maxHeight: 'calc(100vh - 16px)', overflowY: 'auto', boxSizing: 'border-box', padding: 8,
          color: 'var(--dsw-alias-label-primary)', background: 'var(--dsw-alias-bg-overlay)',
          border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 12,
          boxShadow: '0 4px 18px var(--dsw-alias-border-l2)', WebkitAppRegion: 'no-drag', pointerEvents: 'auto', font: '13px/1.35 system-ui, sans-serif'}} ,
        h('fieldset', {style: {minWidth: 0, margin: 0, padding: 0, border: 0}},
          h('legend', {style: {padding: '5px 9px 7px', color: 'var(--dsw-alias-label-secondary)', fontSize: 12}}, t('speed')),
          ...choices.map(([value,label]) => h('label', {key: value, style: {...item, justifyContent: 'flex-start', gap: 9, background: speed === value ? 'var(--dsw-alias-bg-layer-2)' : 'transparent'}},
            h('input', {type: 'radio', name: 'dsh-Tipsy-Drift-speed', value, checked: speed === value,
              onChange: () => setSpeed(value),
              onClick: e => { if (e.detail > 0) { setSpeed(value); close(); triggerRef.current?.focus({preventScroll:true}); } }}), label))),
        h('div', {style: {height: 1, margin: '7px 2px', background: 'var(--dsw-alias-border-l1)'}}),
        h('button', {type: 'button', role: 'switch', 'aria-label': t('bgm'), 'aria-checked': state === 'on' || state === 'loading',
          onClick: () => { bgm.toggle(); }, style: item},
          h('span', null, '♫ ', t('bgm')),
          h('span', {'aria-live': 'polite', style: {color: state === 'on' ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-label-secondary)'}},
            state === 'on' ? t('on') : state === 'loading' ? t('loading') : state === 'retry' ? t('retry') : t('off'))));
    }

    function Pet({reduced, t, bgm}) {
      const ref = React.useRef(null);
      const command = React.useRef(null);
      const [probeFailed, setProbeFailed] = React.useState(false);
      const [squashFailed, setSquashFailed] = React.useState(false);
      const squashFailedRef = React.useRef(squashFailed);
      squashFailedRef.current = squashFailed;
      const [menu, setMenu] = React.useState(null);
      const [speed, updateSpeed] = React.useState(1);
      const speedRef = React.useRef(speed);
      // Menu dismissal schedules the next frame before React commits the selection.
      const setSpeed = value => {
        speedRef.current = value;
        updateSpeed(value);
      };
      const menuOpenRef = React.useRef(false);
      const suppressClickUntilRef = React.useRef(0);
      const longPressTimerRef = React.useRef(0);
      const touchStartRef = React.useRef(null);
      const releasePointer = () => {
        window.clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = 0;
        touchStartRef.current = null;
        command.current?.('release');
      };
      const triggerRef = ref;
      const closeMenu = () => {
        menuOpenRef.current = false;
        setMenu(null);
        command.current?.('menu-close');
      };
      const openMenu = (x, y) => {
        window.clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = 0;
        if (menuOpenRef.current) return;
        menuOpenRef.current = true;
        command.current?.('menu-open');
        setMenu({x, y});
      };
      React.useEffect(() => () => bgm.stop(), [bgm]);
      React.useLayoutEffect(() => {
        if (probeFailed) return undefined;
        const node = ref.current;
        if (!node) return;
        const doc = node.ownerDocument, win = doc.defaultView;
        let phase = 0, idle = 0, action = -1, last = null, raf = 0, pressed = false;
        let width, height, previous = -1, lastMode = null;
        function paint() {
          if (width < 1 || height < 1) return;
          const active = action >= 0;
          const {x, y, a, s, pivot} = pose(width, height, phase, active);
          const frame = active ? Math.min(23, Math.floor(action * .024)) : reduced ? 0 : Math.floor(idle * .024) % 6;
          if (active !== lastMode) {
            node.style.transformOrigin = `50% ${pivot * 100}%`;
            node.style.backgroundImage = `url("${active ? squash : probe}")`;
            node.style.backgroundSize = `${active ? 2400 : 600}% 100%`;
            previous = -1;
            lastMode = active;
          }
          if (frame !== previous) {
            node.style.backgroundPosition = `${frame * 100 / (active ? 23 : 5)}% 0`;
            node.style.clipPath = masks[active ? 6 + frame : frame];
            previous = frame;
          }
          node.style.transform = `translate3d(${x - s/2}px,${y - s*pivot}px,0) rotate(${a}rad)`;
        }
        const cruising = () => !reduced && speedRef.current > 0;
        function schedule() {
          if (!raf && !menuOpenRef.current && !doc.hidden && (cruising() || action >= 0)) raf = win.requestAnimationFrame(tick);
        }
        function tick(now) {
          raf = 0;
          const dt = last === null ? 0 : Math.max(0, now - last);
          last = now;
          if (menuOpenRef.current) return;
          if (action >= 0) {
            action += dt;
            if (action >= 1000) action = -1;
          } else if (!pressed && cruising()) {
            phase = (phase + dt * speedRef.current / 26000) % 1;
            idle = (idle + dt) % 250;
          }
          paint();
          schedule();
        }
        function resize() {
          width = win.innerWidth; height = win.innerHeight;
          const {s} = pose(Math.max(1, width), Math.max(1, height), phase, false);
          node.style.width = node.style.height = `${s}px`;
          paint();
        }
        function visibility() {
          win.clearTimeout(longPressTimerRef.current);
          last = null; pressed = false;
          win.cancelAnimationFrame(raf); raf = 0; schedule();
        }
        command.current = type => {
          if (type === 'hold') pressed = true;
          if (type === 'release') { pressed = false; last = win.performance.now(); schedule(); }
          if (type === 'menu-open') { win.cancelAnimationFrame(raf); raf = 0; }
          if (type === 'menu-close') { pressed = false; last = win.performance.now(); schedule(); }
          if (type === 'squash-error') { action = -1; lastMode = null; paint(); schedule(); }
          if (type === 'play' && !squashFailedRef.current) { action = 0; last = win.performance.now(); paint(); schedule(); }
        };
        win.addEventListener('resize', resize);
        doc.addEventListener('visibilitychange', visibility);
        win.addEventListener('blur', visibility);
        resize(); schedule();
        return () => {
          command.current = null;
          win.cancelAnimationFrame(raf);
          win.clearTimeout(longPressTimerRef.current);
          longPressTimerRef.current = 0;
          win.removeEventListener('resize', resize);
          doc.removeEventListener('visibilitychange', visibility);
          win.removeEventListener('blur', visibility);
        };
      }, [reduced, probeFailed]);
      const hint = t(squashFailed ? 'petNoSquash' : 'pet');
      return h('div', {style: {position: 'fixed', inset: 0, overflow: 'clip', pointerEvents: 'none'}},
        h('img', {hidden: true, alt: '', src: probe, onError: () => {
          setProbeFailed(true); bgm.stop(); menuOpenRef.current = false; setMenu(null);
        }}),
        h('img', {hidden: true, alt: '', src: squash, onError: () => {
          setSquashFailed(true); command.current?.('squash-error');
        }}),
        !probeFailed && h('button', {ref, type: 'button', title: hint, 'aria-label': hint, 'aria-haspopup': 'dialog', 'aria-expanded': !!menu,
          onPointerDown(e) {
            if (!e.isPrimary || (e.button !== 0 && e.button !== 2)) return;
            suppressClickUntilRef.current = 0;
            e.stopPropagation(); command.current?.('hold');
            e.currentTarget.setPointerCapture(e.pointerId);
            if (e.pointerType === 'touch') {
              const x = e.clientX, y = e.clientY;
              touchStartRef.current = {x, y, moved: false};
              longPressTimerRef.current = window.setTimeout(() => {
                suppressClickUntilRef.current = Date.now() + 1000;
                openMenu(x, y);
              }, 520);
            }
          },
          onPointerMove(e) {
            const start = touchStartRef.current;
            if (e.pointerType !== 'touch' || !e.isPrimary || !start || Math.hypot(e.clientX - start.x, e.clientY - start.y) < 10) return;
            window.clearTimeout(longPressTimerRef.current);
            longPressTimerRef.current = 0;
            start.moved = true;
            suppressClickUntilRef.current = Date.now() + 1000;
          },
          onPointerUp(e) { if (e.isPrimary) releasePointer(); },
          onLostPointerCapture(e) { if (e.isPrimary) releasePointer(); },
          onPointerCancel(e) { if (e.isPrimary) releasePointer(); },
          onClick(e) {
            e.stopPropagation();
            if (menuOpenRef.current || Date.now() < suppressClickUntilRef.current) { e.preventDefault(); suppressClickUntilRef.current = 0; return; }
            command.current?.('play');
          },
          onContextMenu(e) {
            e.preventDefault(); e.stopPropagation(); e.nativeEvent.stopImmediatePropagation();
            if (!menuOpenRef.current && !touchStartRef.current?.moved) openMenu(e.clientX, e.clientY);
          },
          onKeyDown(e) {
            if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
              e.preventDefault(); e.stopPropagation();
              const r = e.currentTarget.getBoundingClientRect();
              openMenu(r.left + r.width / 2, r.top + r.height / 2);
            }
          },
          style: {position: 'absolute', left: 0, top: 0, border: 0, borderRadius: 0, padding: 0, margin: 0,
            minWidth: 0, minHeight: 0, appearance: 'none', backgroundColor: 'transparent', backgroundRepeat: 'no-repeat',
            pointerEvents: 'auto', cursor: 'pointer', userSelect: 'none', touchAction: 'none', willChange: 'transform', WebkitAppRegion: 'no-drag'}
        }), menu && h(Menu, {point: menu, close: closeMenu, t, bgm, speed, setSpeed, triggerRef}));
    }

    function player() {
      let audio = null, state = 'off';
      const listeners = new Set();
      const notify = next => { state = next; for (const update of listeners) update(); };
      function stop(next = 'off') {
        const old = audio; audio = null;
        if (old) {
          old.onplaying = old.onerror = old.onpause = null;
          old.pause(); old.removeAttribute('src'); old.load();
        }
        notify(next);
      }
      function toggle() {
        if (audio) return stop();
        const track = new Audio(); audio = track;
        const fail = () => { if (track === audio) stop('retry'); };
        track.volume = .28; track.loop = true;
        track.onerror = fail;
        track.onplaying = () => { if (track === audio) notify('on'); };
        track.onpause = () => { if (track === audio) stop(); };
        notify('loading');
        try { track.src = music; track.play().catch(fail); } catch { fail(); }
      }
      return {toggle, stop, get: () => state, subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }};
    }
    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const bgm = player();
        ctx.effect(() => () => bgm.stop());
        const ns = 'tipsyDriftControl';
        ctx.effect(() => ctx.locale.register(ns, {
          zh: {pet: '左键播放拉长压扁；右键或长按打开设置（键盘：Shift+F10）', petNoSquash: '右键、长按或 Shift+F10 打开设置；压扁动画暂不可用', menu: 'dsh-Tipsy-Drift 设置', speed: '巡游速度', still: '静止', bgm: '背景音乐', off: '关闭', on: '播放中', loading: '加载中', retry: '重试'},
          en: {pet: 'Click to stretch and squash; right-click or long-press for settings (Shift+F10)', petNoSquash: 'Right-click, long-press, or press Shift+F10 for settings; squash animation unavailable', menu: 'dsh-Tipsy-Drift settings', speed: 'Patrol speed', still: 'Still', bgm: 'Background music', off: 'Off', on: 'Playing', loading: 'Loading', retry: 'Retry'}
        }));
        const t = ctx.locale.bind(ns);
        const subscribe = fn => ctx.locale.subscribe(fn), get = () => ctx.locale.getSnapshot();
        function Overlay(props) {
          React.useSyncExternalStore(subscribe, get);
          return h(Pet, {t, bgm, reduced: props.useMediaQuery('(prefers-reduced-motion: reduce)')});
        }
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({name: 'shell.overlay', id: 'dsh-Tipsy-Drift', order: 100}, Overlay));
      }
    };
  }
});
