const MyApplications = {
    template: `
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="fw-bold text-dark font-outfit m-0">My Applications</h2>
                
                <!-- Export CSV Trigger -->
                <button 
                    class="btn btn-outline-success rounded-pill px-4" 
                    @click="triggerExport" 
                    :disabled="exporting || applications.length === 0"
                >
                    <span v-if="exporting" class="spinner-border spinner-border-sm me-2" role="status"></span>
                    <i v-else class="bi bi-file-earmark-spreadsheet me-1"></i> Export History CSV
                </button>
            </div>

            <!-- Export Status Indicator -->
            <div v-if="exportStatusMessage" class="alert alert-info alert-dismissible fade show mb-4 shadow-sm" role="alert">
                <i class="bi bi-info-circle-fill me-2"></i> {{ exportStatusMessage }}
                <button type="button" class="btn-close" @click="exportStatusMessage = null" aria-label="Close"></button>
            </div>

            <!-- Loader -->
            <div v-if="loading" class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
            </div>

            <!-- Empty State -->
            <div v-else-if="applications.length === 0" class="card border-0 shadow rounded-4 p-5 text-center text-muted">
                <i class="bi bi-file-earmark-person fs-1 mb-3"></i>
                <h5>No Job Applications Found</h5>
                <p class="mb-0">You have not applied to any recruitment drives yet.</p>
                <router-link to="/student/browse" class="btn btn-primary btn-sm mt-3 px-4 rounded-pill">Browse Available Jobs</router-link>
            </div>

            <!-- Applications Table -->
            <div v-else class="card border-0 shadow rounded-4 overflow-hidden">
                <div class="table-responsive">
                    <table class="table align-middle table-hover mb-0">
                        <thead class="table-dark">
                            <tr>
                                <th class="ps-4">Company</th>
                                <th>Job Title</th>
                                <th>Applied Date</th>
                                <th>Status</th>
                                <th>Schedule / Info</th>
                                <th class="text-end pe-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="app in applications" :key="app.id">
                                <td class="ps-4 fw-bold text-dark">{{ app.company_name }}</td>
                                <td>{{ app.job_title }}</td>
                                <td>{{ new Date(app.application_date).toLocaleDateString() }}</td>
                                <td>
                                    <span :class="getStatusBadge(app.status)">{{ app.status }}</span>
                                </td>
                                <td>
                                    <!-- Interview date -->
                                    <div v-if="app.status === 'Interview' && app.interview_date">
                                        <i class="bi bi-calendar-event text-warning me-1"></i>
                                        <small>{{ new Date(app.interview_date).toLocaleString() }}</small>
                                    </div>
                                    <!-- Rejection feedback -->
                                    <div v-else-if="app.status === 'Rejected' && app.feedback" class="text-muted small" style="max-width: 250px;" :title="app.feedback">
                                        <i class="bi bi-chat-left-text me-1"></i>{{ app.feedback }}
                                    </div>
                                    <!-- Offer Letter link -->
                                    <div v-else-if="app.status === 'Selected' && app.offer_letter_url">
                                        <a :href="app.offer_letter_url" target="_blank" class="btn btn-sm btn-outline-success rounded-pill px-3 py-1">
                                            <i class="bi bi-file-earmark-pdf me-1"></i> Offer Letter
                                        </a>
                                    </div>
                                    <span v-else class="text-muted small">-</span>
                                </td>
                                <td class="text-end pe-4">
                                    <!-- Withdraw is only available for status='Applied' -->
                                    <button 
                                        v-if="app.status === 'Applied'"
                                        class="btn btn-sm btn-outline-danger rounded-pill px-3"
                                        @click="withdraw(app.id)"
                                        :disabled="withdrawing === app.id"
                                    >
                                        <span v-if="withdrawing === app.id" class="spinner-border spinner-border-sm me-1" role="status"></span>
                                        Withdraw
                                    </button>
                                    <span v-else class="text-muted small">Locked</span>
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
            loading: false,
            withdrawing: null,
            exporting: false,
            exportStatusMessage: null,
            pollInterval: null
        };
    },
    mounted() {
        this.fetchApplications();
    },
    unmounted() {
        this.stopPolling();
    },
    methods: {
        fetchApplications() {
            this.loading = true;
            axios.get('/api/student/applications', store.getHeaders())
            .then(res => {
                this.applications = res.data;
                this.loading = false;
            })
            .catch(err => {
                this.loading = false;
                console.error("Error fetching applications:", err);
            });
        },
        withdraw(appId) {
            if (confirm("Are you sure you want to withdraw this application? This action will completely remove your submission.")) {
                this.withdrawing = appId;
                axios.post(`/api/student/applications/${appId}/withdraw`, {}, store.getHeaders())
                .then(() => {
                    this.withdrawing = null;
                    alert("Application withdrawn successfully.");
                    this.fetchApplications();
                })
                .catch(err => {
                    this.withdrawing = null;
                    alert("Error withdrawing application: " + (err.response?.data?.message || err.message));
                });
            }
        },
        triggerExport() {
            this.exporting = true;
            this.exportStatusMessage = "Initiating data export job on the background worker...";
            
            axios.post('/api/student/export', {}, store.getHeaders())
            .then(res => {
                const taskId = res.data.task_id;
                this.exportStatusMessage = `Background task triggered (ID: ${taskId.substring(0, 8)}...). Exporting CSV records...`;
                this.startPolling(taskId);
            })
            .catch(err => {
                this.exporting = false;
                this.exportStatusMessage = "Failed to trigger background export task: " + (err.response?.data?.message || err.message);
            });
        },
        startPolling(taskId) {
            this.stopPolling();
            this.pollInterval = setInterval(() => {
                axios.get(`/api/student/export/status/${taskId}`, store.getHeaders())
                .then(res => {
                    const status = res.data.status;
                    if (status === 'SUCCESS') {
                        this.exporting = false;
                        this.exportStatusMessage = "Success! CSV report has been compiled and emailed to your address. Check your inbox.";
                        this.stopPolling();
                    } else if (status === 'FAILURE') {
                        this.exporting = false;
                        this.exportStatusMessage = "Export job failed on worker. Details: " + res.data.error;
                        this.stopPolling();
                    }
                })
                .catch(err => {
                    console.error("Polling export status error:", err);
                });
            }, 2000);
        },
        stopPolling() {
            if (this.pollInterval) {
                clearInterval(this.pollInterval);
                this.pollInterval = null;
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
