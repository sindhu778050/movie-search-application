const API_KEY = '8265bd1679663a7ea12ac168da84d2e8';
const API_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';
let searchHistory = JSON.parse(localStorage.getItem('movieSearchHistory')) || [];

document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    renderHistory();
    loadPopularMovies();
    setupEventListeners();
});

function setupEventListeners() {
    document.getElementById('searchBtn').addEventListener('click', searchMovies);
    document.getElementById('searchInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchMovies();
    });
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    document.getElementById('closeModal').addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target.id === 'movieModal') closeModal();
    });
}

async function searchMovies() {
    const query = document.getElementById('searchInput').value.trim();
    if (!query) return;

    showLoader();
    hideError();

    try {
        const response = await fetch(`${API_URL}/search/movie?api_key=${API_KEY}&query=${query}`);
        const data = await response.json();

        if (data.results && data.results.length > 0) {
            displayMovies(data.results);
            addToHistory(query);
        } else {
            showError('No movies found!');
        }
    } catch (error) {
        showError('Failed to fetch movies. Please try again.');
    } finally {
        hideLoader();
    }
}

async function loadPopularMovies() {
    try {
        const response = await fetch(`${API_URL}/movie/popular?api_key=${API_KEY}`);
        const data = await response.json();
        if (data.results) {
            displayMovies(data.results);
        }
    } catch (error) {
        console.error('Failed to load popular movies');
    }
}

function displayMovies(movies) {
    const grid = document.getElementById('moviesGrid');
    grid.innerHTML = movies.map(movie => `
        <div class="movie-card" onclick="showMovieDetails(${movie.id})">
            <img class="movie-poster" src="${movie.poster_path ? IMG_URL + movie.poster_path : 'https://via.placeholder.com/300x450?text=No+Poster'}" alt="${movie.title}">
            <div class="movie-info">
                <div class="movie-title">${movie.title}</div>
                <div class="movie-meta">
                    <span class="movie-year">📅 ${movie.release_date ? movie.release_date.split('-')[0] : 'N/A'}</span>
                    <span class="movie-rating">⭐ ${movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}</span>
                </div>
            </div>
        </div>
    `).join('');
}

async function showMovieDetails(movieId) {
    showLoader();
    try {
        const response = await fetch(`${API_URL}/movie/${movieId}?api_key=${API_KEY}&append_to_response=credits`);
        const movie = await response.json();

        document.getElementById('modalPoster').src = movie.poster_path ? IMG_URL + movie.poster_path : 'https://via.placeholder.com/900x400?text=No+Poster';
        document.getElementById('modalTitle').textContent = movie.title;
        
        const genres = movie.genres ? movie.genres.map(g => g.name).join(', ') : 'N/A';
        const director = movie.credits && movie.credits.crew ? movie.credits.crew.find(c => c.job === 'Director')?.name || 'N/A' : 'N/A';
        const cast = movie.credits && movie.credits.cast ? movie.credits.cast.slice(0, 5).map(a => a.name).join(', ') : 'N/A';
        
        document.getElementById('modalMeta').innerHTML = `
            <span class="meta-badge">⭐ ${movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}/10</span>
            <span class="meta-badge">📅 ${movie.release_date ? movie.release_date.split('-')[0] : 'N/A'}</span>
            <span class="meta-badge">⏱️ ${movie.runtime ? movie.runtime + ' min' : 'N/A'}</span>
            <span class="meta-badge">🎬 ${genres}</span>
        `;
        
        document.getElementById('modalPlot').textContent = movie.overview || 'No overview available';
        
        document.getElementById('modalDetails').innerHTML = `
            <div class="detail-item">
                <div class="detail-label">Director</div>
                <div class="detail-value">${director}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Cast</div>
                <div class="detail-value">${cast}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Language</div>
                <div class="detail-value">${movie.original_language ? movie.original_language.toUpperCase() : 'N/A'}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Budget</div>
                <div class="detail-value">$${movie.budget ? movie.budget.toLocaleString() : 'N/A'}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Revenue</div>
                <div class="detail-value">$${movie.revenue ? movie.revenue.toLocaleString() : 'N/A'}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Status</div>
                <div class="detail-value">${movie.status || 'N/A'}</div>
            </div>
        `;
        
        document.getElementById('movieModal').classList.add('active');
    } catch (error) {
        showError('Failed to load movie details');
    } finally {
        hideLoader();
    }
}

function closeModal() {
    document.getElementById('movieModal').classList.remove('active');
}

function addToHistory(query) {
    if (!searchHistory.includes(query)) {
        searchHistory.unshift(query);
        if (searchHistory.length > 5) searchHistory.pop();
        localStorage.setItem('movieSearchHistory', JSON.stringify(searchHistory));
        renderHistory();
    }
}

function renderHistory() {
    const historyContainer = document.getElementById('searchHistory');
    historyContainer.innerHTML = searchHistory.map(query => 
        `<div class="history-item" onclick="searchFromHistory('${query}')">${query}</div>`
    ).join('');
}

function searchFromHistory(query) {
    document.getElementById('searchInput').value = query;
    searchMovies();
}

function showLoader() {
    document.getElementById('loader').classList.add('active');
}

function hideLoader() {
    document.getElementById('loader').classList.remove('active');
}

function showError(message) {
    const errorEl = document.getElementById('errorMessage');
    errorEl.textContent = message;
    errorEl.classList.add('active');
    document.getElementById('moviesGrid').innerHTML = '';
}

function hideError() {
    document.getElementById('errorMessage').classList.remove('active');
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    document.getElementById('themeToggle').textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('movieTheme', isDark ? 'dark' : 'light');
}

function loadTheme() {
    if (localStorage.getItem('movieTheme') === 'dark') {
        document.body.classList.add('dark-mode');
        document.getElementById('themeToggle').textContent = '☀️';
    }
}
