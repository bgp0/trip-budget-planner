'use strict';
/* WanderBudget — all base amounts are USD; display currency uses static demo rates. */
const RATES = { USD: 1, EUR: 0.92, EGP: 48 };
const SYMBOLS = { USD: '$', EUR: '€', EGP: 'E£' };
const STYLE_MULTIPLIER = { backpacker: 0.55, comfort: 1, premium: 1.9 };
const PRESETS = [
  { id:'cairo', name:'Cairo', flag:'🇪🇬', note:'Sample estimate: great value food & sights', perDay:{lodging:35,food:18,transport:6,activities:12}, oneOff:{flights:180,visa:25,insurance:30,other:0} },
  { id:'istanbul', name:'Istanbul', flag:'🇹🇷', note:'Sample estimate: mid-range hotels, cheap transit', perDay:{lodging:55,food:35,transport:12,activities:20}, oneOff:{flights:320,visa:50,insurance:35,other:0} },
  { id:'bali', name:'Bali', flag:'🇮🇩', note:'Sample estimate: low daily costs, pricier flight', perDay:{lodging:40,food:22,transport:10,activities:25}, oneOff:{flights:650,visa:35,insurance:45,other:0} },
  { id:'paris', name:'Paris', flag:'🇫🇷', note:'Sample estimate: lodging dominates the budget', perDay:{lodging:130,food:65,transport:18,activities:45}, oneOff:{flights:420,visa:90,insurance:40,other:0} },
];
const FIELDS = ['tripName','style','days','travelers','currency','contingency','lodging','food','transport','activities','flights','visa','insurance','other'];
const $ = id => document.getElementById(id);
const num = id => Math.max(0, parseFloat($(id).value) || 0);
let activePreset = 'istanbul';

function fmt(usd) {
  const cur = $('currency').value;
  const v = usd * RATES[cur];
  return SYMBOLS[cur] + v.toLocaleString('en-US', { maximumFractionDigits: cur === 'EGP' ? 0 : 2, minimumFractionDigits: cur === 'EGP' ? 0 : 2 });
}
function compute() {
  const days = Math.max(1, num('days')), travelers = Math.max(1, num('travelers'));
  const cats = [
    ['Lodging', num('lodging') * days * travelers, '#0f766e'],
    ['Food', num('food') * days * travelers, '#d97706'],
    ['Transport', num('transport') * days * travelers, '#0284c7'],
    ['Activities', num('activities') * days * travelers, '#65a30d'],
    ['Flights', num('flights') * travelers, '#b45309'],
    ['Visa & insurance', (num('visa') + num('insurance')) * travelers, '#7c3aed'],
    ['Other one-off', num('other') * travelers, '#64748b'],
  ];
  const subtotal = cats.reduce((s, c) => s + c[1], 0);
  const contingencyAmt = subtotal * num('contingency') / 100;
  cats.push(['Contingency (' + num('contingency') + '%)', contingencyAmt, '#dc2626']);
  const total = subtotal + contingencyAmt;
  return { days, travelers, cats, subtotal, contingencyAmt, total };
}
function render() {
  const r = compute();
  $('total').textContent = fmt(r.total);
  $('perPerson').textContent = fmt(r.total / r.travelers);
  $('perDay').textContent = fmt(r.total / r.days);
  $('perPersonDay').textContent = fmt(r.total / r.travelers / r.days);
  $('bars').innerHTML = r.cats.filter(c => c[1] > 0).map(([label, amt, color]) => {
    const pct = r.total ? (amt / r.total * 100) : 0;
    return `<div class="bar-row"><div class="bar-head"><span>${label}</span><span>${fmt(amt)} · ${pct.toFixed(1)}%</span></div>` +
      `<div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%;background:${color}"></div></div></div>`;
  }).join('') || '<p class="empty">Add some costs to see the breakdown.</p>';
}
function applyPreset(p) {
  activePreset = p.id;
  const m = STYLE_MULTIPLIER[$('style').value] || 1;
  for (const k of ['lodging','food','transport','activities']) $(k).value = Math.round(p.perDay[k] * m);
  for (const k of ['flights','visa','insurance','other']) $(k).value = p.oneOff[k];
  $('presetHint').textContent = p.flag + ' ' + p.name + ' — ' + p.note + '. Figures are sample estimates in USD; edit them freely.';
  document.querySelectorAll('.preset').forEach(el => el.classList.toggle('active', el.dataset.id === p.id));
  render();
}
function buildPresets() {
  $('presets').innerHTML = PRESETS.map(p =>
    `<button type="button" class="preset" data-id="${p.id}"><span class="flag">${p.flag}</span><strong>${p.name}</strong><small>sample preset</small></button>`).join('');
  document.querySelectorAll('.preset').forEach(el =>
    el.addEventListener('click', () => applyPreset(PRESETS.find(p => p.id === el.dataset.id))));
}
/* Saved scenarios */
const KEY = 'wanderbudget-scenarios';
const loadScenarios = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
function renderScenarios() {
  const list = loadScenarios();
  $('scenarios').innerHTML = list.length ? list.map((s, i) =>
    `<li><div><strong>${escapeHtml(s.tripName || 'Untitled trip')}</strong><small>${s.days} days · ${s.travelers} travelers · saved ${s.savedAt}</small></div>` +
    `<span><button type="button" class="mini" data-load="${i}">Load</button> <button type="button" class="mini del" data-del="${i}">Delete</button></span></li>`).join('')
    : '<li class="empty">No saved scenarios yet — save one above.</li>';
  document.querySelectorAll('[data-load]').forEach(b => b.addEventListener('click', () => {
    const s = loadScenarios()[+b.dataset.load];
    FIELDS.forEach(f => { if (s[f] !== undefined) $(f).value = s[f]; });
    render(); setStatus('Loaded "' + (s.tripName || 'scenario') + '".');
  }));
  document.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
    const list2 = loadScenarios(); const [gone] = list2.splice(+b.dataset.del, 1);
    localStorage.setItem(KEY, JSON.stringify(list2)); renderScenarios();
    setStatus('Deleted "' + (gone.tripName || 'scenario') + '".');
  }));
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function setStatus(msg){ $('status').textContent = msg; }
$('saveBtn').addEventListener('click', () => {
  const s = { savedAt: new Date().toLocaleDateString('en-GB') };
  FIELDS.forEach(f => s[f] = $(f).value);
  const list = loadScenarios(); list.unshift(s);
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 20)));
  renderScenarios(); setStatus('Saved "' + (s.tripName || 'scenario') + '".');
});
$('copyBtn').addEventListener('click', async () => {
  const r = compute();
  const lines = [`🧭 WanderBudget — ${$('tripName').value || 'My trip'}`,
    `${r.days} days · ${r.travelers} traveler(s) · ${$('style').value} style`,
    `Total: ${fmt(r.total)}  |  Per person: ${fmt(r.total / r.travelers)}  |  Per person/day: ${fmt(r.total / r.travelers / r.days)}`,
    ...r.cats.filter(c => c[1] > 0).map(c => `- ${c[0]}: ${fmt(c[1])}`),
    '(Sample estimates; static demo exchange rates.)'];
  try { await navigator.clipboard.writeText(lines.join('\n')); setStatus('Summary copied to clipboard.'); }
  catch { setStatus('Clipboard unavailable in this browser context.'); }
});
FIELDS.forEach(f => $(f).addEventListener('input', () => {
  if (f === 'style') { const p = PRESETS.find(x => x.id === activePreset); if (p) return applyPreset(p); }
  render();
}));
buildPresets();
applyPreset(PRESETS.find(p => p.id === activePreset));
renderScenarios();
