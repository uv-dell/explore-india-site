const places = [
  { id: 'agra', name: 'Agra', state: 'Uttar Pradesh', category: 'Heritage', days: 2, cost: 3800, tagline: 'Mughal marble geometry and living stone-inlay guilds', description: 'Beyond the sunrise silhouette of the Taj Mahal, Agra preserves centuries-old marble workshops and stories carried by young local historians.', exp: 'Old Tajganj Walk & Marble Inlay Demo', theme: 'marble', best: 'Oct – Mar' },
  { id: 'kerala', name: 'Kerala', state: 'Alappuzha & Fort Kochi', category: 'Nature', days: 4, cost: 4200, tagline: 'Palm-shaded lagoons, spice hills, and community-run boats', description: 'Navigate quiet backwater canals, share home-cooked coastal meals, and discover youth-managed kayaking trails.', exp: 'Mangrove Canoe & Village Spice Kitchen', theme: 'water', best: 'Sep – Mar' },
  { id: 'rajasthan', name: 'Rajasthan', state: 'Jaipur & Jodhpur', category: 'Heritage', days: 5, cost: 4500, tagline: 'Sandstone stepwells, natural indigo dyes, and palace crafts', description: 'Meet young designers reviving hand-block printing, blue pottery, and acoustic folk ballads across desert cities.', exp: 'Natural Indigo Block-Printing Workshop', theme: 'desert', best: 'Oct – Mar' },
  { id: 'hampi', name: 'Hampi', state: 'Karnataka', category: 'Heritage', days: 3, cost: 2600, tagline: 'Carved granite temples rising among golden boulders', description: 'Explore the Vijayanagara Empire by bicycle with young local historians who bring stone reliefs to life.', exp: 'Sunrise Heritage Cycling & Storytelling', theme: 'stone', best: 'Nov – Feb' },
  { id: 'varanasi', name: 'Varanasi', state: 'Uttar Pradesh', category: 'Spiritual', days: 3, cost: 2900, tagline: 'Timeless riverfront ghats, handloom silk, and classical ragas', description: 'Witness dawn light unfold over the Ganges and meet young weavers preserving intricate Banarasi brocade.', exp: 'Handloom Weaver Alley & Morning Music', theme: 'river', best: 'Oct – Mar' },
  { id: 'goa', name: 'Goa', state: 'Konkan Coast', category: 'Coastal', days: 4, cost: 4100, tagline: 'Quiet estuarine villages, heritage homes, and coastal food', description: 'Discover heritage neighborhoods, youth-run spice farm cafés, and island ferry routes framed by mangroves.', exp: 'Divar Island Heritage & Bread-Baker Trail', theme: 'coast', best: 'Nov – Mar' },
];
const inr = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0));
const saved = new Set(JSON.parse(localStorage.getItem('eiStaticSaved') || '[]'));
let category = 'All';
let active = null;
const grid = document.getElementById('destinationsGrid');
const filters = document.getElementById('filters');

function render() {
  filters.innerHTML = ['All', 'Heritage', 'Nature', 'Spiritual', 'Coastal'].map(x => `<button class="filter ${x === category ? 'active' : ''}" data-category="${x}">${x}</button>`).join('');
  filters.querySelectorAll('button').forEach(button => button.onclick = () => { category = button.dataset.category; render(); });
  const q = document.getElementById('search').value.toLowerCase().trim();
  const shown = places.filter(p => (category === 'All' || p.category === category) && `${p.name} ${p.state} ${p.tagline} ${p.exp}`.toLowerCase().includes(q));
  document.getElementById('empty').hidden = shown.length > 0;
  grid.innerHTML = shown.map(p => `<article class="destination-card"><button class="destination-art ${p.theme}" data-open="${p.id}" aria-label="View ${p.name}"><span>${p.name}</span><i>✦</i></button><div class="card-meta">${p.state} · ${p.category} · ${p.days} days<button class="save ${saved.has(p.id) ? 'is-saved' : ''}" data-save="${p.id}">${saved.has(p.id) ? '★ Saved' : '☆ Save'}</button></div><h3><button class="title-button" data-open="${p.id}">${p.name}</button></h3><p>${p.tagline}</p><div class="card-foot">From ${inr(p.cost)} / day <button data-open="${p.id}">View guide →</button></div></article>`).join('');
  grid.querySelectorAll('[data-open]').forEach(button => button.onclick = () => showPlace(button.dataset.open));
  grid.querySelectorAll('[data-save]').forEach(button => button.onclick = () => {
    saved.has(button.dataset.save) ? saved.delete(button.dataset.save) : saved.add(button.dataset.save);
    localStorage.setItem('eiStaticSaved', JSON.stringify([...saved]));
    updateSavedCount(); render();
  });
  updateSavedCount();
}
function updateSavedCount() { document.getElementById('savedCount').textContent = saved.size; }
function showPlace(id) {
  active = places.find(p => p.id === id);
  document.getElementById('modalContent').innerHTML = `<p class="kicker">${active.state} · ${active.category} · Best ${active.best}</p><h2 id="modalTitle">${active.name}</h2><p>${active.description}</p><div class="experience"><span>FEATURED YOUTH-LED EXPERIENCE</span><h3>${active.exp}</h3><p>Meet local hosts and support community-led tourism.</p></div><div class="modal-actions"><button class="button" id="loadBudget">Load into trip budget →</button><button class="button outline" id="savePlace">${saved.has(id) ? '★ Saved' : '☆ Save to trip'}</button></div>`;
  document.getElementById('modal').hidden = false;
  document.getElementById('loadBudget').onclick = () => { document.getElementById('tripBudget').value = active.cost * active.days * 2; budgetUpdate(); document.getElementById('modal').hidden = true; document.getElementById('budget').scrollIntoView({ behavior: 'smooth' }); };
  document.getElementById('savePlace').onclick = () => { saved.has(id) ? saved.delete(id) : saved.add(id); localStorage.setItem('eiStaticSaved', JSON.stringify([...saved])); render(); showPlace(id); };
}
document.getElementById('search').addEventListener('input', render);
document.getElementById('openSaved').onclick = () => {
  const list = places.filter(p => saved.has(p.id));
  document.getElementById('modalContent').innerHTML = `<p class="kicker">YOUR ROUTE</p><h2 id="modalTitle">My Saved Trip</h2><p>${list.length ? list.map(p => `${p.name} — ${p.days} days`).join('<br>') : 'Bookmark a destination to collect your route here.'}</p>`;
  document.getElementById('modal').hidden = false;
};
document.getElementById('closeModal').onclick = () => document.getElementById('modal').hidden = true;
document.getElementById('modal').onclick = e => { if (e.target.id === 'modal') e.currentTarget.hidden = true; };

function budgetUpdate() {
  const costs = [...document.querySelectorAll('[data-cost]')].map(i => Number(i.value) || 0);
  const total = costs.reduce((a, b) => a + b, 0), budget = Number(document.getElementById('tripBudget').value) || 0;
  const people = Math.max(1, Number(document.getElementById('travelers').value) || 1);
  const eligible = costs[2] + costs[3] + costs[4], share = Number(document.getElementById('youthShare').value);
  document.getElementById('totalSpend').textContent = inr(total);
  document.getElementById('perPerson').textContent = inr(total / people);
  document.getElementById('youthImpact').textContent = inr(eligible * share / 100);
  document.getElementById('shareValue').textContent = `${share}%`;
  const diff = budget - total, status = document.getElementById('budgetStatus');
  status.textContent = diff < 0 ? `Over budget by ${inr(-diff)}. Adjust an estimate or raise your cap.` : `Within budget with ${inr(diff)} left as a cushion.`;
  status.className = diff < 0 ? 'over' : 'ok';
  localStorage.setItem('eiStaticBudget', JSON.stringify({ budget, people, costs, share }));
}
document.querySelectorAll('#budget input').forEach(input => input.addEventListener('input', budgetUpdate));
try {
  const b = JSON.parse(localStorage.getItem('eiStaticBudget') || 'null');
  if (b) { document.getElementById('tripBudget').value = b.budget; document.getElementById('travelers').value = b.people; document.getElementById('youthShare').value = b.share; document.querySelectorAll('[data-cost]').forEach((input, i) => input.value = b.costs[i]); }
} catch { /* Ignore malformed local prototype state. */ }
budgetUpdate();

document.getElementById('hostToggle').onclick = () => { const form = document.getElementById('hostForm'); form.hidden = !form.hidden; };
document.getElementById('hostForm').onsubmit = e => { e.preventDefault(); const drafts = JSON.parse(localStorage.getItem('eiStaticHosts') || '[]'); drafts.unshift({ name: document.getElementById('hostName').value, city: document.getElementById('hostCity').value, idea: document.getElementById('hostIdea').value }); localStorage.setItem('eiStaticHosts', JSON.stringify(drafts)); document.getElementById('hostStatus').textContent = 'Your host draft was saved in this browser.'; e.target.reset(); };
document.getElementById('menuToggle').onclick = e => { const nav = document.getElementById('mobileNav'); nav.hidden = !nav.hidden; e.currentTarget.setAttribute('aria-expanded', String(!nav.hidden)); };
document.querySelectorAll('#mobileNav a').forEach(a => a.onclick = () => { document.getElementById('mobileNav').hidden = true; document.getElementById('menuToggle').setAttribute('aria-expanded', 'false'); });

function addMessage(text, who) { const line = document.createElement('p'); line.className = `message ${who}`; line.textContent = text; document.getElementById('chat').append(line); line.scrollIntoView(); }
function answer(question) {
  const q = question.toLowerCase();
  const total = [...document.querySelectorAll('[data-cost]')].reduce((sum, i) => sum + (Number(i.value) || 0), 0);
  if (/budget|cost|price|money/.test(q)) return `Your trip is budgeted at ${inr(document.getElementById('tripBudget').value)} for ${document.getElementById('travelers').value} travelers, with ${inr(total)} planned.`;
  if (/youth|guide|artisan/.test(q)) return 'Book small-group walks, canoe trails, and craft studios straight from young local hosts. Direct booking helps keep income in the community.';
  if (/culture|festival|dance|art/.test(q)) return 'Explore regional dance, harvest festivals, and living crafts with care. Ask permission before photographing people and buy directly from makers.';
  return 'Start with Agra, Kerala, Rajasthan, Hampi, Varanasi, or Goa. Ask about your budget, local culture, or youth-led experiences!';
}
function openMitra() { document.getElementById('mitra').hidden = false; if (!document.getElementById('chat').children.length) addMessage('Namaste! I am Mitra. Ask me about India’s places, culture, youth-led experiences, or your trip budget.', 'bot'); document.getElementById('chatInput').focus(); }
document.querySelectorAll('[data-open-mitra]').forEach(button => button.onclick = openMitra);
document.getElementById('closeMitra').onclick = () => document.getElementById('mitra').hidden = true;
document.getElementById('mitra').onclick = e => { if (e.target.id === 'mitra') e.currentTarget.hidden = true; };
document.getElementById('chatForm').onsubmit = e => { e.preventDefault(); const input = document.getElementById('chatInput'); const q = input.value.trim(); if (!q) return; addMessage(q, 'user'); addMessage(answer(q), 'bot'); input.value = ''; };
render();
