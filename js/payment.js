let currentBooking = null;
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
    el.innerHTML = '<a href="/html/login.html" class="btn-login">Sign In</a>';
  }
}

async function confirmBookingAfterPayment() {
  if (!currentBooking || !currentBooking.id) return false;
  const list = getDemoBookings();
  const idx = list.findIndex(b => b.id === currentBooking.id);
  if (idx < 0) return false;
  list[idx].status = 'CONFIRMED';
  currentBooking = list[idx];
  saveDemoBookings(list);
  return true;
}

async function loadPayment() {
  const code = new URLSearchParams(location.search).get('code');
  const payment_Status = new URLSearchParams(location.search).get('vnp_ResponseCode'); // Callback from VNPay
  
  if (!code) {
    document.getElementById('paymentContent').innerHTML = '<p style="color:#888">Booking not found. <a href="/html/my-bookings.html">My Tickets</a></p>';
    return;
  }

  const list = getDemoBookings();
  currentBooking = list.find(b => b.bookingCode === code && b.username === getCurrentUsername());
  if (!currentBooking) {
    document.getElementById('paymentContent').innerHTML = '<p style="color:#888">Booking does not exist. <a href="/html/my-bookings.html">My Tickets</a></p>';
    return;
  }
  
  const detail = [];
  if (currentBooking.movieTitle) detail.push(currentBooking.movieTitle);
  if (currentBooking.cinemaName) detail.push(currentBooking.cinemaName);
  if (currentBooking.showtimeStartTime) detail.push(new Date(currentBooking.showtimeStartTime).toLocaleString('vi-VN'));
  
  document.getElementById('bookingInfo').innerHTML = `Booking code: <strong>${currentBooking.bookingCode}</strong>${detail.length ? '<br><span style="color:#888;font-size:0.9rem">' + detail.join(' • ') + '</span>' : ''}`;
  document.getElementById('totalAmount').textContent = (currentBooking.totalPrice || 0).toLocaleString('vi-VN') + ' ₫';
  
  // If VNPay redirects back with response code
  if (payment_Status === '00') {
    // Payment successful, confirm booking
    const confirmed = await confirmBookingAfterPayment();
    if (confirmed) {
      document.getElementById('paymentContent').innerHTML = '<div style="padding:2rem;text-align:center;background:rgba(16,185,129,0.1);border-radius:8px;border:2px solid #10b981"><p style="color:#10b981;font-size:1.2rem;font-weight:600">✓ Payment successful!</p><p style="color:#888;margin-top:0.5rem">Your booking has been confirmed.</p><p style="margin-top:1rem"><a class="btn btn-primary" href="/html/my-bookings.html">View My Tickets</a></p></div>';
      const btn = document.getElementById('btnPay');
      if (btn) btn.style.display = 'none';
      return;
    }
  } else if (payment_Status && payment_Status !== '00') {
    // Payment failed
    document.getElementById('paymentContent').innerHTML = '<div style="padding:2rem;text-align:center;background:rgba(239,68,68,0.1);border-radius:8px;border:2px solid #ef4444"><p style="color:#ef4444;font-size:1.1rem;font-weight:600">⚠ Payment failed</p><p style="color:#888;margin-top:0.5rem">Error code: ' + payment_Status + '. Please try again.</p></div>';
    // Still allow retry payment
  }

  // Check current booking status
  if (currentBooking.status === 'CONFIRMED') {
    const btn = document.getElementById('btnPay');
    if (btn) btn.style.display = 'none';
    document.getElementById('paymentContent').innerHTML = '<div style="padding:2rem;text-align:center;background:rgba(16,185,129,0.1);border-radius:8px"><p style="color:#10b981;">✓ Booking is already paid</p></div>';
    return;
  }
  
  if (currentBooking.status === 'CANCELLED') {
    const btn = document.getElementById('btnPay');
    if (btn) btn.style.display = 'none';
    document.getElementById('paymentContent').innerHTML = '<p style="color:#ef4444;margin-top:1rem">Booking has been cancelled.</p>';
    return;
  }

  // Show pay button if status is PENDING
  const btnPay = document.getElementById('btnPay');
  if (btnPay) {
    btnPay.onclick = async () => {
      btnPay.disabled = true;
      btnPay.textContent = 'Processing...';
      
      const confirmed = await confirmBookingAfterPayment();
      if (confirmed) {
        document.getElementById('paymentContent').innerHTML = '<div style="padding:2rem;text-align:center;background:rgba(16,185,129,0.1);border-radius:8px;border:2px solid #10b981"><p style="color:#10b981;font-size:1.2rem;font-weight:600">✓ Payment successful!</p><p style="color:#888;margin-top:0.5rem">Your booking has been confirmed.</p><p style="margin-top:1rem"><a class="btn btn-primary" href="/html/my-bookings.html">View My Tickets</a></p></div>';
        btnPay.style.display = 'none';
      } else {
        alert('Payment failed');
        btnPay.disabled = false;
        btnPay.textContent = 'Payment';
      }
    };
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderNavAuth();
  if (!AUTH.isLoggedIn()) {
    const code = new URLSearchParams(location.search).get('code');
    if (code) {
      document.getElementById('paymentContent').innerHTML = '<p style="color:#ef4444">Please sign in to pay.</p><a class="btn btn-primary" href="/html/login.html?redirect=' + encodeURIComponent(location.href) + '">Sign In</a>';
      return;
    }
  }
  loadPayment();
});
