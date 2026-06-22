const ManageDrives = {
    template: `
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="fw-bold text-dark font-outfit m-0">Manage Placement Drives</h2>
            </div>

            <!-- Filters -->
            <div class="card border-0 shadow-sm rounded-4 mb-4">
                <div class="card-body p-4">
                    <div class="row g-3">
                        <div class="col-md-5 col-sm-12">
                            <select class="form-select" v-model="companyFilter" @change="filterDrives">
                                <option value="">All Companies</option>
                                <option v-for="c in companies" :value="c.id" :key="c.id">
                                    {{ c.company_name }}
                                </option>
                            </select>
                        </div>
                        <div class="col-md-5 col-sm-12">
                            <select class="form-select" v-model="statusFilter" @change="filterDrives">
                                <option value="">All Drive Statuses</option>
                                <option value="Pending">Pending Approval</option>
                                <option value="Active">Active / Open</option>
                                <option value="Closed">Closed</option>
                                <option value="Rejected">Rejected</option>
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
            <div v-else-if="drives.length === 0" class="card border-0 shadow rounded-4 p-5 text-center text-muted">
                <i class="bi bi-briefcase fs-1 mb-3"></i>
                <h5>No Drives Found</h5>
                <p class="mb-0">There are no placement drives matching the selected criteria.</p>
            </div>

            <!-- Drives Table -->
            <div v-else class="card border-0 shadow rounded-4 overflow-hidden">
                <div class="table-responsive">
                    <table class="table align-middle table-hover mb-0">
                        <thead class="table-dark">
                            <tr>
                                <th class="ps-4">Company</th>
                                <th>Job Title</th>
                                <th>Min CGPA</th>
                                <th>Salary (LPA)</th>
                                <th>Application Deadline</th>
                                <th>Interview Date</th>
                                <th>Status</th>
                                <th class="text-center">Applications</th>
                                <th class="text-end pe-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="d in drives" :key="d.id">
                                <td class="ps-4 fw-bold text-dark">{{ d.company_name }}</td>
                                <td>
                                    <div>{{ d.job_title }}</div>
                                    <small class="text-muted" style="display: block; max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" :title="d.job_description">
                                        {{ d.job_description }}
                                    </small>
                                </td>
                                <td>
                                    <span class="badge bg-secondary font-outfit">{{ d.min_cgpa.toFixed(1) }}</span>
                                </td>
                                <td class="fw-bold">{{ d.salary_lpa }} LPA</td>
                                <td>{{ new Date(d.application_deadline).toLocaleString() }}</td>
                                <td>{{ d.interview_date ? new Date(d.interview_date).toLocaleString() : 'Not Scheduled' }}</td>
                                <td>
                                    <span :class="getStatusBadge(d.status)">{{ d.status }}</span>
                                </td>
                                <td class="fw-bold text-center">
                                    <span class="badge bg-info text-dark rounded-pill">{{ d.application_count }}</span>
                                </td>
                                <td class="text-end pe-4">
                                    <div class="btn-group btn-group-sm">
                                        <!-- Approve drive -->
                                        <button 
                                            v-if="d.status === 'Pending'" 
                                            class="btn btn-success" 
                                            @click="approveDrive(d.id)"
                                            title="Approve Drive"
                                        >
                                            <i class="bi bi-check-lg"></i>
                                        </button>
                                        
                                        <!-- Reject drive -->
                                        <button 
                                            v-if="d.status === 'Pending'" 
                                            class="btn btn-warning" 
                                            @click="rejectDrive(d.id)"
                                            title="Reject Drive"
                                        >
                                            <i class="bi bi-x-lg"></i>
                                        </button>

                                        <!-- Delete drive -->
                                        <button 
                                            class="btn btn-danger" 
                                            @click="deleteDrive(d.id)"
                                            title="Delete Drive"
                                        >
                                            <i class="bi bi-trash-fill"></i>
                                        </button>
                                    </div>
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
            drives: [],
            companies: [],
            companyFilter: '',
            statusFilter: '',
            loading: false
        };
    },
    mounted() {
        this.fetchDrives();
        this.fetchCompanies();
    },
    methods: {
        fetchDrives() {
            this.loading = true;
            let url = `/api/admin/drives?status=${this.statusFilter}&company_id=${this.companyFilter}`;
            axios.get(url, store.getHeaders())
            .then(res => {
                this.drives = res.data;
                this.loading = false;
            })
            .catch(err => {
                this.loading = false;
                console.error("Error fetching drives:", err);
            });
        },
        fetchCompanies() {
            axios.get('/api/admin/companies?status=Approved', store.getHeaders())
            .then(res => {
                this.companies = res.data;
            })
            .catch(err => console.error("Error fetching companies list:", err));
        },
        filterDrives() {
            this.fetchDrives();
        },
        resetFilters() {
            this.companyFilter = '';
            this.statusFilter = '';
            this.fetchDrives();
        },
        approveDrive(id) {
            axios.post(`/api/admin/drives/${id}/approve`, {}, store.getHeaders())
            .then(() => this.fetchDrives())
            .catch(err => alert("Error approving drive: " + (err.response?.data?.message || err.message)));
        },
        rejectDrive(id) {
            if (confirm("Are you sure you want to reject this placement drive?")) {
                axios.post(`/api/admin/drives/${id}/reject`, {}, store.getHeaders())
                .then(() => this.fetchDrives())
                .catch(err => alert("Error rejecting drive: " + (err.response?.data?.message || err.message)));
            }
        },
        deleteDrive(id) {
            if (confirm("Are you sure you want to delete this drive? All applications linked to it will also be deleted!")) {
                axios.delete(`/api/admin/drives/${id}`, store.getHeaders())
                .then(() => this.fetchDrives())
                .catch(err => alert("Error deleting drive: " + (err.response?.data?.message || err.message)));
            }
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
