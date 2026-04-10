const API = '/api';
const PAGE_SIZE = 4;
let currentPage = 0;
let totalPages = 0;
let totalElements = 0;
const DEMO_MOVIES = [
  {
    id: 101,
    title: 'Spider-Man 7',
    genre: 'Drama',
    rating: 8.3,
    durationMin: 128,
    posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=700'
  },
  {
    id: 102,
    title: 'Your Place or Mine',
    genre: 'Romance',
    rating: 7.9,
    durationMin: 131,
    posterUrl: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=700'
  },
  {
    id: 103,
    title: 'Godzilla x Kong',
    genre: 'Action',
    rating: 8.0,
    durationMin: 115,
    posterUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=700'
  },
  {
    id: 104,
    title: 'Kung Fu Panda 4',
    genre: 'Animation',
    rating: 7.6,
    durationMin: 94,
    posterUrl: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=700'
  }
];

function renderNavAuth() {
  const el = document.getElementById('navAuth');
  if (!el) return;
  if (typeof AUTH !== 'undefined' && AUTH.isLoggedIn()) {
    el.innerHTML = '<button class="btn-logout" onclick="AUTH.clear();location.reload()">Sign Out</button>';
  } else {
    el.innerHTML = '<a href="/html/login.html" class="btn-login">Sign In</a>';
  }
}

async function displayMovies(movies, meta) {
  const grid = document.getElementById('moviesGrid');
  if (!grid) return;
  const list = Array.isArray(movies) ? movies : (movies?.content || []);
  grid.innerHTML = list.map(m => `
    <div class="movie-card">
      <a href="/html/movie-detail.html?id=${m.id}">
        <img src="${m.posterUrl || 'https://via.placeholder.com/250x350?text=No+Image'}" alt="${m.title}" class="movie-poster">
      </a>
      <div class="movie-info">
        <a href="/html/movie-detail.html?id=${m.id}" style="text-decoration:none;color:inherit">
          <div class="movie-title">${m.title}</div>
        </a>
        <div class="movie-genre">${m.genre || 'N/A'}</div>
        <div class="movie-rating">⭐ ${m.rating != null ? m.rating : 'N/A'}</div>
        <p style="font-size:0.85rem;color:#888;margin-top:0.5rem">${m.durationMin || 0} min</p>
        <div id="showtimes-${m.id}" style="font-size:0.85rem;color:#e50914;margin-top:0.5rem;min-height:1.5rem">
          <span style="color:#aaa">Loading showtimes...</span>
        </div>
        <a href="/html/booking.html?movieId=${m.id}" class="btn btn-primary" style="width:100%;margin-top:0.5rem;text-align:center;display:block">Book Tickets</a>
      </div>
    </div>
  `).join('');

  // Load showtimes for each movie (non-blocking)
  list.forEach(m => loadShowtimesForCard(m.id));

  if (meta) {
    totalPages = meta.totalPages || 0;
    totalElements = meta.totalElements || list.length;
    renderPagination(meta);
    const countEl = document.getElementById('moviesCount');
    if (countEl) countEl.textContent = `Showing ${list.length} / ${totalElements} movies`;
  }
}

async function loadShowtimesForCard(movieId) {
  const el = document.getElementById(`showtimes-${movieId}`);
  if (!el) return;
  el.innerHTML = '<span style="color:#aaa">Demo: 19:30, 21:00</span>';
}

function renderPagination(meta) {
  const pagination = document.getElementById('pagination');
  if (!pagination || totalPages <= 1) {
    if (pagination) pagination.innerHTML = '';
    return;
  }
  const pages = [];
  const p = currentPage;
  pages.push(`<button class="btn btn-outline" ${p === 0 ? 'disabled' : ''} onclick="goToPage(${p - 1})">Previous</button>`);
  for (let i = Math.max(0, p - 2); i < Math.min(totalPages, p + 3); i++) {
    pages.push(`<button class="btn ${i === p ? 'btn-primary' : 'btn-outline'}" onclick="goToPage(${i})">${i + 1}</button>`);
  }
  pages.push(`<button class="btn btn-outline" ${p >= totalPages - 1 ? 'disabled' : ''} onclick="goToPage(${p + 1})">Sau</button>`);
  pagination.innerHTML = pages.join('');
}

function goToPage(page) {
  if (page < 0 || page >= totalPages) return;
  currentPage = page;
  loadMovies();
}

function loadMovies() {
  const q = document.getElementById('searchInput')?.value?.trim();
  const genre = document.getElementById('genreSelect')?.value?.trim();
  if (q || genre) {
    searchMovies(currentPage);
    return;
  }
  displayMovies(DEMO_MOVIES, {
    totalPages: 1,
    totalElements: DEMO_MOVIES.length
  });
}

function searchMovies(page = 0) {
  const q = document.getElementById('searchInput')?.value?.trim() || '';
  const genre = document.getElementById('genreSelect')?.value?.trim() || '';
  currentPage = page;
  const filtered = DEMO_MOVIES.filter(m => {
    const matchQ = !q || (m.title || '').toLowerCase().includes(q.toLowerCase());
    const matchGenre = !genre || (m.genre || '').toLowerCase() === genre.toLowerCase();
    return matchQ && matchGenre;
  });

  displayMovies(filtered, {
    totalPages: 1,
    totalElements: filtered.length
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderNavAuth();
  loadMovies();
  const si = document.getElementById('searchInput');
  const gs = document.getElementById('genreSelect');
  if (si) si.addEventListener('keypress', e => e.key === 'Enter' && (currentPage = 0, searchMovies(0)));
  if (gs) gs.addEventListener('change', () => { currentPage = 0; searchMovies(0); });
});
