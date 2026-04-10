const DEMO_MOVIES = [
  { id: 1, title: 'Spider-Man 7' },
  { id: 2, title: 'Godzilla x Kong' },
  { id: 3, title: 'Kung Fu Panda 4' }
];

const DEMO_CINEMAS = [
  { id: 1, name: 'CGV Banna' },
  { id: 2, name: 'Lotte Cinema' },
  { id: 3, name: 'Galaxy Flewist' }
];

const DEMO_SHOWTIMES = [
  { id: 101, movieId: 1, cinemaId: 1, time: '19:30', price: 90000, roomName: 'Room 1' },
  { id: 102, movieId: 2, cinemaId: 2, time: '20:00', price: 85000, roomName: 'Room 2' },
  { id: 103, movieId: 3, cinemaId: 3, time: '18:45', price: 80000, roomName: 'Room 3' }
];

const DEMO_BOOKINGS_KEY = 'demoBookings';

let selectedShowtimeId = null;
let selectedSeats = new Map(); // id -> price

function getDemoBookings() {
  try {
    const raw = localStorage.getItem(DEMO_BOOKINGS_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

function saveDemoBookings(list) {
  localStorage.setItem(DEMO_BOOKINGS_KEY, JSON.stringify(list || []));
}

function getCurrentUsername() {
  return localStorage.getItem('username') || 'guest';
}

function showBookingFeedback(message, type = 'info') {
  const el = document.getElementById('bookingFeedback');
  if (!el) return;
  const colors = {
    info: '#93c5fd',
    success: '#4ade80',
    error: '#fca5a5'
  };
  el.style.display = 'block';
  el.style.color = colors[type] || colors.info;
  el.textContent = message;
}

function clearBookingFeedback() {
  const el = document.getElementById('bookingFeedback');
  if (!el) return;
  el.style.display = 'none';
  el.textContent = '';
}

function renderNavAuth() {
  const el = document.getElementById('navAuth');
  if (!el) return;
  if (typeof AUTH !== 'undefined' && AUTH.isLoggedIn()) {
    el.innerHTML = '<button class="btn-logout" onclick="AUTH.clear();location.reload()">Sign Out</button>';
  } else {
    el.innerHTML = '<a href="/html/login.html" class="btn-login">Sign In</a>';
  }
  const notice = document.getElementById('guestNotice');
  if (notice) notice.style.display = AUTH.isLoggedIn() ? 'none' : 'block';
}

async function loadMoviesSelect() {
  const arr = DEMO_MOVIES;
  const select = document.getElementById('movieSelect');
  const params = new URLSearchParams(location.search);
  const preMovie = params.get('movieId');
  select.innerHTML = '<option value="">-- Select movie --</option>' + arr.map(m =>
    `<option value="${m.id}" ${preMovie == m.id ? 'selected' : ''}>${m.title}</option>`
  ).join('');
}

async function loadCinemasSelect() {
  const cinemas = DEMO_CINEMAS;
  const select = document.getElementById('cinemaSelect');
  select.innerHTML = '<option value="">-- Select cinema --</option>' + (cinemas || []).map(c =>
    `<option value="${c.id}">${c.name}</option>`
  ).join('');
}

async function loadShowtimes() {
  const movieId = document.getElementById('movieSelect').value;
  const cinemaId = document.getElementById('cinemaSelect').value;
  const date = document.getElementById('dateSelect').value;
  if (!movieId || !date) {
    alert('Please select a movie and date');
    return;
  }
  const showtimes = DEMO_SHOWTIMES.filter(s =>
    String(s.movieId) === String(movieId) && (!cinemaId || String(s.cinemaId) === String(cinemaId))
  );
  const list = document.getElementById('showtimesList');
  list.innerHTML = (showtimes || []).map(s => {
    const startTime = `${date}T${s.time}:00`;
    return `
    <div class="showtime-item" onclick="selectShowtime(${s.id}, this)">
      <div><strong>${new Date(startTime).toLocaleTimeString('vi-VN', {hour:'2-digit',minute:'2-digit'})}</strong></div>
      <div style="color:#e50914;font-weight:600">${(s.price || 0).toLocaleString('vi-VN')} ₫</div>
    </div>
  `;
  }).join('');
  if (!list.innerHTML) {
    list.innerHTML = '<p style="color:#888">No demo showtimes for this selection</p>';
  }
  document.getElementById('seatsSection').style.display = 'none';
}

function selectShowtime(id, el) {
  clearBookingFeedback();
  if (!AUTH.isLoggedIn()) {
    if (confirm('You need to sign in to select seats. Go to the sign-in page?')) {
      location.href = '/html/login.html?redirect=' + encodeURIComponent(location.href);
    }
    return;
  }
  selectedShowtimeId = id;
  document.querySelectorAll('.showtime-item').forEach(x => x.classList.remove('selected'));
  el.classList.add('selected');
  selectedSeats.clear();
  loadSeats(id);
}

async function loadSeats(showtimeId) {
  try {
    const showtime = DEMO_SHOWTIMES.find(s => s.id === showtimeId);
    if (!showtime) throw new Error('Demo showtime not found');

    const rows = ['A', 'B', 'C', 'D'];
    const seatsPerRow = 8;
    const bookedSet = new Set([2, 7, 11, 16, 21].map(n => n + (showtimeId % 3)));

    const grid = document.getElementById('seatsGrid');
    const showtimeInfo = document.getElementById('showtimeInfo');

    showtimeInfo.textContent = `${showtime.roomName} - Choose your seats`;
    grid.innerHTML = rows.map((rowLabel, rowIdx) => {
      let rowHtml = '';
      for (let i = 1; i <= seatsPerRow; i++) {
        const seatId = rowIdx * seatsPerRow + i;
        const booked = bookedSet.has(seatId);
        rowHtml += `<div class="seat ${booked ? 'booked' : 'available'}"
          data-id="${seatId}" data-price="${showtime.price}"
          ${booked ? '' : 'onclick="toggleSeat(this)"'}>${rowLabel}${i}</div>`;
      }
      return rowHtml;
    }).join('');

    document.getElementById('seatsSection').style.display = 'block';
    updateTotal();
  } catch (error) {
    console.error('Seat load error:', error);
    const grid = document.getElementById('seatsGrid');
    const showtimeInfo = document.getElementById('showtimeInfo');
    grid.innerHTML = `<p style="grid-column:1/-1;color:#e50914;text-align:center;margin:2rem 0">${error.message || 'Failed to load seat map'}</p>`;
    showtimeInfo.textContent = 'Failed to load seats';
    document.getElementById('seatsSection').style.display = 'block';
  }
}

function toggleSeat(el) {
  clearBookingFeedback();
  if (el.classList.contains('booked')) return;
  el.classList.toggle('selected');
  const id = parseInt(el.dataset.id);
  const price = parseFloat(el.dataset.price);
  if (el.classList.contains('selected')) selectedSeats.set(id, price);
  else selectedSeats.delete(id);
  updateTotal();
}

function updateTotal() {
  let total = 0;
  selectedSeats.forEach(p => total += p);
  document.getElementById('totalPrice').textContent = total.toLocaleString('vi-VN') + ' ₫';
}

async function confirmBooking() {
  clearBookingFeedback();
  if (!selectedShowtimeId) {
    showBookingFeedback('Please choose a showtime', 'error');
    alert('Please select a showtime');
    return;
  }
  const seatIds = Array.from(selectedSeats.keys());
  if (seatIds.length === 0) {
    showBookingFeedback('Please choose at least one seat', 'error');
    alert('Please select at least one seat');
    return;
  }
  const confirmBtn = document.getElementById('confirmBookingBtn');
  if (confirmBtn) {
    confirmBtn.setAttribute('disabled', 'true');
    confirmBtn.textContent = 'Processing...';
  }
  showBookingFeedback('Sending booking request...', 'info');

  try {
    const showtime = DEMO_SHOWTIMES.find(s => s.id === selectedShowtimeId);
    if (!showtime) throw new Error('Showtime not found');

    const movie = DEMO_MOVIES.find(m => m.id === showtime.movieId);
    const cinema = DEMO_CINEMAS.find(c => c.id === showtime.cinemaId);
    const totalPrice = Array.from(selectedSeats.values()).reduce((sum, p) => sum + p, 0);
    const now = Date.now();
    const bookingCode = `BK${now}`;
    const booking = {
      id: now,
      bookingCode,
      username: getCurrentUsername(),
      movieId: showtime.movieId,
      movieTitle: movie ? movie.title : 'Movie demo',
      cinemaName: cinema ? cinema.name : 'Demo cinema',
      roomName: showtime.roomName,
      showtimeStartTime: `${document.getElementById('dateSelect').value}T${showtime.time}:00`,
      seatIds,
      seatLabels: seatIds.map(id => {
        const row = ['A', 'B', 'C', 'D'][Math.floor((id - 1) / 8)] || 'A';
        const num = ((id - 1) % 8) + 1;
        return `${row}${num}`;
      }),
      totalPrice,
      promotionCode: document.getElementById('promoCode')?.value?.trim() || '',
      status: 'PENDING'
    };

    const list = getDemoBookings();
    list.unshift(booking);
    saveDemoBookings(list);

    showBookingFeedback('Booking successful, redirecting to payment page...', 'success');
    window.location.href = `/html/payment.html?code=${encodeURIComponent(bookingCode)}`;
  } catch (err) {
    console.error('Booking confirmation error:', err);
    showBookingFeedback('Cannot connect to server, please try again', 'error');
    alert('Cannot connect to server, please try again');
  } finally {
    if (confirmBtn) {
      confirmBtn.removeAttribute('disabled');
      confirmBtn.textContent = 'Confirm Booking';
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderNavAuth();
  const dateInput = document.getElementById('dateSelect');
  const params = new URLSearchParams(location.search);
  if (dateInput) {
    dateInput.min = new Date().toISOString().split('T')[0];
    dateInput.value = params.get('date') || dateInput.min;
  }
  loadMoviesSelect();
  loadCinemasSelect();
});

// Ensure inline onclick handlers always resolve from global scope.
window.loadShowtimes = loadShowtimes;
window.selectShowtime = selectShowtime;
window.toggleSeat = toggleSeat;
window.confirmBooking = confirmBooking;
