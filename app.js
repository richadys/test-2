/* app.js - Ride On Bus Finder (Full Update with Clear All Buses) */

/* ----------------- Utilities ----------------- */
function qs(id) { return document.getElementById(id); }
function show(el){ el.style.display = ''; }
function hide(el){ el.style.display = 'none'; }

/* ----------------- Account logic ----------------- */
(function initAuth() {
  if (location.pathname.endsWith('login.html') || location.pathname.endsWith('/')) {
    if (localStorage.getItem('loggedInUser')) {
      window.location.href = 'home.html';
      return;
    }
  }

  if (qs('createBtn')) {
    qs('createBtn').addEventListener('click', createAccount);
    qs('loginBtn').addEventListener('click', loginUser);
    qs('clearBtn').addEventListener('click', () => {
      if (confirm('Clear local accounts and logout?')) {
        localStorage.clear();
        alert('Local data cleared.');
        location.reload();
      }
    });
  }

  if (qs('welcomeUser')) {
    const u = JSON.parse(localStorage.getItem('loggedInUser') || 'null');
    if (!u) { localStorage.removeItem('loggedInUser'); window.location.href='login.html'; return; }
    qs('welcomeUser').textContent = `Hi, ${u.name}`;
  }

  // Clear All Buses button
  const clearBusesBtn = qs('clearBusesBtn');
  if (clearBusesBtn) {
    clearBusesBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to delete all buses?')) {
        localStorage.setItem('buses', JSON.stringify([]));
        loadBuses();
        alert('All buses have been cleared.');
      }
    });
  }
})();

function createAccount(){
  const name = (qs('createName').value || '').trim();
  const password = (qs('createPassword').value || '').trim();
  const msg = qs('createMsg');
  if (!name || !password) { msg.textContent='Please enter both name and password.'; return; }

  const id = 'BF'+Date.now().toString(36)+Math.floor(Math.random()*9000);
  const user = { id, name, password };

  const raw = localStorage.getItem('bf_users');
  const users = raw ? JSON.parse(raw) : [];
  users.push(user);
  localStorage.setItem('bf_users', JSON.stringify(users));

  localStorage.setItem('loggedInUser', JSON.stringify({ id, name }));
  localStorage.setItem('bf_current_password', password);

  msg.textContent = `Account created. Your ID: ${id}. Redirecting...`;
  setTimeout(()=> window.location.href='home.html',1000);
}

function loginUser(){
  const name = (qs('loginName').value||'').trim();
  const password = (qs('loginPassword').value||'').trim();
  const msg = qs('loginMsg');
  if(!name||!password){ msg.textContent='Enter both name and password'; return; }

  const raw = localStorage.getItem('bf_users');
  const users = raw ? JSON.parse(raw) : [];
  const found = users.find(u=>u.name.toLowerCase()===name.toLowerCase()&&u.password===password);
  if(!found){ msg.textContent='User not found or password incorrect.'; return; }

  localStorage.setItem('loggedInUser', JSON.stringify({id:found.id,name:found.name}));
  localStorage.setItem('bf_current_password', password);
  window.location.href='home.html';
}

function logout() {
  localStorage.removeItem('loggedInUser');
  window.location.href='login.html';
}

/* ----------------- BUS LOADING & BOOKING ----------------- */
function loadBuses() {
  Promise.all([
    fetch('buses.json').then(r=>r.json()).catch(()=>[]),
    Promise.resolve(JSON.parse(localStorage.getItem('buses')||'[]'))
  ]).then(([jsonBuses, ownerBuses])=>{
    const allBuses = [...jsonBuses, ...ownerBuses];
    renderBuses(allBuses);
    populateRouteFilter(allBuses);
  });
}

function renderBuses(buses) {
  const container = qs('bus-list'); 
  if (!container) return;
  container.innerHTML = '';

  buses.forEach(bus => {
    const card = document.createElement('article');
    card.className = 'bus-card';
    card.innerHTML = `
      <h2>${escapeHTML(bus.name)}</h2>
      <p><strong>Route:</strong> ${escapeHTML(bus.route)}</p>
      <p><strong>Price:</strong> ${escapeHTML(bus.price)}</p>
      <p><strong>Owner:</strong> ${escapeHTML(bus.owner)}</p>
      <div class="card-actions">
        <a class="btn full book-btn" href="#" data-bus='${JSON.stringify(bus)}'>Book (Call/SMS)</a>
        <button class="btn ghost delete-btn" data-id='${bus.id}'>Delete</button>
      </div>
    `;
    container.appendChild(card);
  });
}

function populateRouteFilter(buses){
  const sel=qs('filterRoute'); if(!sel) return;
  const routes=[...new Set(buses.map(b=>b.route).filter(Boolean))];
  sel.innerHTML='<option value="">All routes</option>'+routes.map(r=>`<option value="${escapeHTML(r)}">${escapeHTML(r)}</option>`).join('');
}

function filterBuses(allBuses){
  const search=(qs('searchInput')?.value||'').toLowerCase();
  const route=qs('filterRoute')?.value||'';
  let filtered=allBuses;
  if(route) filtered=filtered.filter(b=>b.route===route);
  if(search) filtered=filtered.filter(b=>(b.name+' '+b.route+' '+b.owner+' '+b.price).toLowerCase().includes(search));
  renderBuses(filtered);
}

function handleBooking(encodedBusStr){
  const bus=JSON.parse(decodeURIComponent(encodedBusStr));
  const tel=bus.contact||'0597087499';
  const user=getCurrentUserName()||'Client';
  const message=`Booking request for ${bus.name} (${bus.route}) - Price: ${bus.price} - From: ${user}`;

  const bookings=JSON.parse(localStorage.getItem('bookings')||'[]');
  bookings.push({ busName: bus.name, owner: bus.owner, date: new Date().toLocaleString() });
  localStorage.setItem('bookings', JSON.stringify(bookings));

  openModal(`Request Bus: ${bus.name}`,
    `Route: ${bus.route}\nPrice: ${bus.price}\nOwner: ${bus.owner}\n\nChoose Call or SMS to ${tel}.`,
    `tel:${tel}`,
    `sms:${tel}?body=${encodeURIComponent(message)}`);
}

/* ----------------- Delete Bus ----------------- */
function deleteBus(busId) {
  if (!confirm('Are you sure you want to delete this bus?')) return;

  let buses = JSON.parse(localStorage.getItem('buses') || '[]');
  buses = buses.filter(b => b.id !== busId);
  localStorage.setItem('buses', JSON.stringify(buses));

  loadBuses();
}

/* ----------------- Modal ----------------- */
function openModal(title, body, callHref, smsHref){
  qs('modalTitle').textContent=title;
  qs('modalBody').textContent=body;
  qs('modalCall').setAttribute('href',callHref);
  qs('modalSms').setAttribute('href',smsHref);
  qs('modal').style.display='flex';
}
function closeModal(){qs('modal').style.display='none';}

/* ----------------- Helpers ----------------- */
function getCurrentUserName(){ try { return JSON.parse(localStorage.getItem('loggedInUser'))?.name||null } catch(e){return null} }
function escapeHTML(s){ if(!s) return''; return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]); }

/* ----------------- PWA ----------------- */
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('service-worker.js').then(()=>console.log('Service Worker Registered'));
}

/* ----------------- Event Delegation & Auto-run ----------------- */
document.addEventListener('DOMContentLoaded',()=> {
  loadBuses();

  // Delete & Booking Buttons (Event Delegation)
  const busList = qs('bus-list');
  if (busList) {
    busList.addEventListener('click', (e) => {
      if (e.target.classList.contains('delete-btn')) {
        const busId = e.target.dataset.id;
        deleteBus(busId);
      } else if (e.target.classList.contains('book-btn')) {
        const busData = e.target.dataset.bus;
        handleBooking(encodeURIComponent(busData));
      }
    });
  }

  // Back Button
  const backBtn = qs('backBtn');
  if (backBtn) backBtn.addEventListener('click', ()=> window.history.back());
});
