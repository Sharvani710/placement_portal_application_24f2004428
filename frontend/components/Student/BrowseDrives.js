const BrowseDrives = {
    template: `
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="fw-bold text-dark font-outfit m-0">Browse Placement Drives</h2>
            </div>

            <!-- Search and Filtering -->
            <div class="card border-0 shadow-sm rounded-4 mb-4">
                <div class="card-body p-4">
                    <div class="row g-3">
                        <div class="col-md-4 col-sm-12">
                            <div class="input-group">
                                <span class="input-group-text bg-transparent border-end-0"><i class="bi bi-search"></i></span>
                                <input 
                                    type="text" 
                                    class="form-control border-start-0" 
                                    placeholder="Search job title, company, skills..." 
                                    v-model="searchQuery"
                                    @input="filterDrives"
                                >
                            </div>
                        </div>
                        <div class="col-md-3 col-sm-12">
                            <select class="form-select" v-model="branchFilter" @change="filterDrives">
                                <option value="">All Branches Eligibility</option>
                                <option value="CSE">CSE</option>
                                <option value="IT">IT</option>
                                <option value="ECE">ECE</option>
                                <option value="EEE">EEE</option>
                                <option value="ME">ME</option>
                                <option value="CE">CE</option>
                            </select>
                        </div>
                        <div class="col-md-3 col-sm-12">
                            <input 
                                type="number" 
                                class="form-control" 
                                placeholder="Min Salary (LPA)" 
                                v-model.number="minSalaryFilter"
                                @input="filterDrives"
                            >
                        </div>
                        <div class="col-md-2 col-sm-12">
                            <button class="btn btn-primary w-100" @click="resetFilters">
                                <i class="bi bi-funnel-fill me-1"></i> Reset
                            </button>
                        </div>
                    </div>
                    
                    <div class="row mt-3">
                        <div class="col-12">
                            <div class="form-check form-switch">
                                <input 
                                    class="form-check-input" 
                                    type="checkbox" 
                                    id="eligibleOnly" 
                                    v-model="eligibleOnly"
                                    @change="filterDrives"
                                >
                                <label class="form-check-label fw-semibold text-secondary" for="eligibleOnly">
                                    Show only placement drives I am eligible for
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Loader -->
            <div v-if="loading" class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
            </div>

            <!-- Empty State -->
            <div v-else-if="filteredDrives.length === 0" class="card border-0 shadow rounded-4 p-5 text-center text-muted">
                <i class="bi bi-briefcase fs-1 mb-3"></i>
                <h5>No Drives Matching Filter</h5>
                <p class="mb-0">Try clearing search text or adjusting filters.</p>
            </div>

            <!-- Drives Cards Grid -->
            <div v-else class="row g-4">
                <div class="col-lg-6 col-md-12" v-for="d in filteredDrives" :key="d.id">
                    <div class="card border-0 shadow rounded-4 overflow-hidden h-100 d-flex flex-column card-hover">
                        <!-- Top header -->
                        <div class="card-header bg-white border-0 pt-4 px-4 d-flex justify-content-between align-items-start">
                            <div class="d-flex align-items-center">
                                <div class="bg-primary-subtle text-primary rounded-3 p-3 me-3 d-flex align-items-center justify-content-center" style="width: 55px; height: 55px;">
                                    <i class="bi bi-building fs-3"></i>
                                </div>
                                <div>
                                    <h4 class="card-title fw-bold text-dark mb-0">{{ d.job_title }}</h4>
                                    <span class="text-muted fw-semibold">{{ d.company_name }}</span>
                                </div>
                            </div>
                            
                            <!-- Badges -->
                            <div>
                                <span v-if="d.already_applied" class="badge bg-success rounded-pill px-3 py-2">
                                    <i class="bi bi-check-circle-fill me-1"></i> Applied
                                </span>
                                <span v-else-if="!d.is_eligible" class="badge bg-danger rounded-pill px-3 py-2">
                                    Not Eligible
                                </span>
                                <span v-else class="badge bg-primary-subtle text-primary rounded-pill px-3 py-2">
                                    Eligible
                                </span>
                            </div>
                        </div>

                        <!-- Card Body -->
                        <div class="card-body px-4 pb-3">
                            <p class="card-text text-muted small text-truncate-3 mb-4">
                                {{ d.job_description }}
                            </p>

                            <!-- LPA and CGPA values -->
                            <div class="row mb-3 g-2">
                                <div class="col-6">
                                    <div class="p-3 bg-light rounded-3 text-center">
                                        <small class="text-muted d-block text-uppercase fw-bold" style="font-size: 0.7rem;">Package</small>
                                        <span class="fw-bold text-dark fs-5">{{ d.salary_lpa }} LPA</span>
                                    </div>
                                </div>
                                <div class="col-6">
                                    <div class="p-3 bg-light rounded-3 text-center">
                                        <small class="text-muted d-block text-uppercase fw-bold" style="font-size: 0.7rem;">Min CGPA</small>
                                        <span class="fw-bold text-dark fs-5">{{ d.min_cgpa.toFixed(1) }}</span>
                                    </div>
                                </div>
                            </div>

                            <!-- Skills Required -->
                            <div class="mb-3">
                                <small class="text-muted fw-semibold d-block mb-1">Required Skills:</small>
                                <div class="d-flex flex-wrap gap-1">
                                    <span v-for="skill in splitSkills(d.required_skills)" :key="skill" class="badge bg-secondary-subtle text-secondary">
                                        {{ skill }}
                                    </span>
                                </div>
                            </div>

                            <!-- Detail criteria -->
                            <div class="small text-muted mt-3">
                                <div><i class="bi bi-mortarboard me-1"></i>Eligible Branches: <strong>{{ d.eligible_branches }}</strong></div>
                                <div><i class="bi bi-calendar3 me-1"></i>Eligible Years: <strong>{{ d.eligible_years }}</strong></div>
                            </div>
                        </div>

                        <!-- Footer -->
                        <div class="card-footer bg-light border-0 p-4 d-flex justify-content-between align-items-center mt-auto">
                            <div>
                                <small class="text-muted d-block">Deadline</small>
                                <strong :class="isUrgent(d.application_deadline) ? 'text-danger' : 'text-dark'">
                                    {{ new Date(d.application_deadline).toLocaleDateString() }}
                                </strong>
                            </div>
                            <button 
                                class="btn btn-primary rounded-pill px-4"
                                :disabled="d.already_applied || !d.is_eligible || applying === d.id"
                                @click="apply(d.id)"
                            >
                                <span v-if="applying === d.id" class="spinner-border spinner-border-sm me-1" role="status"></span>
                                <span v-if="d.already_applied">Applied</span>
                                <span v-else-if="!d.is_eligible">Ineligible</span>
                                <span v-else>Apply Now</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            drives: [],
            searchQuery: '',
            branchFilter: '',
            minSalaryFilter: null,
            eligibleOnly: false,
            loading: false,
            applying: null
        };
    },
    computed: {
        filteredDrives() {
            let list = this.drives;
            if (this.eligibleOnly) {
                list = list.filter(d => d.is_eligible);
            }
            return list;
        }
    },
    mounted() {
        this.fetchDrives();
    },
    methods: {
        fetchDrives() {
            this.loading = true;
            let cgpaFilterVal = ""; 
            // In student_bp, GET /drives accepts: q, branch, min_salary, max_cgpa
            // Since we want to pass the student's eligibility criteria, the API does that, but let's query:
            let url = `/api/student/drives?q=${encodeURIComponent(this.searchQuery)}&branch=${this.branchFilter}`;
            if (this.minSalaryFilter) {
                url += `&min_salary=${this.minSalaryFilter}`;
            }

            axios.get(url, store.getHeaders())
            .then(res => {
                this.drives = res.data;
                this.loading = false;
            })
            .catch(err => {
                this.loading = false;
                console.error("Error loading placement drives:", err);
            });
        },
        filterDrives() {
            this.fetchDrives();
        },
        resetFilters() {
            this.searchQuery = '';
            this.branchFilter = '';
            this.minSalaryFilter = null;
            this.eligibleOnly = false;
            this.fetchDrives();
        },
        apply(driveId) {
            if (confirm("Are you sure you want to apply to this placement drive?")) {
                this.applying = driveId;
                axios.post(`/api/student/apply/${driveId}`, {}, store.getHeaders())
                .then(() => {
                    this.applying = null;
                    alert("Application submitted successfully!");
                    this.fetchDrives();
                })
                .catch(err => {
                    this.applying = null;
                    alert("Error submitting application: " + (err.response?.data?.message || err.message));
                });
            }
        },
        splitSkills(skills) {
            if (!skills) return [];
            return skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
        },
        isUrgent(deadlineStr) {
            if (!deadlineStr) return false;
            const diffTime = new Date(deadlineStr) - new Date();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays > 0 && diffDays < 3;
        },
        getStatusBadge(status) {
            if (status === 'Active') return 'badge bg-success';
            return 'badge bg-secondary';
        }
    }
};
