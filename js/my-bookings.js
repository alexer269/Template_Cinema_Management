const DEMO_BOOKINGS_KEY = 'demoBookings';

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

function renderNavAuth() {
  const el = document.getElementById('navAuth');
  if (!el) return;
  if (typeof AUTH !== 'undefined' && AUTH.isLoggedIn()) {
    el.innerHTML = '<button class="btn-logout" onclick="AUTH.clear();location.reload()">Sign Out</button>';
  } else {
    el.innerHTML = '<a href="/html/login.html?redirect=' + encodeURIComponent(location.pathname + location.search) + '" class="btn-login">Sign In</a>';
  }
}

async function loadBookings() {
  if (!AUTH.isLoggedIn()) {
    document.getElementById('loginPrompt').style.display = 'block';
    const loginLink = document.getElementById('loginLink');
    if (loginLink) loginLink.href = '/html/login.html?redirect=' + encodeURIComponent(location.href);
    document.getElementById('bookingsList').innerHTML = '';
    return;
  }
  document.getElementById('loginPrompt').style.display = 'none';
  const list = getDemoBookings().filter(b => b.username === getCurrentUsername());
  const container = document.getElementById('bookingsList');
  container.innerHTML = (list || []).map(b => {
    const showtimeStr = b.showtimeStartTime ? new Date(b.showtimeStartTime).toLocaleString('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }) : '';
    const seatsStr = (b.seatLabels && b.seatLabels.length) ? b.seatLabels.join(', ') : (b.seatIds?.length ? b.seatIds.length + ' seats' : '');
    return `
    <div class="booking-card" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:1rem;padding:1.25rem;background:#1f1f1f;border-radius:12px;margin-bottom:1rem">
      <div style="flex:1;min-width:200px">
        <strong style="color:white;font-size:1.1rem">Booking code: ${b.bookingCode}</strong>
        <p style="color:#e5e5e5;margin:0.5rem 0">${b.movieTitle || 'Movie'}</p>
        <p style="color:#888;margin:0.25rem 0">${b.cinemaName || ''} - ${b.roomName || ''}</p>
        <p style="color:#888;margin:0.25rem 0">${showtimeStr}</p>
        <p style="color:#888;margin:0.25rem 0">Seats: ${seatsStr}</p>
        <p style="color:#e50914;font-weight:600;margin-top:0.5rem">${(b.totalPrice || 0).toLocaleString('vi-VN')} ₫</p>
        <p style="font-size:0.9rem;margin-top:0.5rem">Status: <span style="color:${b.status === 'CONFIRMED' ? '#10b981' : b.status === 'CANCELLED' ? '#ef4444' : '#f59e0b'}">${b.status === 'CONFIRMED' ? 'Paid' : b.status === 'CANCELLED' ? 'Cancelled' : 'Pending Payment'}</span></p>
      </div>
      <div style="display:flex;flex-direction:column;gap:0.5rem">
        ${b.status === 'PENDING' ? `
          <a href="/html/payment.html?code=${encodeURIComponent(b.bookingCode)}" class="btn btn-primary">Payment</a>
          <button class="btn btn-outline" onclick="cancelBooking(${b.id})">Cancel Ticket</button>
        ` : b.movieId ? `<a href="/html/movie-detail.html?id=${b.movieId}" class="btn btn-outline">Xem movies</a>` : ''}
      </div>
    </div>
  `}).join('') || '<p style="color:#888">No bookings yet. <a href="/html/booking.html" style="color:var(--primary)">Book Now</a></p>';
}

async function cancelBooking(id) {
  if (!confirm('Are you sure you want to cancel this booking?')) return;
  const list = getDemoBookings();
  const idx = list.findIndex(b => b.id === id && b.username === getCurrentUsername());
  if (idx < 0) {
    alert('Booking not found');
    return;
  }
  list[idx].status = 'CANCELLED';
  saveDemoBookings(list);
  loadBookings();
}

document.addEventListener('DOMContentLoaded', () => {
  renderNavAuth();
  loadBookings();
});
