const AdminDashboard = {
    template: `
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="fw-bold text-dark font-outfit m-0">Admin Dashboard</h2>
                <div class="d-flex align-items-center">
                    <span class="text-muted me-2 small">Auto-refreshing (30s)</span>
                    <button class="btn btn-outline-primary btn-sm" @click="fetchStats" :disabled="loading">
                        <span v-if="loading" class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                        <i v-else class="bi bi-arrow-clockwise me-1"></i> Refresh
                    </button>
                </div>
            </div>

            <!-- Error Banner -->
            <div v-if="error" class="alert alert-danger" role="alert">
                <i class="bi bi-exclamation-triangle-fill me-2"></i> {{ error }}
            </div>

            <!-- Stats Row -->
            <div class="row g-4 mb-5">
                <!-- Students Card -->
                <div class="col-xl-3 col-md-6 col-sm-12">
                    <div class="card border-0 bg-primary bg-gradient text-white shadow rounded-4 p-4 card-hover">
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <h6 class="text-uppercase fw-bold text-white-50 small mb-1">Total Students</h6>
                                <h2 class="fw-bold font-outfit m-0">{{ stats.total_students }}</h2>
                            </div>
                            <i class="bi bi-people-fill fs-1 text-white-50"></i>
                        </div>
                    </div>
                </div>

                <!-- Companies Card -->
                <div class="col-xl-3 col-md-6 col-sm-12">
                    <div class="card border-0 bg-success bg-gradient text-white shadow rounded-4 p-4 card-hover">
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <h6 class="text-uppercase fw-bold text-white-50 small mb-1">Total Companies</h6>
                                <h2 class="fw-bold font-outfit m-0">{{ stats.total_companies }}</h2>
                            </div>
                            <i class="bi bi-building fs-1 text-white-50"></i>
                        </div>
                    </div>
                </div>

                <!-- Drives Card -->
                <div class="col-xl-3 col-md-6 col-sm-12">
                    <div class="card border-0 bg-warning bg-gradient text-dark shadow rounded-4 p-4 card-hover">
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <h6 class="text-uppercase fw-bold text-dark-50 small mb-1">Active Drives</h6>
                                <h2 class="fw-bold font-outfit m-0">{{ stats.active_drives }} <span class="fs-6 fw-normal text-muted">/ {{ stats.total_drives }} total</span></h2>
                            </div>
                            <i class="bi bi-briefcase-fill fs-1 text-dark-50"></i>
                        </div>
                    </div>
                </div>

                <!-- Applications Card -->
                <div class="col-xl-3 col-md-6 col-sm-12">
                    <div class="card border-0 bg-info bg-gradient text-white shadow rounded-4 p-4 card-hover">
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <h6 class="text-uppercase fw-bold text-white-50 small mb-1">Total Applications</h6>
                                <h2 class="fw-bold font-outfit m-0">{{ stats.total_applications }}</h2>
                            </div>
                            <i class="bi bi-file-earmark-person-fill fs-1 text-white-50"></i>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Pending Approvals Row -->
            <div class="row g-4 mb-5">
                <!-- Pending Companies -->
                <div class="col-lg-6 col-md-12">
                    <div class="card border-0 shadow rounded-4">
                        <div class="card-header bg-white border-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                            <h5 class="fw-bold text-dark m-0"><i class="bi bi-patch-question-fill text-warning me-2"></i>Pending Companies ({{ stats.pending_companies }})</h5>
                            <router-link to="/admin/companies" class="btn btn-link text-primary text-decoration-none btn-sm">Manage All</router-link>
                        </div>
                        <div class="card-body px-4 pb-4 pt-2">
                            <div v-if="loadingCompanies" class="text-center py-4">
                                <div class="spinner-border text-primary" role="status"></div>
                            </div>
                            <div v-else-if="pendingCompaniesList.length === 0" class="text-center text-muted py-4">
                                <i class="bi bi-check-circle-fill text-success fs-3 mb-2 d-block"></i>
                                No companies pending approval.
                            </div>
                            <div v-else class="table-responsive">
                                <table class="table align-middle table-hover">
                                    <thead>
                                        <tr>
                                            <th>Company</th>
                                            <th>Industry</th>
                                            <th>HR Details</th>
                                            <th class="text-end">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="c in pendingCompaniesList" :key="c.id">
                                            <td class="fw-semibold">{{ c.company_name }}</td>
                                            <td>{{ c.industry }}</td>
                                            <td>
                                                <small class="d-block">{{ c.hr_contact }}</small>
                                                <small class="text-muted">{{ c.hr_email }}</small>
                                            </td>
                                            <td class="text-end">
                                                <button class="btn btn-success btn-sm me-1 rounded-pill px-3" @click="approveCompany(c.id)">Approve</button>
                                                <button class="btn btn-outline-danger btn-sm rounded-pill px-3" @click="rejectCompany(c.id)">Reject</button>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Pending Drives -->
                <div class="col-lg-6 col-md-12">
                    <div class="card border-0 shadow rounded-4">
                        <div class="card-header bg-white border-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                            <h5 class="fw-bold text-dark m-0"><i class="bi bi-briefcase-fill text-warning me-2"></i>Pending Drives ({{ stats.pending_drives }})</h5>
                            <router-link to="/admin/drives" class="btn btn-link text-primary text-decoration-none btn-sm">Manage All</router-link>
                        </div>
                        <div class="card-body px-4 pb-4 pt-2">
                            <div v-if="loadingDrives" class="text-center py-4">
                                <div class="spinner-border text-primary" role="status"></div>
                            </div>
                            <div v-else-if="pendingDrivesList.length === 0" class="text-center text-muted py-4">
                                <i class="bi bi-check-circle-fill text-success fs-3 mb-2 d-block"></i>
                                No drives pending approval.
                            </div>
                            <div v-else class="table-responsive">
                                <table class="table align-middle table-hover">
                                    <thead>
                                        <tr>
                                            <th>Company</th>
                                            <th>Job Title</th>
                                            <th>Salary</th>
                                            <th class="text-end">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="d in pendingDrivesList" :key="d.id">
                                            <td class="fw-semibold">{{ d.company_name }}</td>
                                            <td>{{ d.job_title }}</td>
                                            <td>{{ d.salary_lpa }} LPA</td>
                                            <td class="text-end">
                                                <button class="btn btn-success btn-sm me-1 rounded-pill px-3" @click="approveDrive(d.id)">Approve</button>
                                                <button class="btn btn-outline-danger btn-sm rounded-pill px-3" @click="rejectDrive(d.id)">Reject</button>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Recent Applications Section -->
            <div class="card border-0 shadow rounded-4 mb-4">
                <div class="card-header bg-white border-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                    <h5 class="fw-bold text-dark m-0"><i class="bi bi-file-earmark-person-fill text-primary me-2"></i>Recent Applications</h5>
                    <router-link to="/admin/applications" class="btn btn-link text-primary text-decoration-none btn-sm">View All Applications</router-link>
                </div>
                <div class="card-body px-4 pb-4 pt-2">
                    <div v-if="loadingApps" class="text-center py-4">
                        <div class="spinner-border text-primary" role="status"></div>
                    </div>
                    <div v-else-if="recentApplications.length === 0" class="text-center text-muted py-4">
                        No applications found in the system.
                    </div>
                    <div v-else class="table-responsive">
                        <table class="table align-middle table-hover">
                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Roll No</th>
                                    <th>Drive Details</th>
                                    <th>Company</th>
                                    <th>Date Applied</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="app in recentApplications.slice(0, 5)" :key="app.id">
                                    <td class="fw-semibold">{{ app.student_name }}</td>
                                    <td>{{ app.student_roll }}</td>
                                    <td>{{ app.drive_title }}</td>
                                    <td>{{ app.company_name }}</td>
                                    <td>{{ new Date(app.application_date).toLocaleDateString() }}</td>
                                    <td>
                                        <span :class="getStatusBadge(app.status)">{{ app.status }}</span>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            stats: {
                total_students: 0,
                total_companies: 0,
                total_drives: 0,
                total_applications: 0,
                pending_companies: 0,
                pending_drives: 0,
                active_drives: 0,
                total_placements: 0
            },
            pendingCompaniesList: [],
            pendingDrivesList: [],
            recentApplications: [],
            loading: false,
            loadingCompanies: false,
            loadingDrives: false,
            loadingApps: false,
            error: null,
            intervalId: null
        };
    },
    mounted() {
        this.fetchStats();
        this.fetchPendingCompanies();
        this.fetchPendingDrives();
        this.fetchRecentApplications();
        
        // Auto-refresh every 30 seconds
        this.intervalId = setInterval(() => {
            this.fetchStats();
            this.fetchPendingCompanies();
            this.fetchPendingDrives();
            this.fetchRecentApplications();
        }, 30000);
    },
    unmounted() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
    },
    methods: {
        fetchStats() {
            this.loading = true;
            axios.get('/api/admin/dashboard', store.getHeaders())
            .then(res => {
                this.stats = res.data;
                this.loading = false;
            })
            .catch(err => {
                this.loading = false;
                this.error = "Failed to load dashboard statistics.";
                console.error(err);
            });
        },
        fetchPendingCompanies() {
            this.loadingCompanies = true;
            axios.get('/api/admin/companies?status=Pending', store.getHeaders())
            .then(res => {
                this.pendingCompaniesList = res.data;
                this.loadingCompanies = false;
            })
            .catch(err => {
                this.loadingCompanies = false;
                console.error(err);
            });
        },
        fetchPendingDrives() {
            this.loadingDrives = true;
            axios.get('/api/admin/drives?status=Pending', store.getHeaders())
            .then(res => {
                this.pendingDrivesList = res.data;
                this.loadingDrives = false;
            })
            .catch(err => {
                this.loadingDrives = false;
                console.error(err);
            });
        },
        fetchRecentApplications() {
            this.loadingApps = true;
            axios.get('/api/admin/applications', store.getHeaders())
            .then(res => {
                this.recentApplications = res.data;
                this.loadingApps = false;
            })
            .catch(err => {
                this.loadingApps = false;
                console.error(err);
            });
        },
        approveCompany(id) {
            axios.post(`/api/admin/companies/${id}/approve`, {}, store.getHeaders())
            .then(() => {
                this.fetchStats();
                this.fetchPendingCompanies();
            })
            .catch(err => alert("Error approving company: " + (err.response?.data?.message || err.message)));
        },
        rejectCompany(id) {
            if (confirm("Are you sure you want to reject this company registration?")) {
                axios.post(`/api/admin/companies/${id}/reject`, {}, store.getHeaders())
                .then(() => {
                    this.fetchStats();
                    this.fetchPendingCompanies();
                })
                .catch(err => alert("Error rejecting company: " + (err.response?.data?.message || err.message)));
            }
        },
        approveDrive(id) {
            axios.post(`/api/admin/drives/${id}/approve`, {}, store.getHeaders())
            .then(() => {
                this.fetchStats();
                this.fetchPendingDrives();
            })
            .catch(err => alert("Error approving drive: " + (err.response?.data?.message || err.message)));
        },
        rejectDrive(id) {
            if (confirm("Are you sure you want to reject this drive proposal?")) {
                axios.post(`/api/admin/drives/${id}/reject`, {}, store.getHeaders())
                .then(() => {
                    this.fetchStats();
                    this.fetchPendingDrives();
                })
                .catch(err => alert("Error rejecting drive: " + (err.response?.data?.message || err.message)));
            }
        },
        getStatusBadge(status) {
            const mappings = {
                'Applied': 'badge bg-primary',
                'Shortlisted': 'badge bg-info',
                'Interview': 'badge bg-warning text-dark',
                'Selected': 'badge bg-success',
                'Rejected': 'badge bg-danger',
                'Placed': 'badge bg-success fw-bold'
            };
            return mappings[status] || 'badge bg-secondary';
        }
    }
};
