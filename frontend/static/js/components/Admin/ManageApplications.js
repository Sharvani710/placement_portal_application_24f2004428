const ManageApplications = {
    template: `
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="fw-bold text-dark font-outfit m-0">Manage Applications</h2>
            </div>

            <!-- Filters -->
            <div class="card border-0 shadow-sm rounded-4 mb-4">
                <div class="card-body p-4">
                    <div class="row g-3">
                        <div class="col-md-5 col-sm-12">
                            <select class="form-select" v-model="driveFilter" @change="filterApplications">
                                <option value="">All Placement Drives</option>
                                <option v-for="d in drives" :value="d.id" :key="d.id">
                                    {{ d.company_name }} - {{ d.job_title }}
                                </option>
                            </select>
                        </div>
                        <div class="col-md-5 col-sm-12">
                            <select class="form-select" v-model="statusFilter" @change="filterApplications">
                                <option value="">All Application Statuses</option>
                                <option value="Applied">Applied</option>
                                <option value="Shortlisted">Shortlisted</option>
                                <option value="Interview">Interview Scheduled</option>
                                <option value="Selected">Selected</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Placed">Placed</option>
                            </select>
                        </div>
                        <div class="col-md-2 col-sm-12">
                            <button class="btn btn-primary w-100" @click="resetFilters">
                                <i class="bi bi-funnel-fill me-1"></i> Reset
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Loading Spinner -->
            <div v-if="loading" class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
            </div>

            <!-- Empty State -->
            <div v-else-if="applications.length === 0" class="card border-0 shadow rounded-4 p-5 text-center text-muted">
                <i class="bi bi-file-earmark-person fs-1 mb-3"></i>
                <h5>No Applications Found</h5>
                <p class="mb-0">There are no applications matching the selected criteria.</p>
            </div>

            <!-- Applications Table -->
            <div v-else class="card border-0 shadow rounded-4 overflow-hidden">
                <div class="table-responsive">
                    <table class="table align-middle table-hover mb-0">
                        <thead class="table-dark">
                            <tr>
                                <th class="ps-4">Student</th>
                                <th>Roll No & Branch</th>
                                <th>Company</th>
                                <th>Job Title</th>
                                <th>Applied Date</th>
                                <th>Status</th>
                                <th>Feedback / Interview Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="a in applications" :key="a.id">
                                <td class="ps-4">
                                    <div class="fw-bold text-dark">{{ a.student_name }}</div>
                                    <small class="text-muted">CGPA: {{ a.student_cgpa?.toFixed(2) }}</small>
                                </td>
                                <td>
                                    <div>{{ a.student_roll }}</div>
                                    <small class="badge bg-secondary">{{ a.student_branch }}</small>
                                </td>
                                <td class="fw-semibold text-dark">{{ a.company_name }}</td>
                                <td>{{ a.drive_title }}</td>
                                <td>{{ new Date(a.application_date).toLocaleDateString() }}</td>
                                <td>
                                    <span :class="getStatusBadge(a.status)">{{ a.status }}</span>
                                </td>
                                <td>
                                    <div v-if="a.status === 'Interview' && a.interview_date">
                                        <i class="bi bi-calendar-event text-warning me-1"></i>
                                        <small>{{ new Date(a.interview_date).toLocaleString() }}</small>
                                    </div>
                                    <div v-else-if="a.feedback" class="text-muted small" style="max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" :title="a.feedback">
                                        {{ a.feedback }}
                                    </div>
                                    <div v-else class="text-muted small">-</div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            applications: [],
            drives: [],
            driveFilter: '',
            statusFilter: '',
            loading: false
        };
    },
    mounted() {
        this.fetchApplications();
        this.fetchDrives();
    },
    methods: {
        fetchApplications() {
            this.loading = true;
            let url = `/api/admin/applications?status=${this.statusFilter}&drive_id=${this.driveFilter}`;
            axios.get(url, store.getHeaders())
            .then(res => {
                this.applications = res.data;
                this.loading = false;
            })
            .catch(err => {
                this.loading = false;
                console.error("Error fetching applications:", err);
            });
        },
        fetchDrives() {
            axios.get('/api/admin/drives', store.getHeaders())
            .then(res => {
                this.drives = res.data;
            })
            .catch(err => console.error("Error fetching drives list:", err));
        },
        filterApplications() {
            this.fetchApplications();
        },
        resetFilters() {
            this.driveFilter = '';
            this.statusFilter = '';
            this.fetchApplications();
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
