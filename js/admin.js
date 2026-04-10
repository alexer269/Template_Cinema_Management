const store = {
  movies: [
    { id: 1, title: 'Spider-Man 7', genre: 'Drama', durationMin: 128, posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500', status: 'NOW_SHOWING' },
    { id: 2, title: 'Godzilla x Kong', genre: 'Action', durationMin: 115, posterUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=500', status: 'NOW_SHOWING' },
    { id: 3, title: 'Kung Fu Panda 4', genre: 'Animation', durationMin: 94, posterUrl: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=500', status: 'COMING_SOON' }
  ],
  cinemas: [
    { id: 1, name: 'CGV Banna', address: '72 Rabuna', city: 'New York' },
    { id: 2, name: 'Lotte Cinema', address: '20 Winterfork', city: 'New York' },
    { id: 3, name: 'Galaxy Flewist', address: '116 Uquisties', city: 'New York' }
  ],
  rooms: [
    { id: 1, cinemaId: 1, name: 'Room 1', totalSeats: 120, roomType: 'IMAX' },
    { id: 2, cinemaId: 2, name: 'Room 2', totalSeats: 100, roomType: '3D' },
    { id: 3, cinemaId: 3, name: 'Room 3', totalSeats: 90, roomType: 'NORMAL' }
  ],
  showtimes: [
    { id: 1, movieId: 1, roomId: 1, startTime: '2026-04-08T19:30:00', price: 90000 },
    { id: 2, movieId: 2, roomId: 2, startTime: '2026-04-08T20:00:00', price: 85000 },
    { id: 3, movieId: 3, roomId: 3, startTime: '2026-04-09T18:45:00', price: 80000 }
  ],
  promotions: [
    { id: 1, code: 'DEMO10', description: 'Discount 10%', discountPercent: 10, validFrom: '2026-04-01', validTo: '2026-04-30', maxUses: 1000 },
    { id: 2, code: 'DEMO20', description: 'Discount 20%', discountPercent: 20, validFrom: '2026-04-05', validTo: '2026-05-05', maxUses: 800 },
    { id: 3, code: 'WEEKEND', description: 'Weekend Discount', discountPercent: 15, validFrom: '2026-04-01', validTo: '2026-06-01', maxUses: 500 }
  ],
  users: [
    { id: 1, username: 'admin', email: 'admin@demo.local', fullName: 'Sample Admin', role: 'ADMIN' },
    { id: 2, username: 'user', email: 'user@demo.local', fullName: 'Sample User', role: 'USER' },
    { id: 3, username: 'staff', email: 'staff@demo.local', fullName: 'Sample Staff', role: 'STAFF' }
  ]
};

const nextIds = {
  movie: 4,
  cinema: 4,
  room: 4,
  showtime: 4,
  promotion: 4
};

let editingMovieId = null;
let editingCinemaId = null;
let editingRoomId = null;
let editingShowtimeId = null;
let editingPromotionId = null;

function renderNavAuth() {
  const el = document.getElementById('navAuth');
  if (!el) return;
  if (typeof AUTH !== 'undefined' && AUTH.isLoggedIn()) {
    el.innerHTML = '<button class="btn-logout" onclick="AUTH.clear();localStorage.removeItem(\'role\');location.href=\'/html/index.html\'">Sign Out</button>';
  } else {
    el.innerHTML = '<a href="/html/login.html" class="btn-login">Sign In</a>';
  }
}

function initAdmin() {
  if (!AUTH.isLoggedIn()) {
    location.href = '/html/login.html?redirect=' + encodeURIComponent(location.href);
    return;
  }

  const role = (localStorage.getItem('role') || '').toUpperCase();
  if (role !== 'ADMIN') {
    document.getElementById('adminDenied').style.display = 'block';
    document.getElementById('adminContent').style.display = 'none';
    return;
  }

  document.getElementById('adminDenied').style.display = 'none';
  document.getElementById('adminContent').style.display = 'block';
  setupTabs();
  setupReportDates();
  loadSelects();
  loadMovies();
  loadCinemas();
  loadRooms();
  loadShowtimes();
  loadPromotions();
  loadUsers();
}

function setupTabs() {
  document.querySelectorAll('.admin-tab').forEach(t => {
    t.onclick = () => {
      document.querySelectorAll('.admin-tab').forEach(x => x.classList.remove('active'));
      document.querySelectorAll('.admin-panel').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      document.getElementById('panel-' + t.dataset.tab).classList.add('active');
    };
  });
}

function setupReportDates() {
  const d = new Date();
  document.getElementById('repFrom').value = new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
  document.getElementById('repTo').value = d.toISOString().split('T')[0];
}

async function loadSelects() {
  const rSel = document.getElementById('rCinemaId');
  rSel.innerHTML = '<option value="">-- Select cinema --</option>' + store.cinemas.map(c =>
    `<option value="${c.id}">${c.name}</option>`).join('');

  const sMovie = document.getElementById('sMovieId');
  sMovie.innerHTML = '<option value="">-- Select movie --</option>' + store.movies.map(m =>
    `<option value="${m.id}">${m.title}</option>`).join('');

  const sRoom = document.getElementById('sRoomId');
  sRoom.innerHTML = '<option value="">-- Select room --</option>' + store.rooms.map(r => {
    const cinema = store.cinemas.find(c => c.id === r.cinemaId);
    const cinemaName = cinema ? cinema.name : 'N/A';
    return `<option value="${r.id}">${cinemaName} - ${r.name}</option>`;
  }).join('');
}

// Movies
async function loadMovies() {
  document.getElementById('moviesTable').innerHTML = `
    <table class="admin-table">
      <tr><th>ID</th><th>Name</th><th>Genre</th><th>Status</th><th></th></tr>
      ${store.movies.map(m => `
        <tr><td>${m.id}</td><td>${m.title}</td><td>${m.genre || ''}</td><td>${m.status || ''}</td>
        <td>
          <button class="btn btn-outline" onclick="editMovie(${m.id})">Edit</button>
          <button class="btn btn-outline" onclick="deleteMovie(${m.id})">Delete</button>
        </td></tr>
      `).join('')}
    </table>`;
}

async function addMovie() {
  const body = {
    title: document.getElementById('mTitle').value,
    genre: document.getElementById('mGenre').value,
    durationMin: parseInt(document.getElementById('mDuration').value) || null,
    posterUrl: document.getElementById('mPoster').value || null,
    status: document.getElementById('mStatus').value,
    description: '',
    rating: 0
  };
  if (!body.title) { alert('Enter movie title'); return; }
  body.id = nextIds.movie++;
  store.movies.push(body);
  loadMovies();
  loadSelects();
  clearMovieForm();
}

function editMovie(id) {
  const m = store.movies.find(x => x.id === id);
  if (!m) return;
  editingMovieId = id;
  document.getElementById('mTitle').value = m.title;
  document.getElementById('mGenre').value = m.genre || '';
  document.getElementById('mDuration').value = m.durationMin || '';
  document.getElementById('mPoster').value = m.posterUrl || '';
  document.getElementById('mStatus').value = m.status || 'NOW_SHOWING';

  const btn = document.querySelector('#panel-movies button.btn-primary');
  if (btn) btn.textContent = 'Update movies';
}

function clearMovieForm() {
  document.getElementById('mTitle').value = '';
  document.getElementById('mGenre').value = '';
  document.getElementById('mDuration').value = '';
  document.getElementById('mPoster').value = '';
  document.getElementById('mStatus').value = 'NOW_SHOWING';
  
  editingMovieId = null;
  const btn = document.querySelector('#panel-movies button.btn-primary');
  if (btn) btn.textContent = 'Add Movie';
}

async function updateMovie(id) {
  const body = {
    title: document.getElementById('mTitle').value,
    genre: document.getElementById('mGenre').value,
    durationMin: parseInt(document.getElementById('mDuration').value) || null,
    posterUrl: document.getElementById('mPoster').value || null,
    status: document.getElementById('mStatus').value,
    description: '',
    rating: 0
  };
  if (!body.title) { alert('Enter movie title'); return; }
  const idx = store.movies.findIndex(x => x.id === id);
  if (idx < 0) return;
  store.movies[idx] = { ...store.movies[idx], ...body };
  loadMovies();
  loadSelects();
  clearMovieForm();
}

async function deleteMovie(id) {
  if (!confirm('Delete this movie?')) return;
  store.movies = store.movies.filter(x => x.id !== id);
  store.showtimes = store.showtimes.filter(x => x.movieId !== id);
  loadMovies();
  loadShowtimes();
  loadSelects();
}

// Cinemas
async function loadCinemas() {
  document.getElementById('cinemasTable').innerHTML = `
    <table class="admin-table">
      <tr><th>ID</th><th>Name</th><th>Address</th><th>City</th><th></th></tr>
      ${store.cinemas.map(c => `
        <tr><td>${c.id}</td><td>${c.name}</td><td>${c.address || ''}</td><td>${c.city || ''}</td>
        <td>
          <button class="btn btn-outline" onclick="editCinema(${c.id})">Edit</button>
          <button class="btn btn-outline" onclick="deleteCinema(${c.id})">Delete</button>
        </td></tr>
      `).join('')}
    </table>`;
}

async function addCinema() {
  const body = {
    name: document.getElementById('cName').value,
    address: document.getElementById('cAddress').value || null,
    city: document.getElementById('cCity').value || null
  };
  if (!body.name) { alert('Enter cinema name'); return; }
  body.id = nextIds.cinema++;
  store.cinemas.push(body);
  loadCinemas();
  loadSelects();
  clearCinemaForm();
}

function editCinema(id) {
  const c = store.cinemas.find(x => x.id === id);
  if (!c) return;
  editingCinemaId = id;
  document.getElementById('cName').value = c.name;
  document.getElementById('cAddress').value = c.address || '';
  document.getElementById('cCity').value = c.city || '';

  const btn = document.querySelector('#panel-cinemas button.btn-primary');
  if (btn) btn.textContent = 'Update cinema';
}

function clearCinemaForm() {
  document.getElementById('cName').value = '';
  document.getElementById('cAddress').value = '';
  document.getElementById('cCity').value = '';
  
  editingCinemaId = null;
  const btn = document.querySelector('#panel-cinemas button.btn-primary');
  if (btn) btn.textContent = 'Add Cinema';
}

async function updateCinema(id) {
  const body = {
    name: document.getElementById('cName').value,
    address: document.getElementById('cAddress').value || null,
    city: document.getElementById('cCity').value || null
  };
  if (!body.name) { alert('Enter cinema name'); return; }
  const idx = store.cinemas.findIndex(x => x.id === id);
  if (idx < 0) return;
  store.cinemas[idx] = { ...store.cinemas[idx], ...body };
  loadCinemas();
  loadSelects();
  clearCinemaForm();
}

async function deleteCinema(id) {
  if (!confirm('Delete this cinema?')) return;
  store.cinemas = store.cinemas.filter(x => x.id !== id);
  store.rooms = store.rooms.filter(x => x.cinemaId !== id);
  loadCinemas();
  loadRooms();
  loadShowtimes();
  loadSelects();
}

// Rooms
async function loadRooms() {
  document.getElementById('roomsTable').innerHTML = `
    <table class="admin-table">
      <tr><th>ID</th><th>Cinema</th><th>Rooms</th><th>Seat Count</th><th>Type</th><th></th></tr>
      ${store.rooms.map(r => {
        const cinema = store.cinemas.find(c => c.id === r.cinemaId);
        const cinemaName = cinema ? cinema.name : 'N/A';
        return `<tr><td>${r.id}</td><td>${cinemaName}</td><td>${r.name}</td><td>${r.totalSeats}</td><td>${r.roomType || ''}</td>
          <td>
            <button class="btn btn-outline" onclick="editRoom(${r.id})">Edit</button>
            <button class="btn btn-outline" onclick="deleteRoom(${r.id})">Delete</button>
          </td></tr>`;
      }).join('')}
    </table>`;
}

async function addRoom() {
  const cinemaId = document.getElementById('rCinemaId').value;
  const body = {
    cinemaId: cinemaId ? parseInt(cinemaId) : null,
    name: document.getElementById('rName').value,
    totalSeats: parseInt(document.getElementById('rTotalSeats').value) || 100,
    roomType: document.getElementById('rRoomType').value || 'NORMAL'
  };
  if (!body.cinemaId || !body.name) { alert('Select a cinema and enter room name'); return; }
  body.id = nextIds.room++;
  store.rooms.push(body);
  loadRooms();
  loadSelects();
  clearRoomForm();
}

function editRoom(id) {
  const r = store.rooms.find(x => x.id === id);
  if (!r) return;
  editingRoomId = id;
  document.getElementById('rCinemaId').value = r.cinemaId;
  document.getElementById('rName').value = r.name;
  document.getElementById('rTotalSeats').value = r.totalSeats;
  document.getElementById('rRoomType').value = r.roomType || 'NORMAL';

  const btn = document.querySelector('#panel-rooms button.btn-primary');
  if (btn) btn.textContent = 'Update room';
}

function clearRoomForm() {
  document.getElementById('rCinemaId').value = '';
  document.getElementById('rName').value = '';
  document.getElementById('rTotalSeats').value = '';
  document.getElementById('rRoomType').value = 'NORMAL';
  
  editingRoomId = null;
  const btn = document.querySelector('#panel-rooms button.btn-primary');
  if (btn) btn.textContent = 'Add Room';
}

async function updateRoom(id) {
  const cinemaId = document.getElementById('rCinemaId').value;
  const body = {
    cinemaId: cinemaId ? parseInt(cinemaId) : null,
    name: document.getElementById('rName').value,
    totalSeats: parseInt(document.getElementById('rTotalSeats').value) || 100,
    roomType: document.getElementById('rRoomType').value || 'NORMAL'
  };
  if (!body.cinemaId || !body.name) { alert('Select a cinema and enter room name'); return; }
  const idx = store.rooms.findIndex(x => x.id === id);
  if (idx < 0) return;
  store.rooms[idx] = { ...store.rooms[idx], ...body };
  loadRooms();
  loadSelects();
  clearRoomForm();
}

async function deleteRoom(id) {
  if (!confirm('Delete this room?')) return;
  store.rooms = store.rooms.filter(x => x.id !== id);
  store.showtimes = store.showtimes.filter(x => x.roomId !== id);
  loadRooms();
  loadShowtimes();
  loadSelects();
}

// Showtimes
async function loadShowtimes() {
  document.getElementById('showtimesTable').innerHTML = `
    <table class="admin-table">
      <tr><th>ID</th><th>Movie</th><th>Rooms</th><th>Time</th><th>Price</th><th></th></tr>
      ${store.showtimes.map(s => {
        const movie = store.movies.find(m => m.id === s.movieId);
        const room = store.rooms.find(r => r.id === s.roomId);
        return `<tr><td>${s.id}</td><td>${movie ? movie.title : 'N/A'}</td><td>${room ? room.name : 'N/A'}</td>
          <td>${s.startTime ? new Date(s.startTime).toLocaleString('vi-VN') : ''}</td>
          <td>${(s.price || 0).toLocaleString('vi-VN')} ₫</td>
          <td>
            <button class="btn btn-outline" onclick="editShowtime(${s.id})">Edit</button>
            <button class="btn btn-outline" onclick="deleteShowtime(${s.id})">Delete</button>
          </td></tr>`;
      }).join('')}
    </table>`;
}

async function addShowtime() {
  const movieId = document.getElementById('sMovieId').value;
  const roomId = document.getElementById('sRoomId').value;
  const startVal = document.getElementById('sStartTime').value;
  const body = {
    movieId: movieId ? parseInt(movieId) : null,
    roomId: roomId ? parseInt(roomId) : null,
    startTime: startVal ? startVal + ':00' : null,
    price: parseFloat(document.getElementById('sPrice').value) || 75000
  };
  if (!body.movieId || !body.roomId || !body.startTime) {
    alert('Select movie, room, and showtime');
    return;
  }
  if (body.startTime && body.startTime.length === 16) body.startTime += ':00';
  body.id = nextIds.showtime++;
  store.showtimes.push(body);
  loadShowtimes();
  clearShowtimeForm();
}

function editShowtime(id) {
  const s = store.showtimes.find(x => x.id === id);
  if (!s) return;
  editingShowtimeId = id;
  document.getElementById('sMovieId').value = s.movieId;
  document.getElementById('sRoomId').value = s.roomId;
  const dateObj = new Date(s.startTime);
  document.getElementById('sStartTime').value = dateObj.toISOString().slice(0, 16);
  document.getElementById('sPrice').value = s.price || 75000;

  const btn = document.querySelector('#panel-showtimes button.btn-primary');
  if (btn) btn.textContent = 'Update showtime';
}

function clearShowtimeForm() {
  document.getElementById('sMovieId').value = '';
  document.getElementById('sRoomId').value = '';
  document.getElementById('sStartTime').value = '';
  document.getElementById('sPrice').value = '';
  
  editingShowtimeId = null;
  const btn = document.querySelector('#panel-showtimes button.btn-primary');
  if (btn) btn.textContent = 'Add Showtime';
}

async function updateShowtime(id) {
  const movieId = document.getElementById('sMovieId').value;
  const roomId = document.getElementById('sRoomId').value;
  const startVal = document.getElementById('sStartTime').value;
  const body = {
    movieId: movieId ? parseInt(movieId) : null,
    roomId: roomId ? parseInt(roomId) : null,
    startTime: startVal ? startVal + ':00' : null,
    price: parseFloat(document.getElementById('sPrice').value) || 75000
  };
  if (!body.movieId || !body.roomId || !body.startTime) {
    alert('Select movie, room, and showtime');
    return;
  }
  if (body.startTime && body.startTime.length === 16) body.startTime += ':00';
  const idx = store.showtimes.findIndex(x => x.id === id);
  if (idx < 0) return;
  store.showtimes[idx] = { ...store.showtimes[idx], ...body };
  loadShowtimes();
  clearShowtimeForm();
}

async function deleteShowtime(id) {
  if (!confirm('Delete this showtime?')) return;
  store.showtimes = store.showtimes.filter(x => x.id !== id);
  loadShowtimes();
}

// Promotions
async function loadPromotions() {
  document.getElementById('promotionsTable').innerHTML = `
    <table class="admin-table">
      <tr><th>ID</th><th>Code</th><th>%</th><th>From</th><th>To</th><th></th></tr>
      ${store.promotions.map(p => `
        <tr><td>${p.id}</td><td>${p.code}</td><td>${p.discountPercent}%</td><td>${p.validFrom}</td><td>${p.validTo}</td>
        <td>
          <button class="btn btn-outline" onclick="editPromotion(${p.id})">Edit</button>
          <button class="btn btn-outline" onclick="deletePromotion(${p.id})">Delete</button>
        </td></tr>
      `).join('')}
    </table>`;
}

async function addPromotion() {
  const body = {
    code: document.getElementById('pCode').value,
    description: document.getElementById('pDesc').value,
    discountPercent: parseInt(document.getElementById('pPercent').value) || 10,
    validFrom: document.getElementById('pFrom').value || new Date().toISOString().split('T')[0],
    validTo: document.getElementById('pTo').value || new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
    maxUses: 1000
  };
  if (!body.code) { alert('Enter promotion code'); return; }
  body.id = nextIds.promotion++;
  body.maxUses = parseInt(document.getElementById('pMaxUses').value) || 1000;
  store.promotions.push(body);
  loadPromotions();
  clearPromotionForm();
}

function editPromotion(id) {
  const p = store.promotions.find(x => x.id === id);
  if (!p) return;
  editingPromotionId = id;
  document.getElementById('pCode').value = p.code;
  document.getElementById('pDesc').value = p.description || '';
  document.getElementById('pPercent').value = p.discountPercent;
  document.getElementById('pFrom').value = p.validFrom;
  document.getElementById('pTo').value = p.validTo;
  document.getElementById('pMaxUses').value = p.maxUses || 1000;

  const btn = document.querySelector('#panel-promotions button.btn-primary');
  if (btn) btn.textContent = 'Update promotion';
}

function clearPromotionForm() {
  document.getElementById('pCode').value = '';
  document.getElementById('pDesc').value = '';
  document.getElementById('pPercent').value = '10';
  document.getElementById('pFrom').value = new Date().toISOString().split('T')[0];
  document.getElementById('pTo').value = new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0];
  document.getElementById('pMaxUses').value = '1000';
  
  editingPromotionId = null;
  const btn = document.querySelector('#panel-promotions button.btn-primary');
  if (btn) btn.textContent = 'Add Promotion';
}

async function updatePromotion(id) {
  const body = {
    code: document.getElementById('pCode').value,
    description: document.getElementById('pDesc').value,
    discountPercent: parseInt(document.getElementById('pPercent').value) || 10,
    validFrom: document.getElementById('pFrom').value,
    validTo: document.getElementById('pTo').value,
    maxUses: parseInt(document.getElementById('pMaxUses').value) || 1000
  };
  if (!body.code) { alert('Enter promotion code'); return; }
  const idx = store.promotions.findIndex(x => x.id === id);
  if (idx < 0) return;
  store.promotions[idx] = { ...store.promotions[idx], ...body };
  loadPromotions();
  clearPromotionForm();
}

async function deletePromotion(id) {
  if (!confirm('Delete this promotion?')) return;
  store.promotions = store.promotions.filter(x => x.id !== id);
  loadPromotions();
}

// Users
async function loadUsers() {
  document.getElementById('usersTable').innerHTML = `
    <table class="admin-table">
      <tr><th>ID</th><th>Username</th><th>Email</th><th>Full Name</th><th>Role</th></tr>
      ${store.users.map(u => `
        <tr><td>${u.id}</td><td>${u.username}</td><td>${u.email}</td><td>${u.fullName || ''}</td><td>${u.role}</td></tr>
      `).join('')}
    </table>`;
}

// Reports
async function loadRevenue() {
  const from = document.getElementById('repFrom').value;
  const to = document.getElementById('repTo').value;

  const byDate = {
    '2026-04-01': 3200000,
    '2026-04-02': 4100000,
    '2026-04-03': 2800000
  };
  const totalRevenue = Object.values(byDate).reduce((sum, v) => sum + v, 0);
  const totalTickets = 186;
  const top = [
    { title: 'Lat Mat 7', revenue: 5200000 },
    { title: 'Godzilla x Kong', revenue: 4300000 },
    { title: 'Kung Fu Panda 4', revenue: 3100000 }
  ];

  let html = `<p><strong>Khoang ngay:</strong> ${from || 'N/A'} den ${to || 'N/A'} (demo)</p>`;
  html += `<p><strong>Doanh thu:</strong> ${totalRevenue.toLocaleString('vi-VN')} ₫</p>`;
  html += `<p><strong>Tickets:</strong> ${totalTickets}</p>`;
  html += '<h4>Daily details</h4><ul>';
  for (const [d, v] of Object.entries(byDate)) {
    html += `<li>${d}: ${Number(v).toLocaleString('vi-VN')} ₫</li>`;
  }
  html += '</ul>';
  html += '<h4>Top movies doanh thu</h4><ol>';
  top.forEach(t => { html += `<li>${t.title}: ${(t.revenue || 0).toLocaleString('vi-VN')} ₫</li>`; });
  html += '</ol>';
  document.getElementById('reportsContent').innerHTML = html;
}

function onMoviePrimaryClick() {
  if (editingMovieId == null) addMovie();
  else updateMovie(editingMovieId);
}

function onCinemaPrimaryClick() {
  if (editingCinemaId == null) addCinema();
  else updateCinema(editingCinemaId);
}

function onRoomPrimaryClick() {
  if (editingRoomId == null) addRoom();
  else updateRoom(editingRoomId);
}

function onShowtimePrimaryClick() {
  if (editingShowtimeId == null) addShowtime();
  else updateShowtime(editingShowtimeId);
}

function onPromotionPrimaryClick() {
  if (editingPromotionId == null) addPromotion();
  else updatePromotion(editingPromotionId);
}

function bindPrimaryButtons() {
  const movieBtn = document.querySelector('#panel-movies button.btn-primary');
  if (movieBtn) movieBtn.onclick = onMoviePrimaryClick;

  const cinemaBtn = document.querySelector('#panel-cinemas button.btn-primary');
  if (cinemaBtn) cinemaBtn.onclick = onCinemaPrimaryClick;

  const roomBtn = document.querySelector('#panel-rooms button.btn-primary');
  if (roomBtn) roomBtn.onclick = onRoomPrimaryClick;

  const showtimeBtn = document.querySelector('#panel-showtimes button.btn-primary');
  if (showtimeBtn) showtimeBtn.onclick = onShowtimePrimaryClick;

  const promotionBtn = document.querySelector('#panel-promotions button.btn-primary');
  if (promotionBtn) promotionBtn.onclick = onPromotionPrimaryClick;
}

document.addEventListener('DOMContentLoaded', () => {
  renderNavAuth();
  bindPrimaryButtons();
  initAdmin();
});
