const ManageDrive = {
    template: `
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="fw-bold text-dark font-outfit m-0">My Placement Drives</h2>
                <router-link to="/company/create-drive" class="btn btn-primary rounded-pill px-4">
                    <i class="bi bi-plus-circle me-1"></i> Post New Drive
                </router-link>
            </div>

            <!-- Loader -->
            <div v-if="loading" class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
            </div>

            <!-- Empty State -->
            <div v-else-if="drives.length === 0" class="card border-0 shadow rounded-4 p-5 text-center text-muted">
                <i class="bi bi-briefcase fs-1 mb-3"></i>
                <h5>No Drives Found</h5>
                <p class="mb-0">You have not posted any placement drives yet.</p>
                <router-link to="/company/create-drive" class="btn btn-primary btn-sm mt-3 px-4 rounded-pill">Post Your First Job</router-link>
            </div>

            <!-- Drives Grid -->
            <div v-else class="row g-4">
                <div class="col-md-6 col-sm-12" v-for="d in drives" :key="d.id">
                    <div class="card border-0 shadow rounded-4 overflow-hidden h-100 card-hover">
                        <!-- Top status bar -->
                        <div class="card-header bg-white border-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                            <span :class="getStatusBadge(d.status)">{{ d.status }}</span>
                            <small class="text-muted"><i class="bi bi-calendar-event me-1"></i>Deadline: {{ new Date(d.application_deadline).toLocaleDateString() }}</small>
                        </div>
                        
                        <div class="card-body px-4 pb-3">
                            <h4 class="card-title fw-bold text-dark mb-1">{{ d.job_title }}</h4>
                            <h5 class="text-primary fw-semibold mb-3">{{ d.salary_lpa }} LPA</h5>
                            
                            <p class="card-text text-muted small mb-3 text-truncate-3" style="min-height: 50px;">
                                {{ d.job_description }}
                            </p>

                            <!-- Mini Criteria badges -->
                            <div class="d-flex flex-wrap gap-2 mb-3">
                                <span class="badge bg-light text-dark border">Min CGPA: {{ d.min_cgpa.toFixed(1) }}</span>
                                <span class="badge bg-light text-dark border">Branches: {{ d.eligible_branches }}</span>
                                <span class="badge bg-light text-dark border">Years: {{ d.eligible_years }}</span>
                            </div>

                            <!-- Skills -->
                            <div class="mb-2">
                                <small class="text-muted fw-semibold d-block mb-1">Required Skills:</small>
                                <span v-for="skill in splitSkills(d.required_skills)" :key="skill" class="badge bg-secondary-subtle text-secondary me-1 mb-1">
                                    {{ skill }}
                                </span>
                            </div>
                        </div>

                        <!-- Card footer actions -->
                        <div class="card-footer bg-light border-0 p-4 d-flex justify-content-between align-items-center mt-auto">
                            <div>
                                <small class="text-muted d-block">Applicants</small>
                                <span class="fw-bold fs-5">{{ d.application_count }}</span>
                            </div>
                            <div class="btn-group">
                                <router-link :to="'/company/applications/' + d.id" class="btn btn-primary rounded-start-pill px-3">
                                    <i class="bi bi-people-fill me-1"></i> Candidates
                                </router-link>
                                <button 
                                    v-if="d.status === 'Active'" 
                                    class="btn btn-outline-danger rounded-end-pill px-3"
                                    @click="closeDrive(d.id)"
                                >
                                    Close Drive
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            drives: [],
            loading: false
        };
    },
    mounted() {
        this.fetchDrives();
    },
    methods: {
        fetchDrives() {
            this.loading = true;
            axios.get('/api/company/drives', store.getHeaders())
            .then(res => {
                this.drives = res.data;
                this.loading = false;
            })
            .catch(err => {
                this.loading = false;
                console.error("Error fetching company drives:", err);
            });
        },
        closeDrive(id) {
            if (confirm("Are you sure you want to close this job drive? No further applications will be accepted.")) {
                axios.post(`/api/company/drives/${id}/close`, {}, store.getHeaders())
                .then(() => this.fetchDrives())
                .catch(err => alert("Error closing drive: " + (err.response?.data?.message || err.message)));
            }
        },
        splitSkills(skills) {
            if (!skills) return [];
            return skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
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
