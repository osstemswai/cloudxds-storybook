/* Cloud X DS 컴포넌트 동작 — tools/build/build-components-js.py 생성물. 직접 고치지 않는다.
   원본: Component/<이름>.md 「스크립트 > 코드」
   tokens.css · components.css 다음에 불러온다. 이벤트는 ds-<이름>(detail에 값). */
(function () {
  "use strict";
  if (window.CXDS_BEHAVIORS && window.CXDS_BEHAVIORS.__built) return;
  var B = window.CXDS_BEHAVIORS = {};
  Object.defineProperty(B, "__built", { value: true });

  /* ══ Accordion ══ */
  (function () {
/**
 * Accordion 동작 — 머리 버튼마다 펼침 토글을 붙입니다.
 *   enhanceAccordion(document.querySelector('.acc'), {
 *     onToggle: o => console.log(o.expanded, o.label)
 *   });
 */
function enhanceAccordion(el, { onToggle } = {}) {
  if (el.dataset.enhanced) return;
  el.dataset.enhanced = '1';
  el.querySelectorAll('.acc__head').forEach((head) => {
    head.addEventListener('click', () => {
      const next = head.getAttribute('aria-expanded') !== 'true';
      head.setAttribute('aria-expanded', String(next));
      const label = head.querySelector('.acc__label');
      if (onToggle) onToggle({ expanded: next, label: label ? label.textContent.trim() : '' });
    });
  });
}
  B["Accordion"] = { enhance: enhanceAccordion, selector: ".acc", events: ["toggle"] };
  })();

  /* ══ ColorPicker ══ */
  (function () {
/**
 * ColorPicker(palette 모드) 동작 — WAI-ARIA radiogroup 패턴으로 견본 하나만 고르게 합니다.
 *   enhanceColorpicker(document.querySelector('.cpk'), { onChange: o => console.log(o.value) });
 * 견본의 값은 data-value, 없으면 배경색(style.background)을 씁니다.
 */
function enhanceColorpicker(cpk, { onChange } = {}) {
  if (cpk.dataset.enhanced) return;
  cpk.dataset.enhanced = '1';
  const group = cpk.querySelector('.cpk__palette');
  if (!group) return;
  const items = () => [...group.querySelectorAll('.cpk__swatch')];
  const usable = el => !el.disabled;
  function roving() {
    const checked = items().find(el => el.getAttribute('aria-checked') === 'true');
    items().forEach(el => el.tabIndex = el === (checked || items().find(usable)) ? 0 : -1);
  }
  function choose(el) {
    if (!el || !usable(el)) return;
    items().forEach(x => x.setAttribute('aria-checked', x === el ? 'true' : 'false'));
    roving();
    el.focus();
    onChange?.({ value: el.dataset.value || el.style.background, label: el.getAttribute('aria-label') || '' });
  }
  group.addEventListener('click', e => { const el = e.target.closest('.cpk__swatch'); if (el) choose(el); });
  group.addEventListener('keydown', e => {
    const all = items(); const i = all.indexOf(document.activeElement);
    if (i < 0) return;
    const step = d => { let n = i; for (let k = 0; k < all.length; k++) { n = (n + d + all.length) % all.length; if (usable(all[n])) return n; } return i; };
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); all[step(1)].focus(); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); all[step(-1)].focus(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(document.activeElement); }
  });
  items().forEach(el => el.addEventListener('focus', () => { items().forEach(x => x.tabIndex = x === el ? 0 : -1); }));
  roving();
}
  B["ColorPicker"] = { enhance: enhanceColorpicker, selector: ".cpk", events: ["change"] };
  })();

  /* ══ DatePicker ══ */
  (function () {
/**
 * DatePicker 동작 — 빈 `.cal`(또는 `.datefield` 안의 `.cal`)에 머리줄·요일·날짜 칸을 그려 넣고
 * 달 이동 · 오늘 · 날짜 선택(single · range)을 붙입니다. 방향키 이동은 WAI-ARIA grid 패턴을 준용합니다.
 *   enhanceCalendar(document.querySelector('.cal'), { onChange: o => console.log(o.value) });
 * 상태는 data 속성으로 읽고 씁니다: data-view · data-selection · data-month · data-value · data-start · data-end
 * (data-today · data-holidays · data-disabled-dates는 읽기만 합니다. 날짜는 모두 YYYY-MM-DD)
 */
function enhanceCalendar(root, { onChange } = {}) {
  if (root.dataset.enhanced) return;
  root.dataset.enhanced = '1';
  const field = root.classList.contains('datefield') ? root : null;
  const cal = field ? field.querySelector('.cal') : root;
  if (!cal) return;

  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const addMonths = (d, n) => { const t = new Date(d.getFullYear(), d.getMonth() + n, 1);
    return new Date(t.getFullYear(), t.getMonth(), Math.min(d.getDate(), new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate())); };
  const list = s => (s || '').split(',').map(x => x.trim()).filter(Boolean);
  const long = d => d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';

  const now = new Date();
  const today = parse(cal.dataset.today) || new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const holidays = new Set(list(cal.dataset.holidays));
  const off = new Set(list(cal.dataset.disabledDates));
  const range = cal.dataset.selection === 'range';
  let view = cal.dataset.view || 'day';
  let value = range ? null : parse(cal.dataset.value);
  let start = range ? parse(cal.dataset.start) : null;
  let end = range ? parse(cal.dataset.end) : null;
  const anchor = value || start;
  let cur = parse((cal.dataset.month || '') + '-01') || new Date((anchor || today).getFullYear(), (anchor || today).getMonth(), 1);
  let pick = anchor ? { y: anchor.getFullYear(), m: anchor.getMonth() } : null;   // 월·연 view에서 고른 칸
  const SPRITE = document.querySelector('symbol[id="i-00_arrow-left"]') ? '' : 'Icon/sprite.svg';   // 페이지에 스프라이트가 있으면 그것을 씁니다

  const arrow = (act, name, dir) => '<button class="btn btn--icon-only" type="button" data-tone="neutral" data-variant="text" data-size="sm" data-act="' + act
    + '" aria-label="' + name + '"><svg class="btn__icon" viewBox="0 0 20 20" aria-hidden="true"><use href="' + SPRITE + '#i-00_arrow-' + dir
    + '"/></svg><span class="focus-ring"></span></button>';
  const unitBtn = (key, text, isToday, isSel) => '<button class="cal__unit" type="button" data-unit="' + key + '"' + (isToday ? ' data-today' : '')
    + (isSel ? ' aria-selected="true"' : '') + '>' + text + '<span class="focus-ring"></span></button>';
  const cellBtn = d => {
    const key = ymd(d), dow = d.getDay();
    let type = d.getMonth() !== cur.getMonth() ? 'outside' : (holidays.has(key) || dow === 0) ? 'holiday' : dow === 6 ? 'saturday' : 'day';
    const chosen = range ? (start && +d === +start) || (end && +d === +end) : value && +d === +value;
    const band = range && start && end && start < end;
    if (band && d > start && d < end) type = 'range';
    return '<button class="cal__cell" type="button" role="gridcell" data-type="' + type + '" data-date="' + key + '"'
      + (+d === +today ? ' data-today' : '') + (chosen ? ' aria-selected="true"' : '')
      + (band && +d === +start ? ' data-range="start"' : '') + (band && +d === +end ? ' data-range="end"' : '')
      + (off.has(key) ? ' disabled' : '') + '>' + d.getDate() + '<span class="focus-ring"></span></button>';
  };

  function render(focusSel) {
    const a = document.activeElement;
    const keep = focusSel || (cal.contains(a) ? (a.dataset.act ? '[data-act="' + a.dataset.act + '"]' : a.dataset.date ? '[data-date="' + a.dataset.date + '"]' : a.dataset.unit ? '[data-unit="' + a.dataset.unit + '"]' : '') : '');
    const y = cur.getFullYear(), m = cur.getMonth();
    const title = view === 'day' ? y + '-' + pad(m + 1) : view === 'month' ? String(y) : (y - 6) + ' – ' + (y + 5);   // Figma 제목: 2026-09 · 2026 · 2020 – 2031
    const names = { day: ['이전 달', '다음 달'], month: ['이전 해', '다음 해'], year: ['이전 12년', '다음 12년'] }[view];
    let body;
    if (view === 'day') {
      const first = addDays(new Date(y, m, 1), -new Date(y, m, 1).getDay());   // 앞 달 칸부터 6주
      body = '<div class="cal__grid" role="grid" aria-label="' + y + '년 ' + (m + 1) + '월"><div class="cal__weekdays" role="row">'
        + [...'일월화수목금토'].map((w, i) => '<span class="cal__weekday" role="columnheader"' + (i === 0 ? ' data-day="sun"' : i === 6 ? ' data-day="sat"' : '') + '>' + w + '</span>').join('') + '</div>'
        + [0, 1, 2, 3, 4, 5].map(w => '<div class="cal__week" role="row">' + [0, 1, 2, 3, 4, 5, 6].map(i => cellBtn(addDays(first, w * 7 + i))).join('') + '</div>').join('') + '</div>';
    } else {
      const items = [...Array(12).keys()].map(i => view === 'month'
        ? unitBtn(i, (i + 1) + '월', today.getFullYear() === y && today.getMonth() === i, !!pick && pick.y === y && pick.m === i)
        : unitBtn(y - 6 + i, String(y - 6 + i), today.getFullYear() === y - 6 + i, !!pick && pick.y === y - 6 + i));
      body = '<div class="cal__units">' + [0, 1, 2].map(r => '<div class="cal__row">' + items.slice(r * 4, r * 4 + 4).join('') + '</div>').join('') + '</div>';
    }
    cal.innerHTML = '<div class="cal__header">' + arrow('prev', names[0], 'left')
      + '<div class="cal__title"><span class="cal__label" aria-live="polite">' + title + '</span></div>' + arrow('next', names[1], 'right')
      + '<button class="btn" type="button" data-tone="neutral" data-variant="outline" data-size="sm" data-act="today"><span class="btn__label">오늘</span><span class="focus-ring"></span></button></div>' + body;
    // 칸 하나만 탭 순서에 둡니다(고른 칸 → 오늘 → 첫 칸)
    const items = [...cal.querySelectorAll('.cal__cell:not(:disabled), .cal__unit')];
    const home = cal.querySelector('[aria-selected="true"]') || cal.querySelector('[data-today]') || cal.querySelector('.cal__cell:not([data-type="outside"]):not(:disabled)') || items[0];
    cal.querySelectorAll('.cal__cell, .cal__unit').forEach(el => el.tabIndex = el === home ? 0 : -1);
    if (keep) cal.querySelector(keep)?.focus();
    cal.dataset.view = view;
    cal.dataset.month = y + '-' + pad(m + 1);
    for (const [k, d] of [['value', value], ['start', start], ['end', end]]) d ? cal.dataset[k] = ymd(d) : delete cal.dataset[k];
    cal.dispatchEvent(new Event('input', { bubbles: true }));   // 다시 그렸다는 알림 — 스토리북이 코드 박스를 맞추는 데 씁니다
  }

  function emit(o, text) {
    const input = field?.querySelector('.input__field');
    if (input) input.value = text;
    if (field && !range) cal.hidden = true;
    onChange?.(o);
  }

  function choose(d) {
    if (range) {
      if (!start || end || d < start) { start = d; end = null; }   // 두 번 눌러 고릅니다. 끝이 시작보다 앞서면 시작을 바꿉니다
      else end = d;
    } else value = d;
    if (d.getMonth() !== cur.getMonth() || d.getFullYear() !== cur.getFullYear()) cur = new Date(d.getFullYear(), d.getMonth(), 1);   // 앞뒤 달 칸을 누르면 그 달로 넘어갑니다
    render('[data-date="' + ymd(d) + '"]');
    if (!range) emit({ value: ymd(d), label: long(d) }, ymd(d));
    else if (end) emit({ value: ymd(start) + ' ~ ' + ymd(end), start: ymd(start), end: ymd(end), label: long(start) + ' ~ ' + long(end) }, ymd(start) + ' ~ ' + ymd(end));
  }

  cal.addEventListener('click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act) {
      const n = act === 'prev' ? -1 : 1;
      if (act === 'today') cur = new Date(today.getFullYear(), view === 'day' ? today.getMonth() : cur.getMonth(), 1);
      else cur = view === 'day' ? new Date(cur.getFullYear(), cur.getMonth() + n, 1) : new Date(cur.getFullYear() + n * (view === 'year' ? 12 : 1), cur.getMonth(), 1);
      return render();
    }
    const c = e.target.closest('.cal__cell');
    if (c && !c.disabled) return choose(parse(c.dataset.date));
    const u = e.target.closest('.cal__unit');
    if (!u) return;
    const k = +u.dataset.unit;
    if (view === 'month') { pick = { y: cur.getFullYear(), m: k }; cur = new Date(cur.getFullYear(), k, 1); emit({ value: cur.getFullYear() + '-' + pad(k + 1), label: cur.getFullYear() + '년 ' + (k + 1) + '월' }, cur.getFullYear() + '-' + pad(k + 1)); }
    else { pick = { y: k, m: pick ? pick.m : cur.getMonth() }; cur = new Date(k, cur.getMonth(), 1); emit({ value: String(k), label: k + '년' }, String(k)); }
    render();
  });

  cal.addEventListener('keydown', e => {
    const el = e.target.closest('.cal__cell, .cal__unit');
    if (!el) return;
    if (el.dataset.date) {
      const d = parse(el.dataset.date);
      let next = null;
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (step) { next = d; for (let i = 0; i < 400; i++) { next = addDays(next, step); if (!off.has(ymd(next))) break; } }   // 막힌 날은 건너뜁니다
      else if (e.key === 'Home') next = addDays(d, -d.getDay());
      else if (e.key === 'End') next = addDays(d, 6 - d.getDay());
      else if (e.key === 'PageUp' || e.key === 'PageDown') next = addMonths(d, e.key === 'PageUp' ? -1 : 1);
      if (!next) return;
      e.preventDefault();
      cur = new Date(next.getFullYear(), next.getMonth(), 1);
      render('[data-date="' + ymd(next) + '"]');
    } else {
      const units = [...cal.querySelectorAll('.cal__unit')], i = units.indexOf(el);
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[e.key];
      if (!step || !units[i + step]) return;
      e.preventDefault();
      units[i + step].focus();
    }
  });

  if (field && field.dataset.mode !== 'display') {   // DateField를 누르면 달력이 열립니다
    const input = field.querySelector('.input__field');
    const open = v => { cal.hidden = !v; input?.setAttribute('aria-expanded', String(v)); };
    open(false);
    field.querySelector('.input').addEventListener('click', () => open(cal.hidden));
    document.addEventListener('click', e => { if (field.isConnected && !e.composedPath().includes(field)) open(false); });   // 칸을 다시 그려도 누른 자리를 기억합니다
    field.addEventListener('keydown', e => { if (e.key === 'Escape') { open(false); input?.focus(); } });
    input?.addEventListener('change', () => {   // 직접 입력: 2026-09-11(점으로 끊어도 받습니다)
      const m = /^(\d{4})[.-](\d{2})[.-](\d{2})$/.exec(input.value.trim());
      const d = m && parse(m[1] + '-' + m[2] + '-' + m[3]);
      if (!d || range) return;
      value = d; cur = new Date(d.getFullYear(), d.getMonth(), 1); render();
    });
  }
  render();
}
  B["DatePicker"] = { enhance: enhanceCalendar, selector: ".cal", events: ["change"] };
  })();

  /* ══ Dialog ══ */
  (function () {
/**
 * Dialog 동작. 열려 있는 .dialog 안에 포커스 트랩과 Esc·버튼 신호를 붙입니다.
 * 띄우기·닫기(오버레이 생성·제거, 이전 자리로 포커스 복귀)는 화면 코드가 맡고,
 * 이 함수는 그 신호(onChange)만 냅니다.
 *   enhanceDialog(document.querySelector('.dialog'), {
 *     onChange: o => console.log(o.value, o.label)   // value: 'escape'|'action'
 *   });
 */
function enhanceDialog(el, { onChange } = {}) {
  if (el.dataset.enhanced) return;
  el.dataset.enhanced = '1';
  const buttons = () => [...el.querySelectorAll('button')].filter(b => !b.disabled && b.offsetParent !== null);
  el.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (onChange) onChange({ value: 'escape', label: 'Esc로 닫기' }); return; }
    if (e.key !== 'Tab') return;
    const items = buttons();
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  el.querySelectorAll('.dialog__actions .btn').forEach(btn => btn.addEventListener('click', () => {
    if (onChange) onChange({ value: 'action', label: btn.textContent.trim() });
  }));
  (el.querySelector('[autofocus]:not(:disabled)') || buttons()[0])?.focus({ preventScroll: true });
}
  B["Dialog"] = { enhance: enhanceDialog, selector: ".dialog", events: ["change"] };
  })();

  /* ══ ExamResult ══ */
  (function () {
/**
 * ExamResult 선택 — 클릭(또는 Enter·Space)하면 그 항목의 aria-selected를 켜고 같은 묶음의 나머지를 끕니다.
 * 이미 고른 것을 다시 누르면 선택이 풀립니다. 단일 선택입니다.
 *   enhanceExamResult(document.querySelector('.exr'), { onChange: o => console.log(o.value, o.selected) });
 */
function enhanceExamResult(root, { onChange } = {}) {
  if (root.dataset.enhanced) return;
  root.dataset.enhanced = '1';
  const SEL = '.exr__card';
  const scope = root.matches(SEL) ? (root.parentElement || root) : root;   // 항목 하나가 루트여도 동작합니다
  const items = () => [...scope.querySelectorAll(SEL)].filter(el => el.dataset.type !== 'disabled');
  if (!scope.getAttribute('role')) scope.setAttribute('role', 'listbox');   // option을 감싸는 묶음
  // Tab은 묶음에 한 번만 멈춥니다: 고른 항목(없으면 첫 항목)만 tabindex 0, 나머지는 -1
  const rove = el => items().forEach(o => { o.tabIndex = o === el ? 0 : -1; });
  items().forEach(el => el.setAttribute('role', 'option'));
  rove(items().find(o => o.getAttribute('aria-selected') === 'true') || items()[0]);
  const pick = el => {
    const next = el.getAttribute('aria-selected') !== 'true';
    items().forEach(o => o.setAttribute('aria-selected', 'false'));
    el.setAttribute('aria-selected', String(next));
    rove(el);
    if (onChange) onChange({ value: next ? el : null, selected: next });
  };
  scope.addEventListener('click', e => { const el = e.target.closest(SEL); if (el && items().includes(el)) pick(el); });
  const STEP = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  scope.addEventListener('keydown', e => {
    const el = e.target.closest(SEL); if (!el || !items().includes(el)) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(el); return; }
    const list = items(), i = list.indexOf(el);
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : STEP[e.key] ? (i + STEP[e.key] + list.length) % list.length : -1;
    if (to < 0) return;
    e.preventDefault(); rove(list[to]); list[to].focus();
  });
}
  B["ExamResult"] = { enhance: enhanceExamResult, selector: ".exr", events: ["change"] };
  })();

  /* ══ GNB ══ */
  (function () {
/**
 * GNB 데모용 — 마크업(.gnb > .gnb__item[href])의 클릭을 가로채 aria-current만 옮깁니다.
 * 실제 화면에서는 항목이 진짜 링크이므로 이 함수를 붙이지 않고, 서버·라우터가 aria-current를 정합니다.
 *   enhanceGNB(document.querySelector('.gnb'), { onChange: o => console.log(o.value, o.label) });
 */
function enhanceGNB(wrap, { onChange } = {}) {
  if (wrap.dataset.enhanced) return;
  wrap.dataset.enhanced = '1';
  const items = () => [...wrap.querySelectorAll('.gnb__item')];
  const labelOf = el => el.querySelector('.gnb__label')?.textContent.trim() ?? el.textContent.trim();
  wrap.addEventListener('click', e => {
    const el = e.target.closest('.gnb__item');
    if (!el || !wrap.contains(el)) return;
    e.preventDefault();
    const was = items().find(x => x.getAttribute('aria-current') === 'page');
    if (el === was) return;
    items().forEach(x => x.removeAttribute('aria-current'));
    el.setAttribute('aria-current', 'page');
    if (onChange) onChange({ value: el.dataset.value ?? labelOf(el), label: labelOf(el) });
  });
}
  B["GNB"] = { enhance: enhanceGNB, selector: ".gnb", events: ["change"] };
  })();

  /* ══ List ══ */
  (function () {
/**
 * List 동작 — 마크업(.lst > [role=listbox] > .lst__item[role=option])에 동작을 붙입니다.
 * 클릭·방향키로 단일 선택하고(선택이 포커스를 따라감), disabled를 건너뛰며, change 이벤트를 냅니다.
 *   enhanceList(document.querySelector('.lst'), {
 *     onChange: o => console.log(o.value, o.label)
 *   });
 * 항목의 값은 data-value, 없으면 글자를 값으로 씁니다.
 */
function enhanceList(wrap, { onChange } = {}) {
  if (wrap.dataset.enhanced) return;
  wrap.dataset.enhanced = '1';
  const items = () => [...wrap.querySelectorAll('.lst__item')];
  const usable = el => !el.disabled;
  const labelOf = el => el.textContent.trim();
  function sync() {
    const list = items();
    if (list.some(x => x.tabIndex === 0)) return;
    const cur = list.find(x => x.getAttribute('aria-selected') === 'true' && usable(x)) || list.find(usable);
    list.forEach(x => x.tabIndex = x === cur ? 0 : -1);
  }
  function select(el, focus) {
    if (!el || !usable(el)) return;
    const list = items();
    const was = list.find(x => x.getAttribute('aria-selected') === 'true');
    list.forEach(x => { x.setAttribute('aria-selected', String(x === el)); x.tabIndex = x === el ? 0 : -1; });
    if (focus) el.focus();
    if (el !== was && onChange) onChange({ value: el.dataset.value ?? labelOf(el), label: labelOf(el) });
  }
  const step = (from, d) => { const all = items(); let i = from;
    for (let n = 0; n < all.length; n++) { i = (i + d + all.length) % all.length; if (usable(all[i])) return i; } return from; };
  wrap.addEventListener('click', e => { const el = e.target.closest('.lst__item'); if (el && wrap.contains(el)) select(el, true); });
  wrap.addEventListener('keydown', e => {
    const list = items();
    const cur = e.target.closest('.lst__item');
    const i = list.indexOf(cur);
    if (i < 0) return;
    const k = e.key;
    if (k === 'ArrowDown') { e.preventDefault(); select(list[step(i, 1)], true); }
    else if (k === 'ArrowUp') { e.preventDefault(); select(list[step(i, -1)], true); }
    else if (k === 'Home') { e.preventDefault(); select(list[step(-1, 1)], true); }
    else if (k === 'End') { e.preventDefault(); select(list[step(list.length, -1)], true); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); select(cur, true); }
  });
  sync();
}
  B["List"] = { enhance: enhanceList, selector: ".lst", events: ["change"] };
  })();

  /* ══ MedicalAlert ══ */
  (function () {
/**
 * MedicalAlert 동작 — 펼침 버튼 클릭으로 data-expanded·aria-expanded·aria-label을 함께 토글합니다.
 *   enhanceMedicalAlert(document.querySelector('.mal'), {
 *     onChange: o => console.log(o.value, o.label)
 *   });
 */
function enhanceMedicalAlert(el, { onChange } = {}) {
  if (el.dataset.enhanced) return;
  el.dataset.enhanced = '1';
  const btn = el.querySelector('button[aria-expanded]');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const open = el.getAttribute('data-expanded') !== 'true';
    el.setAttribute('data-expanded', String(open));
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? '주의 사항 접기' : '주의 사항 펼치기');
    if (onChange) onChange({ value: open, label: open ? '펼침' : '접힘' });
  });
}
  B["MedicalAlert"] = { enhance: enhanceMedicalAlert, selector: ".mal", events: ["change"] };
  })();

  /* ══ Menu ══ */
  (function () {
/**
 * Menu 동작 — 마크업(.menu-anchor > [aria-haspopup=menu] + .menu[role=menu])에 동작을 붙입니다.
 * 열림·닫힘, 키보드 이동, 항목 실행 규칙이 Select와 같은 모양으로 들어 있습니다.
 *   enhanceMenu(document.querySelector('.menu-anchor'), {
 *     onChange: o => console.log(o.value, o.label)
 *   });
 * 항목의 값은 data-value, 없으면 글자를 값으로 씁니다.
 */
function enhanceMenu(wrap, { onChange } = {}) {
  if (wrap.dataset.enhanced) return;
  wrap.dataset.enhanced = '1';
  const trigger = wrap.querySelector('[aria-haspopup="menu"]');
  const menu = wrap.querySelector('.menu');
  const items = () => [...menu.querySelectorAll('.menu__item')];
  const usable = el => !el.disabled;
  const isOpen = () => !menu.hidden;
  const step = (from, d) => { const all = items(); let i = from;
    for (let n = 0; n < all.length; n++) { i = (i + d + all.length) % all.length; if (usable(all[i])) return i; } return from; };
  function focusAt(i) { const list = items(); list.forEach(o => o.tabIndex = -1); const el = list[i]; if (el) { el.tabIndex = 0; el.focus(); } }
  function setOpen(open, focusFirst) {
    menu.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    if (open) { items().forEach(o => o.tabIndex = -1); if (focusFirst) focusAt(step(-1, 1)); }
    else trigger.focus();
  }
  function activate(el) {
    if (!el || !usable(el)) return;
    const label = el.textContent.trim();
    setOpen(false);
    if (onChange) onChange({ value: el.dataset.value ?? label, label });
  }
  trigger.addEventListener('click', () => setOpen(!isOpen(), false));
  trigger.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(!isOpen(), true); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true, true); }
  });
  menu.addEventListener('mousedown', e => e.preventDefault());
  menu.addEventListener('click', e => { const el = e.target.closest('.menu__item'); if (el) activate(el); });
  menu.addEventListener('keydown', e => {
    const list = items();
    const i = list.indexOf(e.target.closest('.menu__item'));
    const k = e.key;
    if (k === 'ArrowDown') { e.preventDefault(); focusAt(step(i, 1)); }
    else if (k === 'ArrowUp') { e.preventDefault(); focusAt(step(i, -1)); }
    else if (k === 'Home') { e.preventDefault(); focusAt(step(-1, 1)); }
    else if (k === 'End') { e.preventDefault(); focusAt(step(list.length, -1)); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); activate(list[i]); }
    else if (k === 'Escape') { e.preventDefault(); setOpen(false); }
    else if (k === 'Tab') setOpen(false);
  });
  document.addEventListener('mousedown', e => { if (isOpen() && !wrap.contains(e.target)) setOpen(false); });
}
  B["Menu"] = { enhance: enhanceMenu, selector: ".menu-anchor", events: ["change"] };
  })();

  /* ══ Modal ══ */
  (function () {
/**
 * Modal 동작. 열려 있는 .modal 안에 포커스 트랩과 Esc·닫기 신호를 붙입니다.
 * 실제 열기·닫기(오버레이 생성·제거, 트리거로 포커스 복귀)는 화면을 감싸는 쪽이 맡고,
 * 이 함수는 그 신호(onChange)만 냅니다.
 *   enhanceModal(document.querySelector('.modal'), {
 *     onChange: o => console.log(o.value, o.label)   // value: 'escape'|'close-button'|'action'
 *   });
 */
function enhanceModal(el, { onChange } = {}) {
  if (el.dataset.enhanced) return;
  el.dataset.enhanced = '1';
  const focusables = () => [...el.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
    .filter(f => !f.disabled && f.offsetParent !== null);
  el.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (onChange) onChange({ value: 'escape', label: 'Esc로 닫기' }); return; }
    if (e.key !== 'Tab') return;
    const items = focusables();
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  el.querySelector('.modal__window-actions [aria-label="닫기"]')?.addEventListener('click', () => {
    if (onChange) onChange({ value: 'close-button', label: '닫기 버튼' });
  });
  el.querySelectorAll('.modal__actions .btn').forEach(btn => btn.addEventListener('click', () => {
    if (onChange) onChange({ value: 'action', label: btn.textContent.trim() });
  }));
  (el.querySelector('[autofocus]:not(:disabled)') || focusables()[0])?.focus({ preventScroll: true });
}
  B["Modal"] = { enhance: enhanceModal, selector: ".modal", events: ["change"] };
  })();

  /* ══ Notification ══ */
  (function () {
/**
 * Notification 동작. 닫기·버튼 줄 클릭과 진행 막대 시간에 맞춰 카드를 숨기고 신호(onChange)를 냅니다.
 * duration(ms)을 넘기면 진행 막대(--ntf-progress)를 1에서 0으로 줄인 뒤 닫습니다.
 * 저절로 닫히는 시간은 5초입니다(2026-12-09 결정). 스토리북 진열이 닫히지 않도록 기본값은 두지 않습니다.
 *   enhanceNotification(document.querySelector('.ntf'), { duration: 5000, onChange: o => console.log(o.value) });
 */
function enhanceNotification(el, { duration, onChange } = {}) {
  if (el.dataset.enhanced) return;
  el.dataset.enhanced = '1';
  const close = (value, label) => {
    if (el.hidden) return;
    el.hidden = true;
    if (onChange) onChange({ value, label });
  };
  el.querySelector('.ntf__close')?.addEventListener('click', () => close('close-button', '닫기 버튼'));
  el.querySelectorAll('.ntf__actions .btn').forEach(btn =>
    btn.addEventListener('click', () => close('action', btn.textContent.trim())));
  const bar = el.querySelector('.ntf__progress');
  if (!duration) return;
  const start = performance.now();
  const tick = now => {
    if (el.hidden) return;
    const left = Math.max(0, 1 - (now - start) / duration);
    if (bar) bar.style.setProperty('--ntf-progress', left.toFixed(3));
    if (left > 0) requestAnimationFrame(tick);
    else close('timeout', '시간 초과');
  };
  requestAnimationFrame(tick);
}
  B["Notification"] = { enhance: enhanceNotification, selector: ".ntf", events: ["change"] };
  })();

  /* ══ NumberKeypad ══ */
  (function () {
/**
 * NumberKeypad 동작 — 키를 누르면 값 뒤에 숫자를 이어 붙입니다.
 *   enhanceNumberKeypad(document.querySelector('.kpd'), { onChange: o => console.log(o.value) });
 */
function enhanceNumberKeypad(kpd, { onChange } = {}) {
  if (kpd.dataset.enhanced) return;
  kpd.dataset.enhanced = '1';
  let value = '';
  kpd.querySelectorAll('.kpd__key').forEach(key => {
    key.addEventListener('click', () => {
      if (key.disabled) return;
      const act = key.dataset.action;
      if (act === 'clear') value = '';
      else if (act === 'backspace') value = value.slice(0, -1);
      else value += key.textContent.trim();
      onChange?.({ value, label: value });
    });
  });
}
  B["NumberKeypad"] = { enhance: enhanceNumberKeypad, selector: ".kpd", events: ["change"] };
  })();

  /* ══ Pagination ══ */
  (function () {
/**
 * Pagination 동작 — 마크업(.pgn > 이전 버튼 + .pgn__items + 다음 버튼)에 동작을 붙입니다.
 * 번호 클릭·이전/다음 이동, 경계에서 화살표 disabled 처리, change 이벤트가 들어 있습니다.
 * 번호는 개별 포커스 대상인 네이티브 버튼이라 방향키 재정의는 하지 않습니다.
 *   enhancePagination(document.querySelector('.pgn'), {
 *     onChange: o => console.log(o.value, o.label)
 *   });
 */
function enhancePagination(wrap, { onChange } = {}) {
  if (wrap.dataset.enhanced) return;
  wrap.dataset.enhanced = '1';
  const items = () => [...wrap.querySelectorAll('.pgn__item')];
  const prevBtn = wrap.querySelector('[aria-label="이전"]');
  const nextBtn = wrap.querySelector('[aria-label="다음"]');
  const usable = el => !el.disabled;
  const current = () => items().find(x => x.getAttribute('aria-current') === 'page');
  function syncArrows() {
    const list = items().filter(usable);
    const i = list.indexOf(current());
    if (prevBtn) prevBtn.disabled = i <= 0;
    if (nextBtn) nextBtn.disabled = i === -1 || i >= list.length - 1;
  }
  function select(el) {
    if (!el || !usable(el) || el.getAttribute('aria-current') === 'page') return;
    items().forEach(x => x.removeAttribute('aria-current'));
    el.setAttribute('aria-current', 'page');
    syncArrows();
    const label = el.textContent.trim();
    if (onChange) onChange({ value: label, label });
  }
  wrap.querySelector('.pgn__items')?.addEventListener('click', e => { const el = e.target.closest('.pgn__item'); if (el) select(el); });
  prevBtn?.addEventListener('click', () => { const list = items().filter(usable); const i = list.indexOf(current()); if (i > 0) select(list[i - 1]); });
  nextBtn?.addEventListener('click', () => { const list = items().filter(usable); const i = list.indexOf(current()); if (i > -1 && i < list.length - 1) select(list[i + 1]); });
  syncArrows();
}
  B["Pagination"] = { enhance: enhancePagination, selector: ".pgn", events: ["change"] };
  })();

  /* ══ PeriodontalChart ══ */
  (function () {
/**
 * PeriodontalChart 선택 — 클릭(또는 Enter·Space)하면 그 항목의 aria-selected를 켜고 같은 묶음의 나머지를 끕니다.
 * 이미 고른 것을 다시 누르면 선택이 풀립니다. 단일 선택입니다.
 *   enhancePeriodontalChart(document.querySelector('.pdc'), { onChange: o => console.log(o.value, o.selected) });
 */
function enhancePeriodontalChart(root, { onChange } = {}) {
  if (root.dataset.enhanced) return;
  root.dataset.enhanced = '1';
  const SEL = '.pdc__tooth';
  const scope = root.matches(SEL) ? (root.parentElement || root) : root;   // 항목 하나가 루트여도 동작합니다
  const items = () => [...scope.querySelectorAll(SEL)].filter(el => el.dataset.type !== 'disabled');
  if (!scope.getAttribute('role')) scope.setAttribute('role', 'listbox');   // option을 감싸는 묶음
  // Tab은 묶음에 한 번만 멈춥니다: 고른 항목(없으면 첫 항목)만 tabindex 0, 나머지는 -1
  const rove = el => items().forEach(o => { o.tabIndex = o === el ? 0 : -1; });
  items().forEach(el => el.setAttribute('role', 'option'));
  rove(items().find(o => o.getAttribute('aria-selected') === 'true') || items()[0]);
  const pick = el => {
    const next = el.getAttribute('aria-selected') !== 'true';
    items().forEach(o => o.setAttribute('aria-selected', 'false'));
    el.setAttribute('aria-selected', String(next));
    rove(el);
    if (onChange) onChange({ value: next ? el : null, selected: next });
  };
  scope.addEventListener('click', e => { const el = e.target.closest(SEL); if (el && items().includes(el)) pick(el); });
  const STEP = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  scope.addEventListener('keydown', e => {
    const el = e.target.closest(SEL); if (!el || !items().includes(el)) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(el); return; }
    const list = items(), i = list.indexOf(el);
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : STEP[e.key] ? (i + STEP[e.key] + list.length) % list.length : -1;
    if (to < 0) return;
    e.preventDefault(); rove(list[to]); list[to].focus();
  });
}
  B["PeriodontalChart"] = { enhance: enhancePeriodontalChart, selector: ".pdc", events: ["change"] };
  })();

  /* ══ ResizeHandle ══ */
  (function () {
/**
 * ResizeHandle 동작 — 앞뒤 형제 요소(prev·next)의 크기를 드래그·방향키로 나눕니다.
 * hover는 CSS(:hover)가 이미 처리하므로, 여기서는 드래그 중 유지 · 키보드 · 더블클릭(기본 배치로)만 다룹니다.
 *   enhanceResizeHandle(document.querySelector('.rsz'), {
 *     onChange: o => console.log(o.prev, o.next)
 *   });
 * 형제가 하나라도 없으면(prev·next) 아무 동작도 붙이지 않습니다.
 */
function enhanceResizeHandle(el, { onChange } = {}) {
  if (el.dataset.enhanced) return;
  el.dataset.enhanced = '1';
  const vertical = el.getAttribute('data-orientation') !== 'horizontal';
  const prev = el.previousElementSibling, next = el.nextElementSibling;
  if (!prev || !next) return;
  const STEP = 16;   // 데모 전용 — 실제 단위는 확인 필요
  const base = el.dataset.visibility || 'hidden';   // 놓은 뒤 돌아갈 처음 모습
  const size = elx => vertical ? elx.getBoundingClientRect().width : elx.getBoundingClientRect().height;
  const pos = e => vertical ? (e.touches ? e.touches[0].clientX : e.clientX) : (e.touches ? e.touches[0].clientY : e.clientY);
  function apply(d, startPrev, startNext) {
    const p = Math.max(0, startPrev + d), n = Math.max(0, startNext - d);
    prev.style.flex = '0 0 ' + p + 'px'; next.style.flex = '0 0 ' + n + 'px';
    if (onChange) onChange({ prev: p, next: n });
  }
  let startPos = 0, startPrev = 0, startNext = 0;
  function move(e) { apply(pos(e) - startPos, startPrev, startNext); }
  function up() {
    el.removeAttribute('data-state');
    if (!el.matches(':hover')) el.dataset.visibility = base;
    document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up);
    document.removeEventListener('touchmove', move); document.removeEventListener('touchend', up);
  }
  function down(e) {
    el.dataset.state = 'pressed'; el.dataset.visibility = 'visible';
    startPos = pos(e); startPrev = size(prev); startNext = size(next);
    document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
    document.addEventListener('touchmove', move, { passive: false }); document.addEventListener('touchend', up);
    e.preventDefault();
  }
  el.addEventListener('mousedown', down);
  el.addEventListener('touchstart', down, { passive: false });
  el.addEventListener('dblclick', () => {   // 기본 배치로 — 끌어 바꾼 크기를 지웁니다
    prev.style.flex = ''; next.style.flex = '';
    if (onChange) onChange({ prev: size(prev), next: size(next) });
  });
  el.addEventListener('keydown', e => {
    const key = vertical ? { dec: 'ArrowLeft', inc: 'ArrowRight' } : { dec: 'ArrowUp', inc: 'ArrowDown' };
    if (e.key !== key.dec && e.key !== key.inc) return;
    e.preventDefault();
    apply(e.key === key.inc ? STEP : -STEP, size(prev), size(next));
  });
}
  B["ResizeHandle"] = { enhance: enhanceResizeHandle, selector: ".rsz", events: ["change"] };
  })();

  /* ══ Search ══ */
  (function () {
/**
 * SearchField 동작 — 값이 있을 때만 지우기 버튼을 보여주고, 지우기 버튼이 값을 비웁니다.
 *   enhanceSearch(document.querySelector('.input.search'), { onChange: o => console.log(o.value) });
 */
function enhanceSearch(wrap, { onChange } = {}) {
  if (wrap.dataset.enhanced) return;
  wrap.dataset.enhanced = '1';
  const field = wrap.querySelector('.input__field');
  const clearBtn = wrap.querySelector('.search__clear');
  if (!field) return;
  function sync() {
    const filled = field.value.length > 0;
    wrap.dataset.valueState = filled ? 'filled' : 'empty';
    if (clearBtn) clearBtn.hidden = !filled;
  }
  field.addEventListener('input', () => { sync(); onChange?.({ value: field.value }); });
  clearBtn?.addEventListener('click', () => {
    field.value = '';
    sync();
    field.focus();
    onChange?.({ value: '' });
  });
  sync();
}
  B["Search"] = { enhance: enhanceSearch, selector: ".input.search", events: ["change"] };
  })();

  /* ══ SegmentedControl ══ */
  (function () {
/**
 * SegmentedControl 동작 — 마크업(.sgc[role=radiogroup] > .sgc__item[role=radio])에 동작을 붙입니다.
 * 클릭·방향키 선택, disabled 건너뜀, change 이벤트 규칙이 들어 있습니다.
 *   enhanceSegmentedControl(document.querySelector('.sgc'), {
 *     onChange: o => console.log(o.value, o.label)
 *   });
 * 아이템의 값은 data-value, 없으면 aria-label, 그것도 없으면 글자를 값으로 씁니다.
 */
function enhanceSegmentedControl(wrap, { onChange } = {}) {
  if (wrap.dataset.enhanced) return;
  wrap.dataset.enhanced = '1';
  const items = () => [...wrap.querySelectorAll('.sgc__item')];
  const usable = el => !el.disabled;
  const labelOf = el => el.getAttribute('aria-label') || el.textContent.trim();
  function sync() {
    const list = items();
    if (list.some(x => x.tabIndex === 0)) return;
    const checked = list.find(x => x.getAttribute('aria-checked') === 'true' && usable(x)) || list.find(usable);
    list.forEach(x => x.tabIndex = x === checked ? 0 : -1);
  }
  function select(el, focus) {
    if (!el || !usable(el)) return;
    const list = items();
    const was = list.find(x => x.getAttribute('aria-checked') === 'true');
    list.forEach(x => { x.setAttribute('aria-checked', String(x === el)); x.tabIndex = x === el ? 0 : -1; });
    if (focus) el.focus();
    if (el !== was && onChange) onChange({ value: el.dataset.value ?? labelOf(el), label: labelOf(el) });
  }
  const step = (from, d) => { const all = items(); let i = from;
    for (let n = 0; n < all.length; n++) { i = (i + d + all.length) % all.length; if (usable(all[i])) return i; } return from; };
  wrap.addEventListener('click', e => { const el = e.target.closest('.sgc__item'); if (el && wrap.contains(el)) select(el, true); });
  wrap.addEventListener('keydown', e => {
    const list = items();
    const cur = e.target.closest('.sgc__item');
    const i = list.indexOf(cur);
    if (i < 0) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); select(list[step(i, 1)], true); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); select(list[step(i, -1)], true); }
    else if (k === 'Home') { e.preventDefault(); select(list[step(-1, 1)], true); }
    else if (k === 'End') { e.preventDefault(); select(list[step(list.length, -1)], true); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); select(cur, true); }
  });
  sync();
}
  B["SegmentedControl"] = { enhance: enhanceSegmentedControl, selector: ".sgc", events: ["change"] };
  })();

  /* ══ Select ══ */
  (function () {
/**
 * Select 동작 — 마크업(.select-wrap > button.select + .select-menu)에 동작을 붙입니다.
 * 열림·닫힘, 키보드, change 이벤트 규칙이 모두 들어 있습니다.
 *   enhanceSelect(document.querySelector('.select-wrap'), {
 *     onChange: o => console.log(o.value, o.label)
 *   });
 * Option의 값은 data-value, 없으면 글자를 값으로 씁니다.
 */
function enhanceSelect(wrap, { onChange } = {}) {
  const field = wrap.querySelector('.select');
  const menu = wrap.querySelector('.select-menu');
  const valueEl = field.querySelector('.select__value');
  const placeholder = valueEl.textContent;
  const SPRITE = document.querySelector('symbol[id="i-00_general-check"]') ? '' : 'Icon/sprite.svg';   // 페이지에 스프라이트가 있으면 그것을 씁니다
  const CHECK = '<svg class="select-option__check" viewBox="0 0 20 20" aria-hidden="true"><use href="' + SPRITE + '#i-00_general-check"/></svg>';
  const items = () => [...menu.querySelectorAll('.select-option')];
  const usable = el => el.getAttribute('aria-disabled') !== 'true';
  let active = -1;
  if (!menu.id) menu.id = 'select-' + Math.random().toString(36).slice(2, 8);
  field.setAttribute('aria-controls', menu.id);
  items().forEach(o => o.tabIndex = -1);

  const isOpen = () => !menu.hidden;
  function paintActive(focus) {
    items().forEach((o, i) => {
      const on = i === active;
      o.toggleAttribute('data-focus', on);
      let ring = o.querySelector('.focus-ring');
      if (on && !ring) { ring = document.createElement('span'); ring.className = 'focus-ring'; o.appendChild(ring); }
      if (!on && ring) ring.remove();
    });
    const a = items()[active];
    if (a) { a.scrollIntoView({ block: 'nearest' }); if (focus) a.focus({ preventScroll: true }); }
  }
  function setOpen(open) {
    if (field.disabled) return;
    menu.hidden = !open; field.setAttribute('aria-expanded', open);
    active = -1; paintActive(false);          // 열 때 자동 포커스 없음
  }
  const step = (from, d) => { const all = items(); let i = from;
    for (let n = 0; n < all.length; n++) { i = (i + d + all.length) % all.length; if (usable(all[i])) return i; } return from; };
  function choose(i) {
    const o = items()[i]; if (!o || !usable(o)) return;
    const was = items().findIndex(x => x.getAttribute('aria-selected') === 'true');
    items().forEach(x => { x.setAttribute('aria-selected', x === o); x.querySelector('.select-option__check')?.remove(); });
    o.insertAdjacentHTML('beforeend', CHECK);
    const label = o.querySelector('.select-option__label')?.textContent ?? o.textContent;
    valueEl.textContent = label; field.dataset.valueState = 'filled';
    setOpen(false); field.focus();
    if (i !== was && onChange) onChange({ value: o.dataset.value ?? label, label });
  }
  function enterMenu() {
    const sel = items().findIndex(x => x.getAttribute('aria-selected') === 'true');
    active = sel >= 0 && usable(items()[sel]) ? sel : step(-1, 1); paintActive(true);
  }
  field.addEventListener('click', () => setOpen(!isOpen()));
  menu.addEventListener('mousedown', e => e.preventDefault());
  menu.addEventListener('click', e => { const o = e.target.closest('.select-option'); if (o) choose(items().indexOf(o)); });
  document.addEventListener('mousedown', e => { if (isOpen() && !wrap.contains(e.target)) setOpen(false); });
  field.addEventListener('keydown', e => {
    const k = e.key;
    if (!isOpen()) { if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(k)) { e.preventDefault(); setOpen(true); } return; }
    if ((k === 'Tab' && !e.shiftKey) || k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); enterMenu(); }
    else if (k === 'Enter' || k === ' ' || k === 'Escape') { e.preventDefault(); setOpen(false); }
    else if (k === 'Tab') setOpen(false);
  });
  menu.addEventListener('keydown', e => {
    const k = e.key, last = step(items().length, -1), first = step(-1, 1);
    if (k === 'ArrowDown') { e.preventDefault(); active = step(active, 1); paintActive(true); }
    else if (k === 'ArrowUp') { e.preventDefault(); active = step(active, -1); paintActive(true); }
    else if (k === 'Home') { e.preventDefault(); active = first; paintActive(true); }
    else if (k === 'End') { e.preventDefault(); active = last; paintActive(true); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); choose(active); }
    else if (k === 'Escape') { e.preventDefault(); setOpen(false); field.focus(); }
    else if (k === 'Tab' && e.shiftKey) { e.preventDefault(); if (active === first) { active = -1; paintActive(false); field.focus(); } else { active = step(active, -1); paintActive(true); } }
    else if (k === 'Tab') { if (active === last) { setOpen(false); field.focus(); } else { e.preventDefault(); active = step(active, 1); paintActive(true); } }
  });
  if (!valueEl.textContent.trim()) valueEl.textContent = placeholder;
}
  B["Select"] = { enhance: enhanceSelect, selector: ".select-wrap", events: ["change"] };
  })();

  /* ══ Slider ══ */
  (function () {
/**
 * Slider 동작 — 드래그·막대 클릭·방향키로 값을 바꿉니다.
 *   enhanceSlider(document.querySelector('.sld'), { onChange: o => console.log(o.value) });
 * 손잡이를 만지기 전까지는 `data-selected`가 없고, 처음 조작한 순간부터 붙습니다.
 * 채움 막대(`.sld__fill`)가 있으면 시작부터 손잡이까지 채웁니다.
 */
function enhanceSlider(wrap, { onChange } = {}) {
  if (wrap.dataset.enhanced) return;
  wrap.dataset.enhanced = '1';
  const track = wrap.querySelector('.sld__track');
  const fill = wrap.querySelector('.sld__fill');
  const handle = wrap.querySelector('.sld__handle');
  if (!track || !handle) return;
  const min = Number(handle.getAttribute('aria-valuemin')) || 0;
  const max = Number(handle.getAttribute('aria-valuemax')) || 100;
  const step = Number(handle.dataset.step) || 1;
  let value = Number(handle.getAttribute('aria-valuenow')) || parseFloat(handle.style.left) || min;
  const isDisabled = () => wrap.getAttribute('aria-disabled') === 'true';
  if (isDisabled()) handle.tabIndex = -1;   // 비활성 손잡이는 Tab 순서에서 뺍니다
  const clamp = v => Math.min(max, Math.max(min, v));
  const snap = v => Math.round(v / step) * step;
  const pct = v => (v - min) / (max - min) * 100;
  function paint() {
    handle.style.left = pct(value) + '%';
    handle.setAttribute('aria-valuenow', String(value));
    if (fill) fill.style.width = pct(value) + '%';
  }
  function setValue(v) {
    v = clamp(snap(v));
    const changed = v !== value;
    value = v;
    handle.setAttribute('data-selected', '');
    paint();
    if (changed) onChange?.({ value: String(value), label: String(value) });
  }
  function valueFromClientX(x) {
    const rect = track.getBoundingClientRect();
    return clamp(min + ((x - rect.left) / rect.width) * (max - min));
  }
  function startDrag(e) {
    if (isDisabled()) return;
    e.preventDefault();
    handle.focus();
    const move = ev => setValue(valueFromClientX(ev.touches ? ev.touches[0].clientX : ev.clientX));
    const up = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
    move(e);
  }
  handle.addEventListener('pointerdown', startDrag);
  handle.addEventListener('keydown', e => {
    if (isDisabled()) return;
    const big = (max - min) / 10 || step;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setValue(value + step); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setValue(value - step); }
    else if (e.key === 'Home') { e.preventDefault(); setValue(min); }
    else if (e.key === 'End') { e.preventDefault(); setValue(max); }
    else if (e.key === 'PageUp') { e.preventDefault(); setValue(value + big); }
    else if (e.key === 'PageDown') { e.preventDefault(); setValue(value - big); }
  });
  track.addEventListener('pointerdown', e => { if (!handle.contains(e.target)) startDrag(e); });
  paint();
}
  B["Slider"] = { enhance: enhanceSlider, selector: ".sld", events: ["change"] };
  })();

  /* ══ Stepper ══ */
  (function () {
/**
 * Stepper 동작 — 버튼 클릭·인풋 포커스 중 위/아래 화살표로 증감합니다.
 * 대상: `.stp`(QuantityStepper, −/+), `.vstp`(ValueStepper, 값 칸 + StepperSpin), `.tpre-group`(TimeButton 묶음).
 * min·max·step은 `data-min`·`data-max`·`data-step`이 있으면 따르고, 없으면 제한 없이 1씩 증감합니다.
 *   enhanceStepper(document.querySelector('.stp'), { onChange: o => console.log(o.value) });
 */
function enhanceStepper(root, { onChange } = {}) {
  if (root.dataset.enhanced) return;
  root.dataset.enhanced = '1';
  if (root.classList.contains('tpre-group')) {
    const presets = [...root.querySelectorAll('.tpre')];
    presets.forEach(b => b.addEventListener('click', () => {
      presets.forEach(o => o.setAttribute('aria-pressed', String(o === b)));
      onChange?.({ value: b.textContent.trim() });
    }));
    return;
  }
  const input = root.querySelector('input');
  const decBtn = root.querySelector('[data-action="decrease"]') || root.querySelectorAll('.stp__btn')[0];
  const incBtn = root.querySelector('[data-action="increase"]') || root.querySelectorAll('.stp__btn')[1];
  if (!input) return;
  const step = Number(root.dataset.step) || 1;
  const hasMin = root.dataset.min !== undefined, hasMax = root.dataset.max !== undefined;
  const min = hasMin ? Number(root.dataset.min) : -Infinity;
  const max = hasMax ? Number(root.dataset.max) : Infinity;
  const clamp = v => Math.min(max, Math.max(min, v));
  function isDisabled() { return root.getAttribute('aria-disabled') === 'true'; }
  function current() {
    const n = parseFloat(String(input.value).replace(/[^0-9.-]/g, '')); return Number.isNaN(n) ? 0 : n;
  }
  function setValue(v, silent) {
    v = clamp(v);
    input.value = String(v);
    decBtn && (decBtn.disabled = isDisabled() || v <= min);
    incBtn && (incBtn.disabled = isDisabled() || v >= max);
    if (!silent) onChange?.({ value: input.value });
  }
  decBtn?.addEventListener('click', () => { if (!isDisabled()) setValue(current() - step); });
  incBtn?.addEventListener('click', () => { if (!isDisabled()) setValue(current() + step); });
  input.addEventListener('keydown', e => {
    if (isDisabled()) return;
    if (e.key === 'ArrowUp') { e.preventDefault(); setValue(current() + step); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setValue(current() - step); }
  });
  input.addEventListener('change', () => { if (input.value !== '') setValue(current()); });
  if (input.value !== '') setValue(current(), true);
}
  B["Stepper"] = { enhance: enhanceStepper, selector: ".stp", events: ["change"] };
  })();

  /* ══ Tab ══ */
  (function () {
/**
 * Tab 동작 — 마크업(.tab-group[role=tablist] > .tab[role=tab])에 동작을 붙입니다.
 * 클릭·방향키로 활성 탭을 바꾸고(자동 활성화 모델), disabled를 건너뛰며, change 이벤트를 냅니다.
 *   enhanceTab(document.querySelector('.tab-group'), {
 *     onChange: o => console.log(o.value, o.label)
 *   });
 * 탭의 값은 data-value, 없으면 글자를 값으로 씁니다.
 */
function enhanceTab(wrap, { onChange } = {}) {
  if (wrap.dataset.enhanced) return;
  wrap.dataset.enhanced = '1';
  const tabs = () => [...wrap.querySelectorAll('.tab')];
  const usable = el => !el.disabled;
  const labelOf = el => el.querySelector('.tab__wrap')?.childNodes[0]?.textContent.trim() ?? el.textContent.trim();
  function sync() {
    const list = tabs();
    if (list.some(x => x.tabIndex === 0)) return;
    const cur = list.find(x => x.getAttribute('aria-selected') === 'true' && usable(x)) || list.find(usable);
    list.forEach(x => x.tabIndex = x === cur ? 0 : -1);
  }
  function select(el, focus) {
    if (!el || !usable(el)) return;
    const list = tabs();
    const was = list.find(x => x.getAttribute('aria-selected') === 'true');
    list.forEach(x => { x.setAttribute('aria-selected', String(x === el)); x.tabIndex = x === el ? 0 : -1; });
    if (focus) el.focus();
    if (el !== was && onChange) onChange({ value: el.dataset.value ?? labelOf(el), label: labelOf(el) });
  }
  const step = (from, d) => { const all = tabs(); let i = from;
    for (let n = 0; n < all.length; n++) { i = (i + d + all.length) % all.length; if (usable(all[i])) return i; } return from; };
  wrap.addEventListener('click', e => { const el = e.target.closest('.tab'); if (el && wrap.contains(el)) select(el, true); });
  wrap.addEventListener('keydown', e => {
    const list = tabs();
    const cur = e.target.closest('.tab');
    const i = list.indexOf(cur);
    if (i < 0) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); select(list[step(i, 1)], true); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); select(list[step(i, -1)], true); }
    else if (k === 'Home') { e.preventDefault(); select(list[step(-1, 1)], true); }
    else if (k === 'End') { e.preventDefault(); select(list[step(list.length, -1)], true); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); select(cur, true); }
  });
  sync();
}
  B["Tab"] = { enhance: enhanceTab, selector: ".tab-group", events: ["change"] };
  })();

  /* ══ Tag ══ */
  (function () {
/**
 * Tag 동작 — tag--selectable에 클릭 토글을 붙입니다.
 * read only(span)는 애초에 누를 수 없어 이 함수가 손댈 것이 없습니다
 * (호출해도 안전하게 아무 일도 하지 않습니다).
 *   enhanceTag(document.querySelector('.tag--selectable'), {
 *     onChange: o => console.log(o.value, o.label)
 *   });
 */
function enhanceTag(el, { onChange } = {}) {
  if (el.dataset.enhanced) return;
  el.dataset.enhanced = '1';
  if (!el.classList.contains('tag--selectable')) return;
  el.addEventListener('click', () => {
    if (el.disabled) return;
    const next = el.getAttribute('aria-pressed') !== 'true';
    el.setAttribute('aria-pressed', String(next));
    if (onChange) onChange({ value: next, label: el.textContent.trim() });
  });
}
  B["Tag"] = { enhance: enhanceTag, selector: ".tag--selectable", events: ["change"] };
  })();

  /* ══ Toast ══ */
  (function () {
/**
 * Toast 동작. 이미 그려진 .toast를 duration(ms)이 지나면 숨깁니다.
 * 노출 시간은 5초입니다(2026-12-09 결정). 스토리북 진열이 사라지지 않도록 기본값은 두지 않습니다. duration을 넘기지 않으면 숨기지 않습니다.
 *   enhanceToast(document.querySelector('.toast'), { duration: 5000, onChange: o => console.log(o.label) });
 */
function enhanceToast(el, { duration, onChange } = {}) {
  if (el.dataset.enhanced) return;
  el.dataset.enhanced = '1';
  if (!duration) return;
  setTimeout(() => {
    el.hidden = true;
    if (onChange) onChange({ value: false, label: 'closed' });
  }, duration);
}
  B["Toast"] = { enhance: enhanceToast, selector: ".toast", events: ["change"] };
  })();

  /* ══ Tooltip ══ */
  (function () {
/**
 * Tooltip 동작 — 마크업(.tooltip-anchor > 트리거 + .tooltip[hidden])에 열림·닫힘을 붙입니다.
 * 마우스 오버·포커스로 열리고, 마우스 아웃·포커스 이탈·Esc로 닫힙니다.
 *   enhanceTooltip(document.querySelector('.tooltip-anchor'));
 */
function enhanceTooltip(wrap, { onChange } = {}) {
  if (wrap.dataset.enhanced) return;
  wrap.dataset.enhanced = '1';
  const trigger = wrap.querySelector('[aria-describedby]');
  const tip = wrap.querySelector('.tooltip');
  if (!trigger || !tip) return;
  const show = () => { if (tip.hidden) { tip.hidden = false; if (onChange) onChange({ value: true, label: 'open' }); } };
  const hide = () => { if (!tip.hidden) { tip.hidden = true; if (onChange) onChange({ value: false, label: 'closed' }); } };
  trigger.addEventListener('mouseenter', show);
  trigger.addEventListener('mouseleave', hide);
  trigger.addEventListener('focus', show);
  trigger.addEventListener('blur', hide);
  trigger.addEventListener('keydown', e => { if (e.key === 'Escape' && !tip.hidden) { e.preventDefault(); hide(); trigger.focus(); } });
}
  B["Tooltip"] = { enhance: enhanceTooltip, selector: ".tooltip-anchor", events: ["change"] };
  })();

  /* ══ ToothChart ══ */
  (function () {
/**
 * ToothChart 동작 — 치아(.tch__item) 클릭마다 aria-pressed를 토글합니다.
 * 기본은 하나만 고릅니다. 새로 고르면 다른 치아의 aria-pressed를 false로 내립니다.
 * 묶음(.tch)에 data-multiple이 있으면 여러 치아를 함께 고르는 다중 토글입니다.
 *   enhanceToothChart(document.querySelector('.tch'), {
 *     onChange: o => console.log(o.quadrant, o.tooth, o.selected)
 *   });
 */
function enhanceToothChart(root, { onChange } = {}) {
  if (root.dataset.enhanced) return;
  root.dataset.enhanced = '1';
  root.addEventListener('click', e => {
    const item = e.target.closest('.tch__item');
    if (!item || !root.contains(item)) return;
    const next = item.getAttribute('aria-pressed') !== 'true';
    if (next && !('multiple' in root.dataset)) {
      root.querySelectorAll('.tch__item[aria-pressed="true"]').forEach(o => o.setAttribute('aria-pressed', 'false'));
    }
    item.setAttribute('aria-pressed', String(next));
    const tooth = item.querySelector('.tch__num')?.textContent;
    const quadrant = item.closest('[data-quadrant]')?.dataset.quadrant;
    if (onChange) onChange({ quadrant, tooth, selected: next });
  });
}
  B["ToothChart"] = { enhance: enhanceToothChart, selector: ".tch", events: ["change"] };
  })();

  /* ══ TreatmentButton ══ */
  (function () {
/**
 * TreatmentButton 동작 — 항목(.trb[data-level="middle"]) 클릭마다 aria-pressed를 토글합니다.
 * 배타적이지 않은 다중 선택입니다(여러 진료 항목을 함께 고를 수 있음). 분류 이름표(level=large)는 건드리지 않습니다.
 *   enhanceTreatmentButton(document.querySelector('.trb-group'), {
 *     onChange: o => console.log(o.id, o.selected)
 *   });
 */
function enhanceTreatmentButton(root, { onChange } = {}) {
  if (root.dataset.enhanced) return;
  root.dataset.enhanced = '1';
  root.addEventListener('click', e => {
    const item = e.target.closest('.trb[data-level="middle"]');
    if (!item || !root.contains(item)) return;
    const next = item.getAttribute('aria-pressed') !== 'true';
    item.setAttribute('aria-pressed', String(next));
    const label = item.textContent.trim();
    if (onChange) onChange({ id: item.dataset.id ?? label, label, selected: next });
  });
}
  B["TreatmentButton"] = { enhance: enhanceTreatmentButton, selector: ".trb-group", events: ["change"] };
  })();

  function emit(el, name) {
    return function (detail) { el.dispatchEvent(new CustomEvent("ds-" + name, { detail: detail, bubbles: true })); };
  }
  function enhanceAll(root) {
    root = root || document;
    Object.keys(B).forEach(function (k) {
      var b = B[k];
      if (!b.selector || !root.querySelectorAll) return;
      var list = Array.prototype.slice.call(root.querySelectorAll(b.selector));
      if (root.nodeType === 1 && root.matches(b.selector)) list.unshift(root);
      list.forEach(function (el) {
        var done = el.__cxds || (el.__cxds = {});
        if (done[k]) return;
        done[k] = 1;
        var opts = {};
        b.events.forEach(function (ev) { opts["on" + ev.charAt(0).toUpperCase() + ev.slice(1)] = emit(el, ev); });
        try { b.enhance(el, opts); } catch (e) { (window.CXDS_ERRORS = window.CXDS_ERRORS || []).push(k + ": " + e.message); console.warn("[CXDS] " + k, e); }
      });
    });
  }
  window.CXDS_ENHANCE = enhanceAll;
  function start() {
    enhanceAll(document);
    if (window.MutationObserver) {
      new MutationObserver(function (recs) {
        recs.forEach(function (r) { Array.prototype.forEach.call(r.addedNodes, function (n) { if (n.nodeType === 1) enhanceAll(n); }); });
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
  }
  if (!window.CXDS_NO_AUTO) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }

})();
