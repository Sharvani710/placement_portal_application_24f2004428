const CompanyDashboard = {
    template: `
        <div>
            <!-- Banner/Header -->
            <div class="card border-0 bg-dark bg-gradient text-white rounded-4 shadow p-5 mb-5">
                <div class="d-flex flex-md-row flex-column justify-content-between align-items-md-center">
                    <div>
                        <h1 class="fw-bold font-outfit m-0">{{ stats.company_name || 'Loading Company...' }}</h1>
                        <p class="text-white-50 mt-1 mb-0">Recruiter Dashboard &middot; Campus Placement Management</p>
                    </div>
                    <div class="mt-md-0 mt-3">
                        <span :class="getApprovalBadge(stats.approval_status)">
                            <i class="bi bi-shield-check me-1"></i> Verification: {{ stats.approval_status || 'Pending' }}
                        </span>
                    </div>
                </div>
            </div>

            <!-- Loader -->
            <div v-if="loading" class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
            </div>

            <!-- Error banner -->
            <div v-else-if="error" class="alert alert-danger" role="alert">
                <i class="bi bi-exclamation-triangle-fill me-2"></i> {{ error }}
            </div>

            <!-- Non-Approved State -->
            <div v-else-if="stats.approval_status !== 'Approved'" class="card border-0 shadow rounded-4 p-5 text-center my-4">
                <i class="bi bi-lock-fill text-warning fs-1 mb-3"></i>
                <h4 class="fw-bold">Pending Administrative Review</h4>
                <p class="text-muted mb-0">
                    Your recruiter profile is currently under review by our placement administrators.<br>
                    You will be able to post drives and view applications once your account is approved.
                </p>
            </div>

            <!-- ApprovedRecruiter Content -->
            <div v-else>
                <!-- Stats Row -->
                <div class="row g-4 mb-5">
                    <!-- Total Drives -->
                    <div class="col-md-3 col-sm-6">
                        <div class="card border-0 bg-primary bg-gradient text-white shadow rounded-4 p-4 card-hover">
                            <h6 class="text-uppercase fw-bold text-white-50 small mb-1">Drives Posted</h6>
                            <h2 class="fw-bold font-outfit m-0">{{ stats.total_drives_posted }}</h2>
                        </div>
                    </div>
                    <!-- Applications Received -->
                    <div class="col-md-3 col-sm-6">
                        <div class="card border-0 bg-success bg-gradient text-white shadow rounded-4 p-4 card-hover">
                            <h6 class="text-uppercase fw-bold text-white-50 small mb-1">Applications Received</h6>
                            <h2 class="fw-bold font-outfit m-0">{{ stats.total_applicants }}</h2>
                        </div>
                    </div>
                    <!-- Shortlisted -->
                    <div class="col-md-3 col-sm-6">
                        <div class="card border-0 bg-warning bg-gradient text-dark shadow rounded-4 p-4 card-hover">
                            <h6 class="text-uppercase fw-bold text-dark-50 small mb-1">Shortlisted Candidates</h6>
                            <h2 class="fw-bold font-outfit m-0">{{ stats.shortlisted_candidates }}</h2>
                        </div>
                    </div>
                    <!-- Selected -->
                    <div class="col-md-3 col-sm-6">
                        <div class="card border-0 bg-info bg-gradient text-white shadow rounded-4 p-4 card-hover">
                            <h6 class="text-uppercase fw-bold text-white-50 small mb-1">Selections</h6>
                            <h2 class="fw-bold font-outfit m-0">{{ stats.selected_candidates }}</h2>
                        </div>
                    </div>
                </div>

                <!-- Drives Overview Table -->
                <div class="card border-0 shadow rounded-4 mb-4">
                    <div class="card-header bg-white border-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                        <h5 class="fw-bold text-dark m-0"><i class="bi bi-briefcase-fill text-primary me-2"></i>My Active & Pending Drives</h5>
                        <router-link to="/company/create-drive" class="btn btn-primary btn-sm rounded-pill px-3">
                            <i class="bi bi-plus-circle me-1"></i> Post New Drive
                        </router-link>
                    </div>
                    <div class="card-body px-4 pb-4 pt-2">
                        <div v-if="stats.drives.length === 0" class="text-center text-muted py-4">
                            You have not posted any placement drives yet.
                        </div>
                        <div v-else class="table-responsive">
                            <table class="table align-middle table-hover">
                                <thead>
                                    <tr>
                                        <th>Job Title</th>
                                        <th>Salary (LPA)</th>
                                        <th>Deadline</th>
                                        <th>Status</th>
                                        <th class="text-center">Applicants</th>
                                        <th class="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="d in stats.drives" :key="d.id">
                                        <td class="fw-semibold">{{ d.job_title }}</td>
                                        <td>{{ d.salary_lpa }} LPA</td>
                                        <td>{{ new Date(d.application_deadline).toLocaleDateString() }}</td>
                                        <td>
                                            <span :class="getStatusBadge(d.status)">{{ d.status }}</span>
                                        </td>
                                        <td class="fw-bold text-center">
                                            <span class="badge bg-secondary rounded-pill px-3">{{ d.applicant_count }}</span>
                                        </td>
                                        <td class="text-end">
                                            <router-link :to="'/company/applications/' + d.id" class="btn btn-sm btn-outline-primary rounded-pill px-3 me-1">
                                                <i class="bi bi-people-fill me-1"></i> Applicants
                                            </router-link>
                                            <button 
                                                v-if="d.status === 'Active'" 
                                                class="btn btn-sm btn-outline-secondary rounded-pill px-3" 
                                                @click="closeDrive(d.id)"
                                            >
                                                Close
                                            </button>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            stats: {
                company_name: '',
                approval_status: '',
                total_drives_posted: 0,
                total_applicants: 0,
                shortlisted_candidates: 0,
                selected_candidates: 0,
                drives: []
            },
            loading: false,
            error: null
        };
    },
    mounted() {
        this.fetchDashboardStats();
    },
    methods: {
        fetchDashboardStats() {
            this.loading = true;
            axios.get('/api/company/dashboard', store.getHeaders())
            .then(res => {
                this.stats = res.data;
                this.loading = false;
            })
            .catch(err => {
                this.loading = false;
                if (err.response && err.response.status === 403) {
                    this.stats.approval_status = 'Pending'; // Default fallback
                } else {
                    this.error = "Failed to load dashboard statistics.";
                }
                console.error(err);
            });
        },
        closeDrive(id) {
            if (confirm("Are you sure you want to close this job drive? No further applications will be accepted.")) {
                axios.post(`/api/company/drives/${id}/close`, {}, store.getHeaders())
                .then(() => this.fetchDashboardStats())
                .catch(err => alert("Error closing drive: " + (err.response?.data?.message || err.message)));
            }
        },
        getApprovalBadge(status) {
            if (status === 'Approved') return 'badge bg-success py-2 px-3 fs-6 rounded-pill';
            if (status === 'Pending') return 'badge bg-warning text-dark py-2 px-3 fs-6 rounded-pill';
            return 'badge bg-danger py-2 px-3 fs-6 rounded-pill';
        },
        getStatusBadge(status) {
            const mappings = {
                'Pending': 'badge bg-warning text-dark',
                'Active': 'badge bg-success',
                'Closed': 'badge bg-secondary',
                'Rejected': 'badge bg-danger'
            };
            return mappings[status] || 'badge bg-secondary';
        }
    }
};
