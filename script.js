// Minimal interactivity: module navigation, ATMS simulator, and timing sandbox
document.addEventListener('DOMContentLoaded', function(){
  // Module open buttons
  document.querySelectorAll('[data-open]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.getAttribute('data-open');
      openModule(id);
    });
  });
  document.getElementById('back-to-tracks').addEventListener('click', ()=>{
    document.getElementById('module-area').classList.add('hidden');
    window.scrollTo({top:0, behavior:'smooth'});
  });

  // Sample module content
  function openModule(id){
    const area = document.getElementById('module-area');
    const content = document.getElementById('module-content');
    area.classList.remove('hidden');
    if(id==='mod-foundations'){
      content.innerHTML = `<h2>Networking Foundations</h2>
      <p class="muted">Watch → Apply → Test</p>
      <h3>Lesson: Switches & VLANs</h3>
      <div class="card"><iframe width="100%" height="315" src="https://www.youtube.com/embed/9eH16Fxeb9o" frameborder="0" allowfullscreen></iframe></div>
      <h4>Quick Quiz</h4>
      <p>Which port type carries multiple VLANs?</p>
      <button onclick="quizAnswer(3,true)">A) Access port with VLAN 10</button>
      <button onclick="quizAnswer(3,false)">B) Access port VLAN 20</button>
      <button onclick="quizAnswer(3,true)">C) Trunk port (802.1Q)</button>
      <button onclick="quizAnswer(3,false)">D) Disabled port</button>
      `;
    } else if(id==='mod-field'){
      content.innerHTML = `<h2>Field & Fiber Applications</h2>
      <p class="muted">Fiber connectors, OTDR basics and cabinet wiring</p>
      <div class="card"><iframe width="100%" height="315" src="https://www.youtube.com/embed/urJ7namHVn4" frameborder="0" allowfullscreen></iframe></div>
      <h4>Flashcard</h4><div class="card"><strong>Q:</strong> Single-mode or multimode for 12 km backbone?<br><em>A:</em> Single-mode (SMF) is appropriate</div>`;
    } else if(id==='mod-trafficops'){
      content.innerHTML = `<h2>Traffic Operations & Signal Design</h2>
      <p class="muted">ATMS concepts, TSP, and signal timing</p>
      <div class="card"><iframe width="100%" height="315" src="https://www.youtube.com/embed/3b0bQf9q2vA" frameborder="0" allowfullscreen></iframe></div>
      <h4>Signal Timing Sandbox</h4><p>Open the <strong>Signal Timing Sandbox</strong> section below to experiment.</p>`;
      window.location.hash = '#sandbox';
    }
    window.scrollTo({top:document.getElementById('module-area').offsetTop-20, behavior:'smooth'});
  }

  // Simple quiz feedback
  window.quizAnswer = function(qid, correct){
    alert(correct ? 'Correct ✅' : 'Not quite — try again');
  };

  // ATMS simulator logic
  const controllersEl = document.getElementById('controller-list');
  const detailsEl = document.getElementById('controller-details');
  const logEl = document.getElementById('event-log');

  let controllers = [
    {id:'C-101', type:'TS-1', ip:'10.10.1.101', status:'online', timingPlan:'Base-1', lastSeen: Date.now()},
    {id:'C-102', type:'TS-2', ip:'10.10.1.102', status:'offline', timingPlan:'Ped-Heavy', lastSeen: Date.now()-3600000}
  ];

  function renderControllers(){
    controllersEl.innerHTML = '';
    controllers.forEach(c=>{
      const div = document.createElement('div');
      div.className = 'ctrl';
      div.innerHTML = `<div>
          <div><strong>${c.id}</strong> <span class="meta">(${c.type})</span></div>
          <div class="meta">IP: ${c.ip} • Plan: ${c.timingPlan}</div>
        </div>
        <div>
          <button onclick="selectCtrl('${c.id}')">Open</button>
          <button onclick="pingCtrl('${c.id}')">Ping</button>
          <button onclick="toggleCtrl('${c.id}')">${c.status==='online'?'Set Offline':'Set Online'}</button>
        </div>`;
      controllersEl.appendChild(div);
    });
  }

  window.selectCtrl = function(id){
    const c = controllers.find(x=>x.id===id);
    if(!c) return;
    detailsEl.innerHTML = `<div><strong>${c.id}</strong> (${c.type})</div>
      <div class="meta">IP: ${c.ip}</div>
      <div>Status: <strong>${c.status}</strong></div>
      <div>Last seen: ${new Date(c.lastSeen).toLocaleString()}</div>
      <div style="margin-top:8px">
        <label>Timing plan:
          <select id="timing-select">
            <option>Base-1</option><option>Peak</option><option>Ped-Heavy</option><option>Event</option>
          </select>
        </label>
        <button onclick="applyTiming('${c.id}')">Apply</button>
        <button onclick="removeCtrl('${c.id}')">Remove</button>
      </div>`;
  };

  window.applyTiming = function(id){
    const sel = document.getElementById('timing-select');
    if(!sel) return;
    const plan = sel.value;
    controllers = controllers.map(c=> c.id===id? {...c, timingPlan:plan, lastSeen: Date.now()}: c);
    addLog(`Changed timing plan for ${id} to ${plan}`, 'info');
    renderControllers();
    selectCtrl(id);
  };

  window.pingCtrl = function(id){
    const success = Math.random() > 0.25;
    controllers = controllers.map(c=> c.id===id? {...c, status: success? 'online':'offline', lastSeen: Date.now()}: c);
    addLog(success? `Ping ${id} success` : `Ping ${id} failed (timeout)`, success?'info':'error');
    renderControllers();
    selectCtrl(id);
  };

  window.toggleCtrl = function(id){
    controllers = controllers.map(c=> c.id===id? {...c, status: c.status==='online'?'offline':'online', lastSeen: Date.now()}: c);
    addLog(`Toggled ${id}`, 'info');
    renderControllers();
    selectCtrl(id);
  };

  window.removeCtrl = function(id){
    if(!confirm('Remove '+id+'?')) return;
    controllers = controllers.filter(c=> c.id!==id);
    addLog(`Removed controller ${id}`, 'info');
    renderControllers();
    detailsEl.innerHTML = 'Select a controller to view details.';
  };

  function addLog(msg, level){
    const entry = document.createElement('div');
    entry.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    entry.className = level==='error' ? 'log-error' : 'log-entry';
    logEl.prepend(entry);
  }

  document.getElementById('btn-add').addEventListener('click', ()=>{
    const id = document.getElementById('c-id').value.trim();
    const type = document.getElementById('c-type').value;
    const ip = document.getElementById('c-ip').value.trim();
    if(!id || !ip){ alert('Enter ID and IP'); return; }
    controllers.push({id, type, ip, status:'online', timingPlan:'Base-1', lastSeen: Date.now()});
    addLog(`Added controller ${id} (${type})`, 'info');
    renderControllers();
  });

  document.getElementById('btn-clear-log').addEventListener('click', ()=>{ logEl.innerHTML=''; });

  renderControllers();

  // Signal timing sandbox
  document.getElementById('btn-calc').addEventListener('click', ()=>{
    const cycle = Number(document.getElementById('cycle').value) || 0;
    const greens = Array.from(document.querySelectorAll('.green')).map(i=> Number(i.value)||0);
    const sumG = greens.reduce((a,b)=>a+b,0);
    const splits = greens.map(g=> ((g/cycle)*100).toFixed(0));
    document.getElementById('sandbox-results').innerHTML = `Sum greens: ${sumG}s — Splits: ${splits.join('% , ')}%`;
    if(sumG > cycle) addLog('Warning: sum of greens exceeds cycle length', 'warn');
  });

});
