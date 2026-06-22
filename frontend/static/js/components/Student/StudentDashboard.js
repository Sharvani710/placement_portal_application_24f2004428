const StudentDashboard = {
    template: `
        <div>
            <!-- Welcome Banner -->
            <div v-if="profile" class="card border-0 bg-primary bg-gradient text-white rounded-4 shadow p-5 mb-5 card-hover">
                <div class="d-flex flex-md-row flex-column justify-content-between align-items-md-center">
                    <div>
                        <h1 class="fw-bold font-outfit m-0">Hello, {{ profile.full_name }}!</h1>
                        <p class="text-white-50 mt-1 mb-0">Roll No: <strong>{{ profile.roll_number }}</strong> &middot; Branch: <strong>{{ profile.branch }}</strong> &middot; Year: <strong>{{ profile.year }}</strong></p>
                    </div>
                    <div class="mt-md-0 mt-3">
                        <span :class="getCgpaBadge(profile.cgpa)">
                            CGPA: <strong class="fs-5">{{ profile.cgpa?.toFixed(2) }}</strong>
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

            <!-- Error Banner -->
            <div v-else-if="error" class="alert alert-danger" role="alert">
                <i class="bi bi-exclamation-triangle-fill me-2"></i> {{ error }}
            </div>

            <div v-else>
                <!-- Stats Row -->
                <div class="row g-4 mb-5">
                    <!-- Active Applications -->
                    <div class="col-md-3 col-sm-6">
                        <div class="card border-0 bg-white shadow rounded-4 p-4 text-center">
                            <h6 class="text-uppercase fw-bold text-muted small mb-1">Active Applications</h6>
                            <h2 class="fw-bold text-dark font-outfit m-0">{{ activeApplications.length }}</h2>
                        </div>
                    </div>
                    <!-- Interviews Scheduled -->
                    <div class="col-md-3 col-sm-6">
                        <div class="card border-0 bg-white shadow rounded-4 p-4 text-center">
                            <h6 class="text-uppercase fw-bold text-muted small mb-1">Interviews</h6>
                            <h2 class="fw-bold text-dark font-outfit m-0">{{ interviewSchedule.length }}</h2>
                        </div>
                    </div>
                    <!-- Available Drives -->
                    <div class="col-md-3 col-sm-6">
                        <div class="card border-0 bg-white shadow rounded-4 p-4 text-center">
                            <h6 class="text-uppercase fw-bold text-muted small mb-1">Eligible Drives</h6>
                            <h2 class="fw-bold text-dark font-outfit m-0">{{ availableDrives.length }}</h2>
                        </div>
                    </div>
                    <!-- Placements -->
                    <div class="col-md-3 col-sm-6">
                        <div class="card border-0 bg-white shadow rounded-4 p-4 text-center">
                            <h6 class="text-uppercase fw-bold text-muted small mb-1">Offers Received</h6>
                            <h2 class="fw-bold text-dark font-outfit m-0">{{ placements.length }}</h2>
                        </div>
                    </div>
                </div>

                <div class="row g-4 mb-5">
                    <!-- Upcoming Interviews -->
                    <div class="col-lg-6 col-md-12">
                        <div class="card border-0 shadow rounded-4 h-100">
                            <div class="card-header bg-white border-0 pt-4 px-4">
                                <h5 class="fw-bold text-dark m-0"><i class="bi bi-calendar2-event-fill text-warning me-2"></i>Upcoming Interviews</h5>
                            </div>
                            <div class="card-body px-4 pb-4">
                                <div v-if="interviewSchedule.length === 0" class="text-center text-muted py-4">
                                    No interviews scheduled currently.
                                </div>
                                <div v-else class="table-responsive">
                                    <table class="table align-middle">
                                        <thead>
                                            <tr>
                                                <th>Company</th>
                                                <th>Job Title</th>
                                                <th>Interview Date/Time</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr v-for="iv in interviewSchedule" :key="iv.id">
                                                <td class="fw-bold">{{ iv.company_name }}</td>
                                                <td>{{ iv.job_title }}</td>
                                                <td>
                                                    <span class="badge bg-warning text-dark">
                                                        {{ new Date(iv.interview_date).toLocaleString() }}
                                                    </span>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Recent Applications -->
                    <div class="col-lg-6 col-md-12">
                        <div class="card border-0 shadow rounded-4 h-100">
                            <div class="card-header bg-white border-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                                <h5 class="fw-bold text-dark m-0"><i class="bi bi-file-earmark-check-fill text-primary me-2"></i>Recent Applications</h5>
                                <router-link to="/student/applications" class="btn btn-link text-primary text-decoration-none btn-sm">View All</router-link>
                            </div>
                            <div class="card-body px-4 pb-4">
                                <div v-if="activeApplications.length === 0" class="text-center text-muted py-4">
                                    No active applications.
                                </div>
                                <div v-else class="table-responsive">
                                    <table class="table align-middle">
                                        <thead>
                                            <tr>
                                                <th>Company</th>
                                                <th>Job Title</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr v-for="app in activeApplications.slice(0, 3)" :key="app.id">
                                                <td class="fw-bold">{{ app.company_name }}</td>
                                                <td>{{ app.job_title }}</td>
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
                </div>

                <!-- Featured Available Drives -->
                <div class="card border-0 shadow rounded-4 mb-4">
                    <div class="card-header bg-white border-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                        <h5 class="fw-bold text-dark m-0"><i class="bi bi-briefcase-fill text-success me-2"></i>Eligible Drives for You</h5>
                        <router-link to="/student/browse" class="btn btn-link text-primary text-decoration-none btn-sm">Browse All Drives</router-link>
                    </div>
                    <div class="card-body px-4 pb-4">
                        <div v-if="availableDrives.length === 0" class="text-center text-muted py-4">
                            No new active drives match your profile eligibility currently.
                        </div>
                        <div v-else class="row g-4">
                            <div class="col-md-4 col-sm-12" v-for="d in availableDrives.slice(0, 3)" :key="d.id">
                                <div class="card border-0 bg-light rounded-4 p-4 h-100 d-flex flex-column">
                                    <h5 class="fw-bold text-dark mb-1">{{ d.job_title }}</h5>
                                    <h6 class="text-primary fw-semibold mb-3">{{ d.company_name }}</h6>
                                    
                                    <div class="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                                        <div>
                                            <small class="text-muted d-block">Package</small>
                                            <strong class="text-dark">{{ d.salary_lpa }} LPA</strong>
                                        </div>
                                        <router-link :to="'/student/browse'" class="btn btn-sm btn-primary rounded-pill px-3">
                                            Apply
                                        </router-link>
                                    </div>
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
            profile: null,
            activeApplications: [],
            interviewSchedule: [],
            placements: [],
            availableDrives: [],
            loading: false,
            error: null
        };
    },
    mounted() {
        this.fetchDashboard();
    },
    methods: {
        fetchDashboard() {
            this.loading = true;
            axios.get('/api/student/dashboard', store.getHeaders())
            .then(res => {
                const data = res.data;
                this.profile = data.profile;
                this.activeApplications = data.active_applications;
                this.interviewSchedule = data.interview_schedule;
                this.placements = data.placements;
                this.availableDrives = data.available_drives;
                this.loading = false;
            })
            .catch(err => {
                this.loading = false;
                this.error = "Error loading student dashboard info.";
                console.error(err);
            });
        },
        getCgpaBadge(cgpa) {
            if (cgpa >= 8.0) return 'badge bg-success py-2 px-3 fs-6 rounded-pill';
            if (cgpa >= 6.0) return 'badge bg-warning text-dark py-2 px-3 fs-6 rounded-pill';
            return 'badge bg-danger py-2 px-3 fs-6 rounded-pill';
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
