const PlacementHistory = {
    template: `
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="fw-bold text-dark font-outfit m-0">Placement History</h2>
            </div>

            <!-- Loader -->
            <div v-if="loading" class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
            </div>

            <!-- Empty State -->
            <div v-else-if="placements.length === 0" class="card border-0 shadow rounded-4 p-5 text-center text-muted">
                <i class="bi bi-award fs-1 mb-3"></i>
                <h5>No Placements Recorded</h5>
                <p class="mb-0">You do not have any job offers or active placements recorded yet.</p>
                <router-link to="/student/browse" class="btn btn-primary btn-sm mt-3 px-4 rounded-pill">Find Placement Opportunities</router-link>
            </div>

            <div v-else>
                <!-- Summary Stats Cards -->
                <div class="row g-4 mb-5">
                    <!-- Total Offers -->
                    <div class="col-md-4 col-sm-12">
                        <div class="card border-0 bg-white shadow rounded-4 p-4 text-center">
                            <h6 class="text-uppercase fw-bold text-muted small mb-1">Total Offers Received</h6>
                            <h2 class="fw-bold text-success font-outfit m-0">{{ totalOffers }}</h2>
                        </div>
                    </div>
                    <!-- Accepted Offers -->
                    <div class="col-md-4 col-sm-12">
                        <div class="card border-0 bg-white shadow rounded-4 p-4 text-center">
                            <h6 class="text-uppercase fw-bold text-muted small mb-1">Accepted Offers</h6>
                            <h2 class="fw-bold text-primary font-outfit m-0">{{ acceptedOffers }}</h2>
                        </div>
                    </div>
                    <!-- Highest Salary -->
                    <div class="col-md-4 col-sm-12">
                        <div class="card border-0 bg-white shadow rounded-4 p-4 text-center">
                            <h6 class="text-uppercase fw-bold text-muted small mb-1">Highest Offer Package</h6>
                            <h2 class="fw-bold text-info font-outfit m-0">{{ highestPackage }} LPA</h2>
                        </div>
                    </div>
                </div>

                <!-- Placements Cards Grid -->
                <div class="row g-4">
                    <div class="col-md-6 col-sm-12" v-for="p in placements" :key="p.id">
                        <div class="card border-0 shadow rounded-4 overflow-hidden h-100 card-hover">
                            <div class="card-header bg-white border-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                                <span :class="getStatusBadge(p.status)">{{ p.status }}</span>
                                <small class="text-muted" v-if="p.joining_date"><i class="bi bi-calendar-check me-1"></i>Joins: {{ new Date(p.joining_date).toLocaleDateString() }}</small>
                                <small class="text-muted" v-else>Joining Date TBD</small>
                            </div>
                            
                            <div class="card-body px-4 pb-4">
                                <h3 class="fw-bold text-dark mb-1">{{ p.company_name }}</h3>
                                <h5 class="text-secondary fw-semibold mb-3">{{ p.job_title }}</h5>
                                
                                <div class="p-3 bg-light rounded-3 d-flex justify-content-between align-items-center">
                                    <div>
                                        <small class="text-muted d-block text-uppercase fw-bold" style="font-size: 0.7rem;">Compensation Package</small>
                                        <strong class="text-dark fs-5">{{ p.salary_lpa }} LPA</strong>
                                    </div>
                                    <i class="bi bi-cash-coin text-success fs-2"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            placements: [],
            loading: false
        };
    },
    computed: {
        totalOffers() {
            return this.placements.length;
        },
        acceptedOffers() {
            return this.placements.filter(p => p.status === 'Accepted').length;
        },
        highestPackage() {
            if (this.placements.length === 0) return 0.0;
            const salaries = this.placements.map(p => p.salary_lpa);
            return Math.max(...salaries).toFixed(1);
        }
    },
    mounted() {
        this.fetchPlacements();
    },
    methods: {
        fetchPlacements() {
            this.loading = true;
            axios.get('/api/student/history', store.getHeaders())
            .then(res => {
                this.placements = res.data;
                this.loading = false;
            })
            .catch(err => {
                this.loading = false;
                console.error("Error loading placement history:", err);
            });
        },
        getStatusBadge(status) {
            const mappings = {
                'Offered': 'badge bg-warning text-dark py-2 px-3 rounded-pill',
                'Accepted': 'badge bg-success py-2 px-3 rounded-pill',
                'Rejected': 'badge bg-danger py-2 px-3 rounded-pill'
            };
            return mappings[status] || 'badge bg-secondary py-2 px-3 rounded-pill';
        }
    }
};
