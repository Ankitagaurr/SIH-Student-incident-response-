let initialIncidents = [
  { id: '103', title: 'Equipment Failure', location: 'Lab 3 · Block B', priority: 'High', affected: 24, assigned: 'Facilities Unit 2', status: 'In progress', time: '10:08' },
  { id: '102', title: 'Room Change Request', location: 'Seminar Hall · Block C', priority: 'Medium', affected: 42, assigned: 'Academic Support', status: 'Assigned', time: '09:54' },
  { id: '101', title: 'Network Service Alert', location: 'Block D', priority: 'Medium', affected: 18, assigned: 'IT Response 1', status: 'Responding', time: '09:42' }
];

let baseResources = [
  { id: 'M-A', name: 'Medical Team A', type: 'Emergency Medical', location: 'Health Centre', distance: '0.8 km', status: 'Available', workload: 'Clear', score: 98, initials: 'MA' },
  { id: 'M-B', name: 'Medical Team B', type: 'Emergency Medical', location: 'South Gate', distance: '2.1 km', status: 'Available', workload: 'Clear', score: 89, initials: 'MB' },
  { id: 'M-C', name: 'Medical Team C', type: 'Emergency Medical', location: 'Block A', distance: '0.5 km', status: 'Busy', workload: 'Active call', score: 66, initials: 'MC' },
  { id: 'F-2', name: 'Facilities Unit 2', type: 'Infrastructure Response', location: 'Block B', distance: '0.4 km', status: 'Assigned', workload: 'Lab 3', score: 55, initials: 'F2' },
  { id: 'S-1', name: 'Campus Security 1', type: 'Security & Crowd Support', location: 'North Gate', distance: '1.2 km', status: 'Available', workload: 'Clear', score: 62, initials: 'S1' },
  { id: 'I-1', name: 'IT Response 1', type: 'Network & Systems', location: 'Block D', distance: '0.2 km', status: 'Responding', workload: 'Network alert', score: 42, initials: 'I1' }
];

const state = { phase: 'normal', resources: structuredClone(baseResources), activities: [
  { icon: 'ok', symbol: '✓', title: 'Facilities Unit 2 is working on Lab 3', text: 'Equipment response marked in progress', time: '10:08' },
  { icon: 'info', symbol: '⌖', title: 'Room change approved for Seminar Hall', text: 'Academic Support assigned', time: '09:54' },
  { icon: 'info', symbol: '⌁', title: 'Network alert detected in Block D', text: 'IT Response 1 is en route', time: '09:42' }
] };

const phases = {
  normal: { label: 'READY', action: 'Trigger medical emergency', actionClass: 'critical', subtitle: 'All systems operating normally. Monitor live campus conditions below.' },
  detected: { label: 'PRIORITY ASSESSED', action: 'Assign Medical Team A', actionClass: 'primary', subtitle: 'Critical incident detected in Block A. The matching engine has ranked the best available response.' },
  assigned: { label: 'TEAM RESPONDING', action: 'Simulate Team A failure', actionClass: 'danger-outline', subtitle: 'Medical Team A is responding to the critical incident. Monitor the response path in real time.' },
  failure: { label: 'RESOURCE FAILURE', action: 'Reassign Medical Team B', actionClass: 'primary', subtitle: 'Medical Team A has become unavailable. A safe alternative is ready for manager approval.' },
  reassigned: { label: 'ALTERNATIVE RESPONDING', action: 'Resolve incident', actionClass: 'success', subtitle: 'Medical Team B is responding to Block A. The resource reassignment has been logged.' },
  resolved: { label: 'INCIDENT RESOLVED', action: 'Start new demonstration', actionClass: 'ghost', subtitle: 'Medical emergency #104 has been resolved. Campus conditions are stable.' }
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

// Reads the supplied mock data in a normal local-server deployment. The inline
// values above are deliberately retained as a file:// fallback for live demos.
async function loadMockData() {
  try {
    const response = await fetch('./mock-data.json');
    if (!response.ok) throw new Error('Mock data unavailable');
    const mockData = await response.json();
    if (!Array.isArray(mockData.incidents) || !Array.isArray(mockData.resources)) throw new Error('Invalid mock data');
    initialIncidents = mockData.incidents;
    baseResources = mockData.resources;
    state.resources = structuredClone(baseResources);
    renderAll();
  } catch (_) {
    // Directly opening index.html blocks fetch in some browsers; keep demo ready.
  }
}

function hasMedical() { return state.phase !== 'normal'; }
function medicalIncident() {
  if (!hasMedical()) return null;
  const p = state.phase;
  const status = p === 'detected' ? 'Prioritized' : p === 'assigned' ? 'Responding' : p === 'failure' ? 'Awaiting reassignment' : p === 'reassigned' ? 'Responding' : 'Resolved';
  const assigned = p === 'detected' ? 'Awaiting assignment' : p === 'assigned' ? 'Medical Team A' : p === 'failure' ? 'Medical Team A · Offline' : p === 'reassigned' ? 'Medical Team B' : 'Medical Team B';
  return { id: '104', title: 'Medical Emergency', location: 'Block A · Ground Floor', priority: 'Critical', affected: 2, assigned, status, time: '10:14' };
}
function displayIncidents() {
  const list = [...(hasMedical() && state.phase !== 'resolved' ? [medicalIncident()] : []), ...initialIncidents];
  return list;
}
function priorityClass(priority) { return priority.toLowerCase(); }
function statusClass(status) { return status.toLowerCase().replaceAll(' ', '-').replace('awaiting-reassignment', 'critical').replace('in-progress', 'high'); }

function renderQueue() {
  $('#incident-queue').innerHTML = displayIncidents().map(i => `
    <div class="queue-item" data-incident="${i.id}" title="Open incident #${i.id}">
      <i class="severity ${priorityClass(i.priority) === 'critical' ? 'red' : priorityClass(i.priority) === 'high' ? 'orange' : 'orange'}"></i>
      <div class="queue-copy"><div class="queue-title"><b>${i.title}</b><time>${i.time}</time></div>
      <div class="queue-meta"><span>${i.location.split(' · ')[0]}</span><span class="status-tag ${statusClass(i.status)}">${i.status.toUpperCase()}</span></div></div>
    </div>`).join('');
  $$('.queue-item').forEach(el => el.addEventListener('click', () => openDetails(el.dataset.incident)));
}
function renderTable() {
  $('#incidents-table').innerHTML = displayIncidents().map(i => `<tr>
    <td class="incident-name"><b>${i.title}</b><small>#${i.id} · Reported ${i.time}</small></td><td>${i.location}</td><td><span class="status-tag ${priorityClass(i.priority)}">${i.priority.toUpperCase()}</span></td><td>${i.affected} people</td><td>${i.assigned}</td><td><span class="status-tag ${statusClass(i.status)}">${i.status.toUpperCase()}</span></td><td><button class="text-button table-detail" data-incident="${i.id}" aria-label="View ${i.title}">→</button></td></tr>`).join('');
  $$('.table-detail').forEach(el => el.addEventListener('click', () => openDetails(el.dataset.incident)));
}
function medicalResource(name) { return state.resources.find(r => r.name === name); }
function renderResources() {
  $('#resource-cards').innerHTML = state.resources.map(r => {
    const tone = r.status === 'Available' ? 'green' : r.status === 'Offline' ? 'gray' : r.status === 'Busy' ? 'orange' : 'blue';
    return `<article class="panel resource-card"><div class="resource-card-head"><span class="resource-avatar">${r.initials}</span><span class="status-tag ${tone === 'green' ? 'resolved' : tone === 'blue' ? 'responding' : tone === 'gray' ? 'offline' : 'high'}">${r.status.toUpperCase()}</span></div><h2>${r.name}</h2><p>${r.type}</p><div class="resource-detail"><div><span>Current location</span><b>${r.location}</b></div><div><span>Response distance</span><b>${r.distance}</b></div><div><span>Workload</span><b>${r.workload}</b></div></div><button class="button ghost" data-resource="${r.id}">View capability</button></article>`;
  }).join('');
  $$('.resource-card button').forEach(btn => btn.addEventListener('click', () => resourceToast(btn.dataset.resource)));
}
function renderActivity() {
  $('#activity-feed').innerHTML = state.activities.slice(0, 4).map(a => `<div class="activity-item"><span class="activity-icon ${a.icon}">${a.symbol}</span><div><b>${a.title}</b><p>${a.text}</p></div><time>${a.time}</time></div>`).join('');
}
function addActivity(icon, symbol, title, text) { state.activities.unshift({ icon, symbol, title, text, time: 'now' }); }
function currentCounts() {
  let available = 18, assigned = 7, offline = 2;
  if (state.phase === 'assigned') { available = 17; assigned = 8; }
  if (state.phase === 'failure') { available = 17; assigned = 7; offline = 3; }
  if (state.phase === 'reassigned') { available = 17; assigned = 8; offline = 3; }
  if (state.phase === 'resolved') { available = 18; assigned = 7; offline = 3; }
  return { available, assigned, offline };
}
function renderSummary() {
  const counts = currentCounts();
  const active = displayIncidents().length;
  $('#active-count').textContent = String(active).padStart(2, '0');
  $('#queue-count').textContent = String(active).padStart(2, '0');
  $('#incident-nav-count').textContent = String(active).padStart(2, '0');
  $('#available-count').textContent = String(counts.available).padStart(2, '0');
  $('#available-small').textContent = String(counts.available).padStart(2, '0');
  $('#assigned-small').textContent = String(counts.assigned).padStart(2, '0');
  $('#offline-small').textContent = String(counts.offline).padStart(2, '0');
  $('#map-resource-count').textContent = String(counts.available).padStart(2, '0');
  $('#capacity-available').style.flex = counts.available;
  const problem = ['detected','assigned','failure','reassigned'].includes(state.phase);
  $('#campus-state').textContent = problem ? (state.phase === 'failure' ? 'Escalated' : 'Response active') : 'Stable';
  $('#campus-state-detail').innerHTML = problem ? `<span class="dot ${state.phase === 'failure' ? 'red' : 'blue'}"></span> ${state.phase === 'failure' ? 'Team failure needs action' : 'Critical incident in Block A'}` : '<span class="dot green"></span> No critical incidents';
}
function renderMap() {
  const phase = state.phase;
  const incident = hasMedical() && phase !== 'resolved';
  $('.block-a').classList.toggle('incident-building', incident);
  $('#incident-pin').classList.toggle('visible', incident);
  const teamA = $('#team-a-map'), teamB = $('#team-b-map'), pathA = $('#path-a'), pathB = $('#path-b');
  const response = phase === 'assigned' || phase === 'failure' || phase === 'reassigned';
  teamA.classList.toggle('show', response); teamB.classList.toggle('show', phase === 'failure' || phase === 'reassigned');
  teamA.classList.toggle('failed', phase === 'failure' || phase === 'reassigned');
  pathA.className.baseVal = (phase === 'assigned' ? 'active' : phase === 'failure' || phase === 'reassigned' ? 'failed' : '');
  pathB.className.baseVal = (phase === 'failure' || phase === 'reassigned' ? 'active' : '');
  const mapText = phase === 'normal' || phase === 'resolved' ? '<span class="dot green"></span><b>LIVE CAMPUS TOPOLOGY</b><small>5 monitored zones</small>' : phase === 'failure' ? '<span class="dot red"></span><b>REASSIGNMENT PROTOCOL</b><small>Alternative ready</small>' : '<span class="dot blue"></span><b>ACTIVE RESPONSE PATH</b><small>Block A</small>';
  $('#map-status').innerHTML = mapText;
}
function renderLifecycle() {
  const level = { normal: 0, detected: 2, assigned: 4, failure: 3, reassigned: 4, resolved: 5 }[state.phase];
  const steps = ['reported','prioritized','assigned','responding','resolved'];
  $$('#lifecycle li').forEach((li, i) => { li.classList.remove('active','done','failed'); if (i < level - 1) li.classList.add('done'); if (i === level - 1) li.classList.add('active'); });
  if (state.phase === 'failure') $$('#lifecycle li')[2].classList.add('failed');
  $('#workflow-badge').textContent = phases[state.phase].label;
}
function renderAction() {
  const phase = phases[state.phase];
  const btn = $('#main-action');
  btn.textContent = phase.action;
  btn.className = `button ${phase.actionClass === 'primary' ? 'critical primary-blue' : phase.actionClass === 'success' ? 'critical success-button' : phase.actionClass === 'danger-outline' ? 'button-failure' : phase.actionClass}`;
  $('#hero-subtitle').textContent = phase.subtitle;
  $('#header-context').textContent = state.phase === 'normal' ? 'LIVE OPERATIONS' : 'INCIDENT #104 ACTIVE';
}
function renderAll() { renderQueue(); renderTable(); renderResources(); renderActivity(); renderSummary(); renderMap(); renderLifecycle(); renderAction(); }

function transition(next) {
  if (next === 'detected') { addActivity('alert','!','Critical medical emergency reported', 'Block A · 2 people affected · Priority score 96/100'); toast('Critical incident created — priority assessment complete', 'error'); }
  if (next === 'assigned') { const a = medicalResource('Medical Team A'); a.status='Assigned'; a.location='En route to Block A'; a.workload='Incident #104'; addActivity('info','→','Medical Team A assigned to Incident #104', 'Best match: capability + availability + 0.8 km proximity'); toast('Medical Team A assigned. Response path activated.'); }
  if (next === 'failure') { const a = medicalResource('Medical Team A'); a.status='Offline'; a.location='Signal lost'; a.workload='Unavailable'; addActivity('alert','!','Medical Team A marked unavailable', 'Resource failure detected. Medical Team B is the recommended alternative.'); toast('Resource unavailable — reassignment required', 'error'); }
  if (next === 'reassigned') { const b = medicalResource('Medical Team B'); b.status='Assigned'; b.location='En route to Block A'; b.workload='Incident #104'; addActivity('info','→','Medical Team B reassigned to Incident #104', 'Alternative confirmed: emergency capable, available, 2.1 km away'); toast('Medical Team B reassigned. Continuity restored.'); }
  if (next === 'resolved') { const b = medicalResource('Medical Team B'); b.status='Available'; b.location='Health Centre'; b.workload='Clear'; addActivity('ok','✓','Medical emergency #104 resolved', 'Response completed and incident closed successfully'); toast('Incident #104 resolved. Campus status restored.', 'success'); }
  state.phase = next; renderAll();
}
function handleMainAction() { const next = { normal:'detected',detected:'assigned',assigned:'failure',failure:'reassigned',reassigned:'resolved',resolved:'normal' }[state.phase]; if (next === 'normal') resetDemo(); else transition(next); }
function resetDemo() { state.phase='normal';state.resources=structuredClone(baseResources);state.activities=[{ icon:'ok',symbol:'✓',title:'Campus operating normally',text:'All monitored systems are synchronized',time:'now' },...state.activities.filter(x=>x.time!=='now').slice(0,2)];renderAll();toast('Demo reset. Campus operations restored.'); }
function openDetails(id) {
  if (id !== '104') { $('#modal-title').textContent = `Incident #${id} overview`; $('#modal-content').innerHTML = `<p class="score-intro">This mock incident is included to show the operational queue. The live demonstration focuses on Medical Emergency #104, including assignment and reassignment.</p>`; $('#detail-modal').classList.add('open'); return; }
  const a = medicalResource('Medical Team A'), b = medicalResource('Medical Team B');
  $('#modal-title').textContent = 'Medical Emergency — Block A';
  $('#modal-content').innerHTML = `<p class="score-intro"><b>Why Critical?</b> Medical emergency (+45), 2 people affected (+20), immediate response window (+25), and priority compatibility (+6) produce a transparent priority score of <b>96/100</b>.</p><div class="score-list"><div class="score-row"><span>Medical Team A <small>· ${a.status}</small></span><span class="score-track"><i style="width:${a.status==='Offline'?0:98}%"></i></span><b>${a.status==='Offline'?'—': '98/100'}</b></div><div class="score-row"><span>Medical Team B <small>· ${b.status}</small></span><span class="score-track"><i style="width:89%"></i></span><b>89/100</b></div><div class="score-row"><span>Medical Team C <small>· Busy</small></span><span class="score-track"><i style="width:66%"></i></span><b>66/100</b></div></div><div class="score-action"><span>Score = capability + availability + proximity + workload</span><button class="button critical modal-action">${phases[state.phase].action}</button></div>`;
  $('#detail-modal').classList.add('open');
  $('.modal-action').addEventListener('click',()=>{ $('#detail-modal').classList.remove('open'); handleMainAction(); });
}
function resourceToast(id) { const r=state.resources.find(x=>x.id===id); toast(`${r.name}: ${r.type} · ${r.status}`); }
let toastTimer;
function toast(message,type='') { const el=$('#toast');el.textContent=message;el.className=`toast show ${type}`;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.className='toast',3400); }
function showView(name) { $$('.view').forEach(v=>v.classList.toggle('active-view',v.id===`${name}-view`)); $$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===name)); $('#header-context').textContent = name === 'command' ? (state.phase==='normal'?'LIVE OPERATIONS':'INCIDENT #104 ACTIVE') : name.toUpperCase(); window.scrollTo({top:0,behavior:'smooth'}); }

$('#main-action').addEventListener('click',handleMainAction); $('#reset-demo').addEventListener('click',resetDemo); $('#incident-create').addEventListener('click',()=>{showView('command');if(state.phase==='normal') transition('detected');}); $('#resource-refresh').addEventListener('click',()=>toast('Resource availability synchronized just now.')); $('#modal-close').addEventListener('click',()=>$('#detail-modal').classList.remove('open')); $('#detail-modal').addEventListener('click',e=>{if(e.target.id==='detail-modal')$('#detail-modal').classList.remove('open')});
$$('.nav-item').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view))); $$('[data-goto]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.goto))); $('#details-button').addEventListener('click',()=>openDetails('104'));
renderAll();
loadMockData();

// Ambient 3D-style bubbles: a pointer-aware canvas layer that keeps the command
// center alive without competing with the operational data.
const bubbleCanvas = document.getElementById('bubble-field');
if (bubbleCanvas) {
  const bubbleContext = bubbleCanvas.getContext('2d');
  const palette = [
    { rgb: '0, 173, 181', alpha: 0.22 },
    { rgb: '238, 238, 238', alpha: 0.14 },
    { rgb: '57, 62, 70', alpha: 0.58 }
  ];
  const pointer = { x: -1000, y: -1000 };
  let bubbles = [];
  let canvasWidth = 0;
  let canvasHeight = 0;

  function buildBubbles() {
    const quantity = Math.max(12, Math.round((canvasWidth * canvasHeight) / 85000));
    bubbles = Array.from({ length: quantity }, (_, index) => ({
      x: Math.random() * canvasWidth,
      y: Math.random() * canvasHeight,
      baseX: Math.random() * canvasWidth,
      baseY: Math.random() * canvasHeight,
      radius: 18 + Math.random() * 58,
      depth: 0.35 + Math.random() * 0.9,
      drift: Math.random() * Math.PI * 2,
      speed: 0.00022 + Math.random() * 0.00042,
      color: palette[index % palette.length]
    }));
  }

  function resizeBubbleField() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;
    bubbleCanvas.width = canvasWidth * ratio;
    bubbleCanvas.height = canvasHeight * ratio;
    bubbleCanvas.style.width = `${canvasWidth}px`;
    bubbleCanvas.style.height = `${canvasHeight}px`;
    bubbleContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    buildBubbles();
  }

  function drawBubble(bubble, time) {
    bubble.drift += bubble.speed * 16;
    const restingX = bubble.baseX + Math.cos(bubble.drift + time * 0.00013) * 25 * bubble.depth;
    const restingY = bubble.baseY + Math.sin(bubble.drift * 0.8 + time * 0.00016) * 22 * bubble.depth;
    const dx = restingX - pointer.x;
    const dy = restingY - pointer.y;
    const distance = Math.max(1, Math.hypot(dx, dy));
    const reach = 250 + bubble.radius * 1.5;
    const force = Math.max(0, 1 - distance / reach);
    const shift = force * 42 * bubble.depth;
    bubble.x += ((restingX + (dx / distance) * shift) - bubble.x) * 0.045;
    bubble.y += ((restingY + (dy / distance) * shift) - bubble.y) * 0.045;

    const radius = bubble.radius * bubble.depth;
    const highlightX = bubble.x - radius * 0.33;
    const highlightY = bubble.y - radius * 0.36;
    const gradient = bubbleContext.createRadialGradient(highlightX, highlightY, 1, bubble.x, bubble.y, radius);
    gradient.addColorStop(0, `rgba(238, 238, 238, ${bubble.color.alpha + 0.16})`);
    gradient.addColorStop(0.28, `rgba(${bubble.color.rgb}, ${bubble.color.alpha})`);
    gradient.addColorStop(0.74, `rgba(0, 173, 181, ${bubble.color.alpha * 0.45})`);
    gradient.addColorStop(1, 'rgba(34, 40, 49, 0)');
    bubbleContext.beginPath();
    bubbleContext.fillStyle = gradient;
    bubbleContext.shadowColor = `rgba(0, 173, 181, ${bubble.color.alpha * 0.7})`;
    bubbleContext.shadowBlur = 18 * bubble.depth;
    bubbleContext.arc(bubble.x, bubble.y, radius, 0, Math.PI * 2);
    bubbleContext.fill();
  }

  function animateBubbleField(time) {
    bubbleContext.clearRect(0, 0, canvasWidth, canvasHeight);
    bubbles.forEach(bubble => drawBubble(bubble, time));
    requestAnimationFrame(animateBubbleField);
  }

  window.addEventListener('pointermove', event => { pointer.x = event.clientX; pointer.y = event.clientY; });
  window.addEventListener('resize', resizeBubbleField);
  resizeBubbleField();
  requestAnimationFrame(animateBubbleField);
}
