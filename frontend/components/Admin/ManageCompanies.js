const ManageCompanies = {
    template: `
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="fw-bold text-dark font-outfit m-0">Manage Companies</h2>
            </div>

            <!-- Filters & Search -->
            <div class="card border-0 shadow-sm rounded-4 mb-4">
                <div class="card-body p-4">
                    <div class="row g-3">
                        <div class="col-md-6 col-sm-12">
                            <div class="input-group">
                                <span class="input-group-text bg-transparent border-end-0"><i class="bi bi-search"></i></span>
                                <input 
                                    type="text" 
                                    class="form-control border-start-0" 
                                    placeholder="Search by company name, industry, or location..." 
                                    v-model="searchQuery"
                                    @input="filterCompanies"
                                >
                            </div>
                        </div>
                        <div class="col-md-4 col-sm-12">
                            <select class="form-select" v-model="statusFilter" @change="filterCompanies">
                                <option value="">All Verification Statuses</option>
                                <option value="Pending">Pending Approval</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                        </div>
                        <div class="col-md-2 col-sm-12">
                            <button class="btn btn-primary w-100" @click="fetchCompanies">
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
            <div v-else-if="companies.length === 0" class="card border-0 shadow rounded-4 p-5 text-center text-muted">
                <i class="bi bi-building fs-1 mb-3"></i>
                <h5>No Companies Found</h5>
                <p class="mb-0">Try adjusting your search query or status filter.</p>
            </div>

            <!-- Company Table -->
            <div v-else class="card border-0 shadow rounded-4 overflow-hidden">
                <div class="table-responsive">
                    <table class="table align-middle table-hover mb-0">
                        <thead class="table-dark">
                            <tr>
                                <th class="ps-4">Company Name</th>
                                <th>Industry</th>
                                <th>Location</th>
                                <th>HR Contact</th>
                                <th>Verification</th>
                                <th>Blacklisted?</th>
                                <th>Drives</th>
                                <th class="text-end pe-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="c in companies" :key="c.id">
                                <td class="ps-4">
                                    <div class="fw-bold text-dark">{{ c.company_name }}</div>
                                    <small class="text-muted"><a :href="c.website" target="_blank">{{ c.website }}</a></small>
                                </td>
                                <td>{{ c.industry }}</td>
                                <td><i class="bi bi-geo-alt-fill text-muted me-1"></i>{{ c.location }}</td>
                                <td>
                                    <div class="small fw-semibold">{{ c.hr_contact }}</div>
                                    <div class="small text-muted">{{ c.hr_email }}</div>
                                    <div class="small text-muted">{{ c.hr_phone }}</div>
                                </td>
                                <td>
                                    <span :class="getStatusBadge(c.approval_status)">{{ c.approval_status }}</span>
                                </td>
                                <td>
                                    <span v-if="c.is_blacklisted" class="badge bg-dark">Yes</span>
                                    <span v-else class="badge bg-light text-dark border">No</span>
                                </td>
                                <td class="fw-bold text-center">{{ c.total_drives }}</td>
                                <td class="text-end pe-4">
                                    <div class="btn-group btn-group-sm">
                                        <!-- Approval buttons if pending -->
                                        <button 
                                            v-if="c.approval_status !== 'Approved'" 
                                            class="btn btn-success" 
                                            @click="approveCompany(c.id)"
                                            title="Approve Company"
                                        >
                                            <i class="bi bi-check-lg"></i>
                                        </button>
                                        <button 
                                            v-if="c.approval_status === 'Pending'" 
                                            class="btn btn-warning" 
                                            @click="rejectCompany(c.id)"
                                            title="Reject Company"
                                        >
                                            <i class="bi bi-x-lg"></i>
                                        </button>
                                        
                                        <!-- Blacklist toggle button -->
                                        <button 
                                            class="btn btn-outline-dark" 
                                            @click="toggleBlacklist(c.id)"
                                            :title="c.is_blacklisted ? 'Unblacklist Company' : 'Blacklist Company'"
                                        >
                                            <i :class="c.is_blacklisted ? 'bi bi-unlock-fill' : 'bi bi-shield-slash-fill'"></i>
                                        </button>
                                        
                                        <!-- Delete button -->
                                        <button 
                                            class="btn btn-danger" 
                                            @click="deleteCompany(c.id)"
                                            title="Delete Account"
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
            companies: [],
            searchQuery: '',
            statusFilter: '',
            loading: false
        };
    },
    mounted() {
        this.fetchCompanies();
    },
    methods: {
        fetchCompanies() {
            this.loading = true;
            let url = `/api/admin/companies?q=${encodeURIComponent(this.searchQuery)}&status=${this.statusFilter}`;
            
            axios.get(url, store.getHeaders())
            .then(res => {
                this.companies = res.data;
                this.loading = false;
            })
            .catch(err => {
                this.loading = false;
                console.error("Error loading companies:", err);
            });
        },
        filterCompanies() {
            this.fetchCompanies();
        },
        approveCompany(id) {
            axios.post(`/api/admin/companies/${id}/approve`, {}, store.getHeaders())
            .then(() => this.fetchCompanies())
            .catch(err => alert("Error approving company: " + (err.response?.data?.message || err.message)));
        },
        rejectCompany(id) {
            if (confirm("Are you sure you want to reject this company registration?")) {
                axios.post(`/api/admin/companies/${id}/reject`, {}, store.getHeaders())
                .then(() => this.fetchCompanies())
                .catch(err => alert("Error rejecting company: " + (err.response?.data?.message || err.message)));
            }
        },
        toggleBlacklist(id) {
            axios.post(`/api/admin/companies/${id}/blacklist`, {}, store.getHeaders())
            .then(() => this.fetchCompanies())
            .catch(err => alert("Error modifying blacklist: " + (err.response?.data?.message || err.message)));
        },
        deleteCompany(id) {
            if (confirm("WARNING: Deleting this company will remove all of its job drives and applications. This action cannot be undone! Are you sure?")) {
                axios.delete(`/api/admin/companies/${id}`, store.getHeaders())
                .then(() => this.fetchCompanies())
                .catch(err => alert("Error deleting company: " + (err.response?.data?.message || err.message)));
            }
        },
        getStatusBadge(status) {
            const mappings = {
                'Pending': 'badge bg-warning text-dark',
                'Approved': 'badge bg-success',
                'Rejected': 'badge bg-danger'
            };
            return mappings[status] || 'badge bg-secondary';
        }
    }
};
