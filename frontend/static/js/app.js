// Vue Router Setup & App Initialization (Vue 3 CDN)

const routes = [
    { path: '/', redirect: '/login' },
    { path: '/login', component: Login, meta: { guest: true } },
    { path: '/register', component: Register, meta: { guest: true } },
    
    // Admin routes
    { path: '/admin/dashboard', component: AdminDashboard, meta: { requiresAuth: true, role: 'admin' } },
    { path: '/admin/companies', component: ManageCompanies, meta: { requiresAuth: true, role: 'admin' } },
    { path: '/admin/students', component: ManageStudents, meta: { requiresAuth: true, role: 'admin' } },
    { path: '/admin/drives', component: ManageDrives, meta: { requiresAuth: true, role: 'admin' } },
    { path: '/admin/applications', component: ManageApplications, meta: { requiresAuth: true, role: 'admin' } },
    
    // Company routes
    { path: '/company/dashboard', component: CompanyDashboard, meta: { requiresAuth: true, role: 'company' } },
    { path: '/company/profile', component: CompanyProfile, meta: { requiresAuth: true, role: 'company' } },
    { path: '/company/create-drive', component: CreateDrive, meta: { requiresAuth: true, role: 'company' } },
    { path: '/company/drives', component: ManageDrive, meta: { requiresAuth: true, role: 'company' } },
    { path: '/company/applications/:driveId', component: ViewApplications, meta: { requiresAuth: true, role: 'company' } },
    
    // Student routes
    { path: '/student/dashboard', component: StudentDashboard, meta: { requiresAuth: true, role: 'student' } },
    { path: '/student/profile', component: StudentProfile, meta: { requiresAuth: true, role: 'student' } },
    { path: '/student/browse', component: BrowseDrives, meta: { requiresAuth: true, role: 'student' } },
    { path: '/student/applications', component: MyApplications, meta: { requiresAuth: true, role: 'student' } },
    { path: '/student/history', component: PlacementHistory, meta: { requiresAuth: true, role: 'student' } }
];

const router = VueRouter.createRouter({
    history: VueRouter.createWebHashHistory(),
    routes
});

// Navigation Guards
router.beforeEach((to, from, next) => {
    const loggedIn = store.isLoggedIn();
    const userRole = store.role;

    if (to.matched.some(record => record.meta.requiresAuth)) {
        if (!loggedIn) {
            next('/login');
        } else {
            const requiredRole = to.meta.role;
            if (requiredRole && requiredRole !== userRole) {
                if (userRole === 'admin') next('/admin/dashboard');
                else if (userRole === 'company') next('/company/dashboard');
                else if (userRole === 'student') next('/student/dashboard');
                else next('/login');
            } else {
                next();
            }
        }
    } else if (to.matched.some(record => record.meta.guest)) {
        if (loggedIn) {
            if (userRole === 'admin') next('/admin/dashboard');
            else if (userRole === 'company') next('/company/dashboard');
            else if (userRole === 'student') next('/student/dashboard');
            else next();
        } else {
            next();
        }
    } else {
        next();
    }
});

const App = {
    template: `
        <div class="d-flex flex-column min-vh-100 bg-light">
            <!-- Navbar -->
            <nav class="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm" v-if="isLoggedIn">
                <div class="container">
                    <router-link class="navbar-brand fw-bold d-flex align-items-center" to="/">
                        <i class="bi bi-mortarboard-fill text-primary me-2 fs-3"></i>
                        <span class="fs-4 tracking-wide font-outfit">PPA-V2</span>
                    </router-link>
                    
                    <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
                        <span class="navbar-toggler-icon"></span>
                    </button>
                    
                    <div class="collapse navbar-collapse" id="navbarNav">
                        <!-- Admin Navigation links -->
                        <ul class="navbar-nav me-auto mb-2 mb-lg-0" v-if="role === 'admin'">
                            <li class="nav-item">
                                <router-link class="nav-link px-3" active-class="active text-primary fw-bold" to="/admin/dashboard">
                                    <i class="bi bi-grid-fill me-1"></i> Dashboard
                                </router-link>
                            </li>
                            <li class="nav-item">
                                <router-link class="nav-link px-3" active-class="active text-primary fw-bold" to="/admin/companies">
                                    <i class="bi bi-building me-1"></i> Companies
                                </router-link>
                            </li>
                            <li class="nav-item">
                                <router-link class="nav-link px-3" active-class="active text-primary fw-bold" to="/admin/students">
                                    <i class="bi bi-people-fill me-1"></i> Students
                                </router-link>
                            </li>
                            <li class="nav-item">
                                <router-link class="nav-link px-3" active-class="active text-primary fw-bold" to="/admin/drives">
                                    <i class="bi bi-briefcase-fill me-1"></i> Drives
                                </router-link>
                            </li>
                            <li class="nav-item">
                                <router-link class="nav-link px-3" active-class="active text-primary fw-bold" to="/admin/applications">
                                    <i class="bi bi-file-earmark-person me-1"></i> Applications
                                </router-link>
                            </li>
                        </ul>

                        <!-- Company Navigation links -->
                        <ul class="navbar-nav me-auto mb-2 mb-lg-0" v-if="role === 'company'">
                            <li class="nav-item">
                                <router-link class="nav-link px-3" active-class="active text-primary fw-bold" to="/company/dashboard">
                                    <i class="bi bi-grid-fill me-1"></i> Dashboard
                                </router-link>
                            </li>
                            <li class="nav-item">
                                <router-link class="nav-link px-3" active-class="active text-primary fw-bold" to="/company/profile">
                                    <i class="bi bi-person-bounding-box me-1"></i> Profile
                                </router-link>
                            </li>
                            <li class="nav-item">
                                <router-link class="nav-link px-3" active-class="active text-primary fw-bold" to="/company/create-drive">
                                    <i class="bi bi-plus-circle-fill me-1"></i> Post Drive
                                </router-link>
                            </li>
                            <li class="nav-item">
                                <router-link class="nav-link px-3" active-class="active text-primary fw-bold" to="/company/drives">
                                    <i class="bi bi-list-task me-1"></i> My Drives
                                </router-link>
                            </li>
                        </ul>

                        <!-- Student Navigation links -->
                        <ul class="navbar-nav me-auto mb-2 mb-lg-0" v-if="role === 'student'">
                            <li class="nav-item">
                                <router-link class="nav-link px-3" active-class="active text-primary fw-bold" to="/student/dashboard">
                                    <i class="bi bi-grid-fill me-1"></i> Dashboard
                                </router-link>
                            </li>
                            <li class="nav-item">
                                <router-link class="nav-link px-3" active-class="active text-primary fw-bold" to="/student/browse">
                                    <i class="bi bi-search me-1"></i> Browse Drives
                                </router-link>
                            </li>
                            <li class="nav-item">
                                <router-link class="nav-link px-3" active-class="active text-primary fw-bold" to="/student/applications">
                                    <i class="bi bi-file-earmark-check-fill me-1"></i> My Applications
                                </router-link>
                            </li>
                            <li class="nav-item">
                                <router-link class="nav-link px-3" active-class="active text-primary fw-bold" to="/student/history">
                                    <i class="bi bi-award-fill me-1"></i> Placement History
                                </router-link>
                            </li>
                            <li class="nav-item">
                                <router-link class="nav-link px-3" active-class="active text-primary fw-bold" to="/student/profile">
                                    <i class="bi bi-person-fill me-1"></i> Profile
                                </router-link>
                            </li>
                        </ul>

                        <div class="d-flex align-items-center ms-auto">
                            <span class="text-light me-3 d-none d-lg-inline">
                                Welcome, <strong class="text-white">{{ username }}</strong> 
                                <span class="badge bg-primary ms-1 font-outfit">{{ role.toUpperCase() }}</span>
                            </span>
                            <button class="btn btn-outline-danger btn-sm border-0 px-3" @click="handleLogout">
                                <i class="bi bi-box-arrow-right me-1"></i> Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <!-- Main Content Container -->
            <div class="flex-grow-1 container py-4">
                <router-view></router-view>
            </div>

            <!-- Footer -->
            <footer class="bg-dark text-muted text-center py-3 mt-auto border-top border-secondary">
                <div class="container">
                    <small class="text-white-50">
                        🎓 Placement Portal Application V2 &bull; built for IITM BS MAD-II
                    </small>
                </div>
            </footer>
        </div>
    `,
    computed: {
        isLoggedIn() {
            return store.isLoggedIn();
        },
        role() {
            return store.role;
        },
        username() {
            return store.user ? store.user.username : '';
        }
    },
    methods: {
        handleLogout() {
            axios.post('/api/auth/logout', {}, store.getHeaders())
                .then(() => {
                    store.clearAuth();
                    this.$router.push('/login');
                })
                .catch(err => {
                    console.error("Logout failed, force clearing store:", err);
                    store.clearAuth();
                    this.$router.push('/login');
                });
        }
    }
};

const app = Vue.createApp(App);
app.use(router);
app.mount('#app');
