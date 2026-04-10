// Auth utilities
const AUTH = {
    getToken() {
        return localStorage.getItem('accessToken');
    },
    getRefreshToken() {
        return localStorage.getItem('refreshToken');
    },
    setTokens(access, refresh) {
        localStorage.setItem('accessToken', access);
        if (refresh) localStorage.setItem('refreshToken', refresh);
    },
    clear() {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
    },
    getAuthHeader() {
        const t = this.getToken();
        return t ? { 'Authorization': 'Bearer ' + t } : {};
    },
    isLoggedIn() {
        return !!this.getToken();
    },
    async refreshToken() {
        const rt = this.getRefreshToken();
        if (!rt) return false;
        try {
            const res = await fetch('/api/auth/refresh', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken: rt })
            });
            if (res.ok) {
                const d = await res.json();
                this.setTokens(d.accessToken, d.refreshToken);
                return true;
            }
        } catch (e) {}
        return false;
    },
    async fetchWithAuth(url, opts = {}) {
        let headers = { ...opts.headers, ...this.getAuthHeader() };
        let res = await fetch(url, { ...opts, headers });
        if (res.status === 401 && await this.refreshToken()) {
            headers = { ...opts.headers, ...this.getAuthHeader() };
            res = await fetch(url, { ...opts, headers });
        }
        return res;
    }
};

const DEMO_ACCOUNTS = {
    admin: { password: '12345', role: 'ADMIN' },
    user: { password: '12345', role: 'USER' }
};

function loginDemoAccount(username, password) {
    const name = (username || '').trim().toLowerCase();
    const account = DEMO_ACCOUNTS[name];
    if (!account || account.password !== password) return false;

    AUTH.setTokens(`demo-access-${name}`, `demo-refresh-${name}`);
    localStorage.setItem('username', name);
    localStorage.setItem('role', account.role);
    return true;
}

function goHome() {
    window.location.href = '/html/index.html';
}
