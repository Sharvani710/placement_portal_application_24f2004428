const ViewApplications = {
    template: `
        <div>
            <!-- Header & Back Button -->
            <div class="mb-4 d-flex align-items-center">
                <router-link to="/company/drives" class="btn btn-outline-secondary btn-sm me-3 rounded-pill px-3">
                    <i class="bi bi-arrow-left"></i> Back to Drives
                </router-link>
                <h2 class="fw-bold text-dark font-outfit m-0">Applicants Management</h2>
            </div>

            <!-- Drive Info Header -->
            <div class="card border-0 shadow-sm rounded-4 mb-4 bg-light p-4" v-if="drive">
                <div class="row align-items-center">
                    <div class="col-md-8">
                        <h4 class="fw-bold text-dark mb-1">{{ drive.job_title }}</h4>
                        <p class="text-muted mb-0">Salary: <strong>{{ drive.salary_lpa }} LPA</strong> &bull; Cutoff CGPA: <strong>{{ drive.min_cgpa }}</strong> &bull; Deadline: <strong>{{ new Date(drive.application_deadline).toLocaleDateString() }}</strong></p>
                    </div>
                    <div class="col-md-4 text-md-end mt-md-0 mt-2">
                        <span :class="getStatusBadge(drive.status)">Drive status: {{ drive.status }}</span>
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
            <div v-else-if="applications.length === 0" class="card border-0 shadow rounded-4 p-5 text-center text-muted">
                <i class="bi bi-people fs-1 mb-3"></i>
                <h5>No Applicants Yet</h5>
                <p class="mb-0">No students have applied to this placement drive yet.</p>
            </div>

            <!-- Table of Applicants -->
            <div v-else class="card border-0 shadow rounded-4 overflow-hidden">
                <div class="table-responsive">
                    <table class="table align-middle table-hover mb-0">
                        <thead class="table-dark">
                            <tr>
                                <th class="ps-4">Candidate Name</th>
                                <th>Roll No & Branch</th>
                                <th>CGPA</th>
                                <th>Skills</th>
                                <th>Resume</th>
                                <th>Status</th>
                                <th class="text-end pe-4">Process / Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="app in applications" :key="app.id">
                                <td class="ps-4">
                                    <div class="fw-bold text-dark">{{ app.student.full_name }}</div>
                                    <small class="text-muted">{{ app.student.phone }}</small>
                                </td>
                                <td>
                                    <div>{{ app.student.roll_number }}</div>
                                    <small class="badge bg-secondary">Year {{ app.student.year }} &bull; {{ app.student.branch }}</small>
                                </td>
                                <td>
                                    <span :class="getCgpaBadge(app.student.cgpa)">{{ app.student.cgpa.toFixed(2) }}</span>
                                </td>
                                <td style="max-width: 250px;">
                                    <span v-for="skill in splitSkills(app.student.skills)" :key="skill" class="badge bg-light text-dark border me-1 mb-1">
                                        {{ skill }}
                                    </span>
                                </td>
                                <td>
                                    <a v-if="app.student.resume_url" :href="app.student.resume_url" target="_blank" class="btn btn-sm btn-outline-primary rounded-pill px-3">
                                        <i class="bi bi-file-earmark-pdf"></i> View
                                    </a>
                                    <span v-else class="text-muted small">-</span>
                                </td>
                                <td>
                                    <span :class="getStatusBadge(app.status)">{{ app.status }}</span>
                                    
                                    <!-- Schedule sub-indicator -->
                                    <div v-if="app.status === 'Interview' && app.interview_date" class="mt-1 small text-muted">
                                        <i class="bi bi-calendar-event text-warning me-1"></i>
                                        {{ new Date(app.interview_date).toLocaleString() }}
                                    </div>
                                </td>
                                <td class="text-end pe-4">
                                    <div class="btn-group btn-group-sm">
                                        <!-- Actions based on status -->
                                        
                                        <!-- Applied State -->
                                        <button 
                                            v-if="app.status === 'Applied'" 
                                            class="btn btn-success" 
                                            @click="shortlist(app.id)"
                                            title="Shortlist"
                                        >
                                            <i class="bi bi-check-lg me-1"></i> Shortlist
                                        </button>
                                        
                                        <!-- Shortlisted State -->
                                        <button 
                                            v-if="app.status === 'Shortlisted'" 
                                            class="btn btn-warning text-dark" 
                                            @click="schedule(app.id)"
                                            title="Schedule Interview"
                                        >
                                            <i class="bi bi-calendar-event-fill me-1"></i> Schedule
                                        </button>
                                        
                                        <!-- Interview State -->
                                        <button 
                                            v-if="app.status === 'Interview'" 
                                            class="btn btn-success" 
                                            @click="select(app.id)"
                                            title="Select Candidate"
                                        >
                                            <i class="bi bi-award-fill me-1"></i> Select
                                        </button>

                                        <!-- General Reject button (applicable if not selected/rejected/placed) -->
                                        <button 
                                            v-if="app.status !== 'Selected' && app.status !== 'Rejected' && app.status !== 'Placed'" 
                                            class="btn btn-danger" 
                                            @click="reject(app.id)"
                                            title="Reject Candidate"
                                        >
                                            <i class="bi bi-x-lg"></i>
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
            drive: null,
            applications: [],
            loading: false,
            driveId: null
        };
    },
    mounted() {
        this.driveId = this.$route.params.driveId;
        this.fetchDriveDetails();
        this.fetchApplications();
    },
    methods: {
        fetchDriveDetails() {
            axios.get(`/api/company/drives/${this.driveId}`, store.getHeaders())
            .then(res => this.drive = res.data)
            .catch(err => console.error("Error loading drive info:", err));
        },
        fetchApplications() {
            this.loading = true;
            axios.get(`/api/company/drives/${this.driveId}/applications`, store.getHeaders())
            .then(res => {
                this.applications = res.data;
                this.loading = false;
            })
            .catch(err => {
                this.loading = false;
                console.error("Error loading applications:", err);
            });
        },
        shortlist(appId) {
            const dateStr = prompt("Enter optional interview date/time (YYYY-MM-DDTHH:MM format, or leave blank):");
            const payload = {};
            if (dateStr) {
                try {
                    payload.interview_date = new Date(dateStr).toISOString();
                } catch (e) {
                    alert("Invalid date format. Proceeding with blank interview date.");
                }
            }
            
            axios.post(`/api/company/applications/${appId}/shortlist`, payload, store.getHeaders())
            .then(() => this.fetchApplications())
            .catch(err => alert("Error shortlisting: " + (err.response?.data?.message || err.message)));
        },
        schedule(appId) {
            const dateStr = prompt("Enter interview date/time (REQUIRED - format YYYY-MM-DDTHH:MM):");
            if (!dateStr) return;
            
            let formattedDate = "";
            try {
                formattedDate = new Date(dateStr).toISOString();
            } catch (e) {
                alert("Invalid date format. Please use YYYY-MM-DDTHH:MM.");
                return;
            }
            
            axios.post(`/api/company/applications/${appId}/interview`, {
                interview_date: formattedDate
            }, store.getHeaders())
            .then(() => this.fetchApplications())
            .catch(err => alert("Error scheduling: " + (err.response?.data?.message || err.message)));
        },
        select(appId) {
            const offerUrl = prompt("Enter optional offer letter URL (or leave blank):");
            const payload = {};
            if (offerUrl) payload.offer_letter_url = offerUrl;

            axios.post(`/api/company/applications/${appId}/select`, payload, store.getHeaders())
            .then(() => this.fetchApplications())
            .catch(err => alert("Error selecting candidate: " + (err.response?.data?.message || err.message)));
        },
        reject(appId) {
            const feedback = prompt("Enter optional rejection feedback (shown to student):");
            const payload = {};
            if (feedback) payload.feedback = feedback;

            axios.post(`/api/company/applications/${appId}/reject`, payload, store.getHeaders())
            .then(() => this.fetchApplications())
            .catch(err => alert("Error rejecting candidate: " + (err.response?.data?.message || err.message)));
        },
        getCgpaBadge(cgpa) {
            if (cgpa >= 8.0) return 'badge bg-success';
            if (cgpa >= 6.0) return 'badge bg-warning text-dark';
            return 'badge bg-danger';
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
        },
        splitSkills(skills) {
            if (!skills) return [];
            return skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
        }
    }
};
