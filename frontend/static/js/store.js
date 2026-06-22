// Global reactive state store for Vue 3 (CDN version)
const store = Vue.reactive({
    token: localStorage.getItem('ppa_token') || null,
    user: localStorage.getItem('ppa_user') ? JSON.parse(localStorage.getItem('ppa_user')) : null,
    role: localStorage.getItem('ppa_role') || null,

    setAuth(token, user, role) {
        this.token = token;
        this.user = user;
        this.role = role;
        localStorage.setItem('ppa_token', token);
        localStorage.setItem('ppa_user', JSON.stringify(user));
        localStorage.setItem('ppa_role', role);
    },

    clearAuth() {
        this.token = null;
        this.user = null;
        this.role = null;
        localStorage.removeItem('ppa_token');
        localStorage.removeItem('ppa_user');
        localStorage.removeItem('ppa_role');
    },

    getHeaders() {
        return {
            headers: {
                'Authorization': `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }
        };
    },

    isLoggedIn() {
        return this.token !== null;
    },

    isAdmin() {
        return this.isLoggedIn() && this.role === 'admin';
    },

    isCompany() {
        return this.isLoggedIn() && this.role === 'company';
    },

    isStudent() {
        return this.isLoggedIn() && this.role === 'student';
    }
});
