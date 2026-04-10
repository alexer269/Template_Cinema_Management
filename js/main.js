const API = '/api';
const chatHistory = [];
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
  if (AUTH.isLoggedIn()) {
    el.innerHTML = '<button class="btn-logout" onclick="logout()">Sign Out</button>';
  } else {
    el.innerHTML = '<a href="/html/login.html" class="btn-login">Sign In</a>';
  }
}

function logout() {
  AUTH.clear();
  window.location.reload();
}

async function loadNowPlaying() {
  const gridPlaying = document.getElementById('featuredMovies');
  if (gridPlaying) {
    gridPlaying.innerHTML = DEMO_MOVIES.map(m => movieCardHtml(m)).join('');
  }

  const gridComing = document.getElementById('comingSoonMovies');
  if (gridComing) {
    gridComing.innerHTML = '<p style="color:#888">Demo displays 4 movies in the Now Showing section.</p>';
  }
}

function movieCardHtml(m) {
  return `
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
        <a href="/html/booking.html?movieId=${m.id}" class="btn btn-primary" style="width:100%;margin-top:0.5rem;text-align:center;display:block">Book Tickets</a>
      </div>
    </div>
  `;
}

function appendChatMessage(role, text) {
  const box = document.getElementById('chatMessages');
  if (!box) return;
  const div = document.createElement('div');
  div.className = `chat-message ${role === 'user' ? 'user' : 'bot'}`;
  div.textContent = text || '';
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

async function sendChatMessage(rawText) {
  const message = (rawText || '').trim();
  if (!message) return;

  appendChatMessage('user', message);

  const payload = {
    message,
    history: chatHistory.slice(-8)
  };

  const sendBtn = document.getElementById('chatSendBtn');
  if (sendBtn) sendBtn.disabled = true;

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      throw new Error(`HTCity ${res.status}`);
    }

    const data = await res.json();
    const reply = data && data.reply ? data.reply : 'Sorry, no response data available.';

    chatHistory.push({ role: 'user', content: message });
    chatHistory.push({ role: 'assistant', content: reply });

    appendChatMessage('bot', reply);
  } catch (e) {
    console.error(e);
    appendChatMessage('bot', 'There was an error contacting AI. Please try again in a few minutes.');
  } finally {
    if (sendBtn) sendBtn.disabled = false;
  }
}

function initHomeChatWidget() {
  const widget = document.getElementById('chatWidget');
  const toggleBtn = document.getElementById('chatToggleBtn');
  const closeBtn = document.getElementById('chatCloseBtn');
  const form = document.getElementById('chatForm');
  const input = document.getElementById('chatInput');

  if (!widget || !toggleBtn || !closeBtn || !form || !input) {
    return;
  }

  toggleBtn.addEventListener('click', () => {
    widget.classList.add('open');
    input.focus();
  });

  closeBtn.addEventListener('click', () => {
    widget.classList.remove('open');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value;
    input.value = '';
    await sendChatMessage(text);
    input.focus();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderNavAuth();
  loadNowPlaying();
  initHomeChatWidget();
});
