const StudentProfile = {
    template: `
        <div class="row justify-content-center">
            <div class="col-md-8 col-sm-12">
                <div class="card border-0 shadow rounded-4 overflow-hidden">
                    <div class="card-header bg-dark bg-gradient text-white p-4 d-flex justify-content-between align-items-center">
                        <div>
                            <h3 class="fw-bold font-outfit m-0">Student Profile</h3>
                            <small class="text-white-50">Manage your placement registration information</small>
                        </div>
                        <button class="btn btn-outline-light btn-sm" @click="toggleEdit">
                            <i :class="isEditing ? 'bi bi-x-circle me-1' : 'bi bi-pencil-square me-1'"></i>
                            {{ isEditing ? 'Cancel' : 'Edit Profile' }}
                        </button>
                    </div>

                    <div class="card-body p-4">
                        <!-- Success Banner -->
                        <div v-if="success" class="alert alert-success alert-dismissible fade show" role="alert">
                            <i class="bi bi-check-circle-fill me-2"></i> Profile updated successfully!
                            <button type="button" class="btn-close" @click="success = false" aria-label="Close"></button>
                        </div>
                        
                        <!-- Error Banner -->
                        <div v-if="error" class="alert alert-danger" role="alert">
                            <i class="bi bi-exclamation-triangle-fill me-2"></i> {{ error }}
                        </div>

                        <!-- Profile Form -->
                        <form @submit.prevent="saveProfile">
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Full Name</label>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="profile.full_name" 
                                        :disabled="!isEditing || loading" 
                                        required
                                    >
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Roll Number</label>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="profile.roll_number" 
                                        disabled
                                    >
                                    <small class="text-muted">Roll number cannot be modified.</small>
                                </div>
                            </div>

                            <div class="row">
                                <div class="col-md-4 mb-3">
                                    <label class="form-label fw-semibold">Branch</label>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="profile.branch" 
                                        :disabled="!isEditing || loading" 
                                        required
                                    >
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label fw-semibold">Current Year (1-4)</label>
                                    <input 
                                        type="number" 
                                        min="1" 
                                        max="4" 
                                        class="form-control" 
                                        v-model.number="profile.year" 
                                        :disabled="!isEditing || loading" 
                                        required
                                    >
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label fw-semibold">Cumulative CGPA</label>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        min="0" 
                                        max="10" 
                                        class="form-control" 
                                        v-model.number="profile.cgpa" 
                                        :disabled="!isEditing || loading" 
                                        required
                                    >
                                </div>
                            </div>

                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Phone Number</label>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="profile.phone" 
                                        :disabled="!isEditing || loading" 
                                        required
                                    >
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Resume PDF Link</label>
                                    <input 
                                        type="url" 
                                        class="form-control" 
                                        placeholder="https://drive.google.com/..." 
                                        v-model="profile.resume_url" 
                                        :disabled="!isEditing || loading"
                                    >
                                </div>
                            </div>

                            <div class="mb-3">
                                <label class="form-label fw-semibold">Skills (Comma separated)</label>
                                <input 
                                    type="text" 
                                    class="form-control" 
                                    placeholder="Python, Flask, JavaScript, SQL" 
                                    v-model="profile.skills" 
                                    :disabled="!isEditing || loading"
                                >
                            </div>

                            <div class="mb-3">
                                <label class="form-label fw-semibold">Experience / Academic Projects Summary</label>
                                <textarea 
                                    class="form-control" 
                                    rows="4" 
                                    placeholder="Summarize your internships, jobs or key software projects..." 
                                    v-model="profile.experience" 
                                    :disabled="!isEditing || loading"
                                ></textarea>
                            </div>

                            <!-- CGPA indicator when not editing -->
                            <div class="p-3 bg-light rounded-3 mb-3 d-flex justify-content-between align-items-center" v-if="!isEditing">
                                <div>
                                    <strong class="text-dark d-block">Academic Rating</strong>
                                    <small class="text-muted">Directly affects job eligibility matching</small>
                                </div>
                                <span :class="getCgpaBadgeClass(profile.cgpa)">
                                    CGPA: {{ profile.cgpa?.toFixed(2) }}
                                </span>
                            </div>

                            <!-- Save button -->
                            <div v-if="isEditing" class="d-flex justify-content-end mt-4">
                                <button type="submit" class="btn btn-success px-4 py-2" :disabled="loading">
                                    <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    <i v-else class="bi bi-save me-2"></i> Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            profile: {
                full_name: '',
                roll_number: '',
                branch: '',
                year: null,
                cgpa: null,
                phone: '',
                skills: '',
                experience: '',
                resume_url: ''
            },
            isEditing: false,
            loading: false,
            success: false,
            error: null
        };
    },
    mounted() {
        this.fetchProfile();
    },
    methods: {
        fetchProfile() {
            this.loading = true;
            axios.get('/api/student/profile', store.getHeaders())
            .then(res => {
                this.profile = res.data;
                this.loading = false;
            })
            .catch(err => {
                this.loading = false;
                this.error = "Failed to load student profile.";
                console.error(err);
            });
        },
        toggleEdit() {
            this.isEditing = !this.isEditing;
            this.success = false;
            this.error = null;
            if (!this.isEditing) {
                this.fetchProfile();
            }
        },
        saveProfile() {
            this.loading = true;
            this.error = null;
            this.success = false;
            
            axios.put('/api/student/profile', this.profile, store.getHeaders())
            .then(res => {
                this.profile = res.data.profile;
                this.isEditing = false;
                this.loading = false;
                this.success = true;
            })
            .catch(err => {
                this.loading = false;
                if (err.response && err.response.data && err.response.data.message) {
                    this.error = err.response.data.message;
                } else {
                    this.error = "Error updating profile details.";
                }
                console.error(err);
            });
        },
        getCgpaBadgeClass(cgpa) {
            if (cgpa >= 8.0) return 'badge bg-success py-2 px-3 fs-5 rounded-pill';
            if (cgpa >= 6.0) return 'badge bg-warning text-dark py-2 px-3 fs-5 rounded-pill';
            return 'badge bg-danger py-2 px-3 fs-5 rounded-pill';
        }
    }
};
