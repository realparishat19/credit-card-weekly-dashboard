const { fields, rows } = window.CARD_DATA;
const data = rows.map(r => Object.fromEntries(fields.map((f, i) => [f, r[i]])));
data.forEach(d => {
  d.quarter = 'Q' + Math.ceil(Number(d.week.slice(5, 7)) / 3);
  if (d.job === 'Selfemployeed') d.job = 'Self-employed'; // spelling in the source data
});

const compact = n => new Intl.NumberFormat('en-US', { notation: 'compact', maximumSignificantDigits: 3 }).format(n);
const full = n => Math.round(n).toLocaleString('en-US');
const pct = n => n.toFixed(1) + '%';
const day = w => new Date(w + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

const METRICS = {
  revenue: { label: 'Revenue', short: compact, long: full },
  transactions: { label: 'Transactions', short: compact, long: full },
  delinquency: { label: 'Delinquency rate', short: pct, long: n => n.toFixed(2) + '%' }
};
const FILTERS = [
  ['quarter', 'Quarter', ['Q1', 'Q2', 'Q3', 'Q4']],
  ['card', 'Card', ['Blue', 'Silver', 'Gold', 'Platinum']],
  ['state', 'State', [...new Set(data.map(d => d.state))].sort()],
  ['gender', 'Gender', ['F', 'M']],
  ['income', 'Income', ['Low', 'Mid', 'High']]
];
// A fixed order is used where the groups have a natural one; otherwise largest first.
const SEGMENTS = [
  ['income', 'income group', ['Low', 'Mid', 'High']],
  ['card', 'card type', ['Blue', 'Silver', 'Gold', 'Platinum']],
  ['job', 'job'],
  ['state', 'state'],
  ['age', 'age group', ['Under 30', '30-39', '40-49', '50-59', '60+']],
  ['expense', 'expense type']
];
const BIG_STATES = ['TX', 'NY', 'CA', 'FL', 'NJ'];
const SMALL_GROUP = 30;

const $ = id => document.getElementById(id);
function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
}
function svg(tag, attrs = {}, text) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text !== undefined) n.textContent = text;
  return n;
}

function total(list) {
  const t = { customers: list.length, revenue: 0, amount: 0, interest: 0, transactions: 0, delinquent: 0 };
  for (const d of list) for (const k of ['revenue', 'amount', 'interest', 'transactions', 'delinquent']) t[k] += d[k];
  t.delinquency = t.customers ? 100 * t.delinquent / t.customers : 0;
  return t;
}
function groupBy(list, key) {
  const m = new Map();
  for (const d of list) {
    const k = key(d);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(d);
  }
  return [...m].map(([name, l]) => ({ name, ...total(l) }));
}
const change = (now, before) => before ? 100 * (now / before - 1) : null;
// Week-on-week change, or null when either week has too few customers to compare.
const weekChange = (weeks, i, key) => i > 0 && Math.min(weeks[i].customers, weeks[i - 1].customers) >= SMALL_GROUP
  ? change(weeks[i][key], weeks[i - 1][key]) : null;
const signed = n => n === null ? '–' : (n >= 0 ? '+' : '−') + Math.abs(n).toFixed(1) + '%';

function showTip(lines, x, y) {
  const tip = $('tip');
  tip.replaceChildren(...lines.map(([value, label]) => el('div', {}, el('strong', { textContent: value }), ' ' + label)));
  tip.hidden = false;
  const r = tip.getBoundingClientRect();
  tip.style.left = Math.max(8, Math.min(x + 14, innerWidth - r.width - 8)) + 'px';
  tip.style.top = Math.max(8, y - r.height - 12) + 'px';
}
const hideTip = () => { $('tip').hidden = true; };
addEventListener('scroll', hideTip, { passive: true });

const state = { metric: 'revenue' };
function picker(key, label, options) {
  const s = el('select', { name: key, onchange: () => { state[key] = s.value; render(); } });
  options.forEach(([v, t]) => s.append(el('option', { value: v, textContent: t })));
  return el('label', {}, label, s);
}
const reset = el('button', { type: 'button', textContent: 'Clear filters', onclick: () => {
  FILTERS.forEach(([k]) => { state[k] = ''; $('filters').elements[k].value = ''; });
  render();
} });
$('filters').append(
  ...FILTERS.map(([k, l, o]) => picker(k, l, [['', 'All'], ...o.map(v => [v, v])])),
  picker('metric', 'Show charts by', Object.entries(METRICS).map(([k, m]) => [k, m.label])),
  reset);

function niceStep(max) {
  const raw = max / 4, p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map(m => m * p).find(s => s >= raw);
}

function drawTrend(weeks) {
  const box = $('trend'), m = METRICS[state.metric], W = box.clientWidth, H = 260;
  const L = 46, R = 52, T = 14, B = 26;
  const max = Math.max(...weeks.map(w => w[state.metric])) || 1, step = niceStep(max), top = Math.ceil(max / step) * step;
  const x = i => weeks.length === 1 ? (L + W - R) / 2 : L + i * (W - L - R) / (weeks.length - 1);
  const y = v => T + (1 - v / top) * (H - T - B);
  const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, height: H, tabindex: 0, role: 'img',
    'aria-label': `${m.label} by week. Use the left and right arrow keys to read each week.` });
  for (let v = 0; v <= top + step / 2; v += step) {
    s.append(svg('line', { class: v ? 'grid' : 'axis', x1: L, x2: W - R, y1: y(v), y2: y(v) }),
      svg('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end' }, state.metric === 'delinquency' ? +v.toFixed(1) + '%' : compact(v)));
  }
  const every = Math.ceil(weeks.length / Math.max(2, Math.floor((W - L - R) / 80)));
  weeks.forEach((w, i) => {
    if (i % every === 0) s.append(svg('text', { x: x(i), y: H - 6, 'text-anchor': 'middle' }, day(w.name)));
  });
  s.append(svg('path', { class: 'line', d: weeks.map((w, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(w[state.metric])).join('') }));
  const last = weeks.length - 1, lv = weeks[last][state.metric];
  s.append(svg('circle', { class: 'dot', r: 5, cx: x(last), cy: y(lv) }),
    svg('text', { class: 'end', x: x(last) + 9, y: y(lv) + 4 }, m.short(lv)));
  const hair = svg('line', { class: 'axis', y1: T, y2: H - B, visibility: 'hidden' });
  const dot = svg('circle', { class: 'dot', r: 5, visibility: 'hidden' });
  s.append(hair, dot);
  let at = last;
  const point = i => {
    at = i;
    const w = weeks[i], r = s.getBoundingClientRect();
    hair.setAttribute('x1', x(i)); hair.setAttribute('x2', x(i));
    dot.setAttribute('cx', x(i)); dot.setAttribute('cy', y(w[state.metric]));
    [hair, dot].forEach(n => n.setAttribute('visibility', 'visible'));
    const lines = [[day(w.name), 'week start'], [m.long(w[state.metric]), m.label.toLowerCase()]];
    const move = state.metric === 'delinquency' ? null : weekChange(weeks, i, state.metric);
    if (move !== null) lines.push([signed(move), 'on the week before']);
    lines.push([full(w.customers), w.customers === 1 ? 'customer' : 'customers']);
    showTip(lines, r.left + x(i), r.top + y(w[state.metric]));
  };
  const leave = () => { hideTip(); [hair, dot].forEach(n => n.setAttribute('visibility', 'hidden')); };
  const track = e => {
    const px = e.clientX - s.getBoundingClientRect().left;
    point(weeks.length === 1 ? 0 : Math.max(0, Math.min(last, Math.round((px - L) / (W - L - R) * last))));
  };
  s.addEventListener('pointermove', track);
  s.addEventListener('pointerdown', track);
  s.addEventListener('pointerleave', leave);
  s.addEventListener('focus', () => { if (s.matches(':focus-visible')) point(at); });
  s.addEventListener('blur', leave);
  s.addEventListener('keydown', e => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); point(Math.max(0, Math.min(last, at + d))); }
  });
  box.replaceChildren(s);
}

function segmentGroups(list, key, order) {
  // Small states are pooled so a handful of customers can't look like a trend.
  const pool = key === 'state' && !state.state;
  const g = groupBy(list, d => pool && !BIG_STATES.includes(d.state) ? 'Other states' : d[key]);
  return g.sort((a, b) => order ? order.indexOf(a.name) - order.indexOf(b.name)
    : (a.name === 'Other states') - (b.name === 'Other states') || b[state.metric] - a[state.metric]);
}

function drawSegment(title, groups, all) {
  const m = METRICS[state.metric], max = Math.max(...groups.map(g => g[state.metric])) || 1;
  const card = el('div', { className: 'card' }, el('h2', { textContent: `${m.label} by ${title}` }));
  for (const g of groups) {
    const v = g[state.metric];
    const bar = el('div', { className: 'bar' });
    bar.style.width = 100 * v / max + '%';
    const row = el('div', { className: 'row', tabIndex: 0 },
      el('span', { className: 'name', textContent: g.name }),
      el('div', { className: 'track' }, bar, el('b', { textContent: m.short(v) })));
    const lines = [[m.long(v), m.label.toLowerCase()]];
    if (state.metric !== 'delinquency') lines.push([pct(100 * v / (all[state.metric] || 1)), 'of the total']);
    else lines.push([full(g.delinquent), 'delinquent']);
    lines.push([full(g.customers), 'customers' + (g.customers < SMALL_GROUP ? ' (small group)' : '')]);
    row.setAttribute('role', 'img');
    row.setAttribute('aria-label', g.name + ': ' + lines.map(l => l.join(' ')).join(', '));
    row.addEventListener('pointermove', e => showTip(lines, e.clientX, e.clientY));
    row.addEventListener('pointerleave', hideTip);
    row.addEventListener('focus', () => {
      if (!row.matches(':focus-visible')) return;
      const r = bar.getBoundingClientRect();
      showTip(lines, r.left, r.top);
    });
    row.addEventListener('blur', hideTip);
    card.append(row);
  }
  return card;
}

function table(node, textCols, head, body) {
  const line = (tag, cells) => el('tr', {}, ...cells.map((c, i) => el(tag, { textContent: c, className: i < textCols ? 'text' : '' })));
  node.replaceChildren(el('thead', {}, line('th', head)), el('tbody', {}, ...body.map(b => line('td', b))));
}

function render() {
  hideTip();
  const list = data.filter(d => FILTERS.every(([k]) => !state[k] || d[k] === state[k]));
  const t = total(list), m = METRICS[state.metric];
  const weeks = groupBy(list, d => d.week).sort((a, b) => a.name < b.name ? -1 : 1);
  reset.disabled = !FILTERS.some(([k]) => state[k]);

  $('kpis').replaceChildren(...[
    ['Revenue', compact(t.revenue)], ['Transaction amount', compact(t.amount)], ['Transactions', compact(t.transactions)],
    ['Customers', full(t.customers)], ['Delinquency rate', t.customers ? t.delinquency.toFixed(2) + '%' : '–']
  ].map(([l, v]) => el('div', { className: 'card kpi' }, el('span', { textContent: l }), el('strong', { textContent: v }))));

  $('trend-title').textContent = `${m.label} by week, 2023`;
  if (!list.length) {
    $('latest').textContent = 'No customers match these filters.';
    $('trend').replaceChildren(el('p', { className: 'empty', textContent: 'Nothing to plot. Clear a filter to see data.' }));
    ['segments', 'weeks', 'segment-table'].forEach(id => $(id).replaceChildren());
    return;
  }
  const now = weeks.at(-1), before = weeks.at(-2);
  const move = weekChange(weeks, weeks.length - 1, 'revenue');
  $('latest').textContent = `Week of ${day(now.name)}: revenue ${compact(now.revenue)} from ${full(now.customers)} customer${now.customers === 1 ? '' : 's'}`
    + (move !== null ? `, ${move >= 0 ? 'up' : 'down'} ${pct(Math.abs(move))} on the week of ${day(before.name)} (${full(before.customers)}).` : '.');

  drawTrend(weeks);
  const segs = SEGMENTS.map(([k, title, order]) => [title, segmentGroups(list, k, order)]);
  $('segments').replaceChildren(...segs.map(([title, g]) => drawSegment(title, g, t)));

  table($('weeks'), 1, ['Week start', 'Customers', 'Revenue', 'Change', 'Transactions', 'Delinquency rate'],
    weeks.map((w, i) => [day(w.name), full(w.customers), full(w.revenue), signed(weekChange(weeks, i, 'revenue')),
      full(w.transactions), pct(w.delinquency)]).reverse());
  table($('segment-table'), 2, ['Segment', 'Group', 'Customers', 'Revenue', 'Share of revenue', 'Transactions', 'Delinquency rate'],
    segs.flatMap(([title, g]) => g.map(x => [title[0].toUpperCase() + title.slice(1), x.name, full(x.customers), full(x.revenue),
      pct(100 * x.revenue / t.revenue), full(x.transactions), pct(x.delinquency)])));
}

render();
let width = innerWidth;
addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; render(); } });
