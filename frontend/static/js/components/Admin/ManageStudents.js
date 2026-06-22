const ManageStudents = {
    template: `
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="fw-bold text-dark font-outfit m-0">Manage Students</h2>
            </div>

            <!-- Search and Filter -->
            <div class="card border-0 shadow-sm rounded-4 mb-4">
                <div class="card-body p-4">
                    <div class="row g-3">
                        <div class="col-md-6 col-sm-12">
                            <div class="input-group">
                                <span class="input-group-text bg-transparent border-end-0"><i class="bi bi-search"></i></span>
                                <input 
                                    type="text" 
                                    class="form-control border-start-0" 
                                    placeholder="Search by student name, roll number, or email..." 
                                    v-model="searchQuery"
                                    @input="filterStudents"
                                >
                            </div>
                        </div>
                        <div class="col-md-4 col-sm-12">
                            <select class="form-select" v-model="branchFilter" @change="filterStudents">
                                <option value="">All Branches</option>
                                <option value="CSE">Computer Science (CSE)</option>
                                <option value="IT">Information Technology (IT)</option>
                                <option value="ECE">Electronics (ECE)</option>
                                <option value="EEE">Electrical (EEE)</option>
                                <option value="ME">Mechanical (ME)</option>
                                <option value="CE">Civil (CE)</option>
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
            <div v-else-if="students.length === 0" class="card border-0 shadow rounded-4 p-5 text-center text-muted">
                <i class="bi bi-people-fill fs-1 mb-3"></i>
                <h5>No Students Found</h5>
                <p class="mb-0">Try adjusting your search query or branch filter.</p>
            </div>

            <!-- Student Table -->
            <div v-else class="card border-0 shadow rounded-4 overflow-hidden">
                <div class="table-responsive">
                    <table class="table align-middle table-hover mb-0">
                        <thead class="table-dark">
                            <tr>
                                <th class="ps-4">Roll No</th>
                                <th>Full Name</th>
                                <th>Branch & Year</th>
                                <th>CGPA</th>
                                <th>Skills</th>
                                <th class="text-center">Applications</th>
                                <th>Blacklisted?</th>
                                <th class="text-end pe-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="s in students" :key="s.id">
                                <td class="ps-4 fw-bold text-primary">{{ s.roll_number }}</td>
                                <td>
                                    <div class="fw-bold text-dark">{{ s.full_name }}</div>
                                    <small class="text-muted">{{ s.email }} &bull; {{ s.phone }}</small>
                                </td>
                                <td>{{ s.branch }} <span class="badge bg-secondary font-outfit ms-1">Year {{ s.year }}</span></td>
                                <td>
                                    <span :class="getCgpaBadge(s.cgpa)">{{ s.cgpa.toFixed(2) }}</span>
                                </td>
                                <td style="max-width: 250px;">
                                    <span v-for="skill in splitSkills(s.skills)" :key="skill" class="badge bg-light text-dark border me-1 mb-1">
                                        {{ skill }}
                                    </span>
                                </td>
                                <td class="fw-bold text-center">{{ s.total_applications }}</td>
                                <td>
                                    <span v-if="s.is_blacklisted" class="badge bg-dark">Yes</span>
                                    <span v-else class="badge bg-light text-dark border">No</span>
                                </td>
                                <td class="text-end pe-4">
                                    <div class="btn-group btn-group-sm">
                                        <!-- Resume link -->
                                        <a 
                                            v-if="s.resume_url"
                                            :href="s.resume_url" 
                                            target="_blank" 
                                            class="btn btn-outline-primary"
                                            title="View Resume"
                                        >
                                            <i class="bi bi-file-earmark-pdf-fill"></i>
                                        </a>
                                        
                                        <!-- Blacklist Toggle -->
                                        <button 
                                            class="btn btn-outline-dark"
                                            @click="toggleBlacklist(s.id)"
                                            :title="s.is_blacklisted ? 'Unblacklist Student' : 'Blacklist Student'"
                                        >
                                            <i :class="s.is_blacklisted ? 'bi bi-unlock-fill' : 'bi bi-shield-slash-fill'"></i>
                                        </button>

                                        <!-- Delete Account -->
                                        <button 
                                            class="btn btn-danger"
                                            @click="deleteStudent(s.id)"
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
            students: [],
            searchQuery: '',
            branchFilter: '',
            loading: false
        };
    },
    mounted() {
        this.fetchStudents();
    },
    methods: {
        fetchStudents() {
            this.loading = true;
            let url = `/api/admin/students?q=${encodeURIComponent(this.searchQuery)}&branch=${this.branchFilter}`;
            axios.get(url, store.getHeaders())
            .then(res => {
                this.students = res.data;
                this.loading = false;
            })
            .catch(err => {
                this.loading = false;
                console.error("Error fetching students:", err);
            });
        },
        filterStudents() {
            this.fetchStudents();
        },
        resetFilters() {
            this.searchQuery = '';
            this.branchFilter = '';
            this.fetchStudents();
        },
        toggleBlacklist(id) {
            axios.post(`/api/admin/students/${id}/blacklist`, {}, store.getHeaders())
            .then(() => this.fetchStudents())
            .catch(err => alert("Error toggling blacklist: " + (err.response?.data?.message || err.message)));
        },
        deleteStudent(id) {
            if (confirm("WARNING: Deleting this student account will remove all their applications. This cannot be undone! Are you sure?")) {
                axios.delete(`/api/admin/students/${id}`, store.getHeaders())
                .then(() => this.fetchStudents())
                .catch(err => alert("Error deleting student: " + (err.response?.data?.message || err.message)));
            }
        },
        getCgpaBadge(cgpa) {
            if (cgpa >= 8.0) return 'badge bg-success';
            if (cgpa >= 6.0) return 'badge bg-warning text-dark';
            return 'badge bg-danger';
        },
        splitSkills(skills) {
            if (!skills) return [];
            return skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
        }
    }
};
