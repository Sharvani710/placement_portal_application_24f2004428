const CompanyProfile = {
    template: `
        <div class="row justify-content-center">
            <div class="col-md-8 col-sm-12">
                <div class="card border-0 shadow rounded-4 overflow-hidden">
                    <div class="card-header bg-dark bg-gradient text-white p-4 d-flex justify-content-between align-items-center">
                        <div>
                            <h3 class="fw-bold font-outfit m-0">Company Profile</h3>
                            <small class="text-white-50">Manage your organization's recruiting details</small>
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

                        <!-- Form -->
                        <form @submit.prevent="saveProfile">
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Company Name</label>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="profile.company_name" 
                                        :disabled="!isEditing || loading" 
                                        required
                                    >
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Industry Sector</label>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="profile.industry" 
                                        :disabled="!isEditing || loading" 
                                        required
                                    >
                                </div>
                            </div>

                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">HQ Location</label>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="profile.location" 
                                        :disabled="!isEditing || loading" 
                                        required
                                    >
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Corporate Website</label>
                                    <input 
                                        type="url" 
                                        class="form-control" 
                                        v-model="profile.website" 
                                        :disabled="!isEditing || loading"
                                    >
                                </div>
                            </div>

                            <h5 class="fw-bold mb-3 mt-4 text-secondary border-bottom pb-2">HR Contact Details</h5>
                            
                            <div class="row">
                                <div class="col-md-4 mb-3">
                                    <label class="form-label fw-semibold">HR Contact Person</label>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="profile.hr_contact" 
                                        :disabled="!isEditing || loading" 
                                        required
                                    >
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label fw-semibold">HR Email Address</label>
                                    <input 
                                        type="email" 
                                        class="form-control" 
                                        v-model="profile.hr_email" 
                                        :disabled="!isEditing || loading" 
                                        required
                                    >
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label fw-semibold">HR Phone Number</label>
                                    <input 
                                        type="text" 
                                        class="form-control" 
                                        v-model="profile.hr_phone" 
                                        :disabled="!isEditing || loading" 
                                        required
                                    >
                                </div>
                            </div>

                            <div class="mb-3 mt-3">
                                <label class="form-label fw-semibold">Company Profile / Description</label>
                                <textarea 
                                    class="form-control" 
                                    rows="4" 
                                    v-model="profile.description" 
                                    :disabled="!isEditing || loading"
                                ></textarea>
                            </div>

                            <!-- Save Button -->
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
                company_name: '',
                industry: '',
                location: '',
                website: '',
                hr_contact: '',
                hr_email: '',
                hr_phone: '',
                description: ''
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
            axios.get('/api/company/profile', store.getHeaders())
            .then(res => {
                this.profile = res.data;
                this.loading = false;
            })
            .catch(err => {
                this.loading = false;
                this.error = "Failed to load company profile.";
                console.error(err);
            });
        },
        toggleEdit() {
            this.isEditing = !this.isEditing;
            this.success = false;
            this.error = null;
            if (!this.isEditing) {
                this.fetchProfile(); // Reset fields to backend state
            }
        },
        saveProfile() {
            this.loading = true;
            this.error = null;
            this.success = false;
            
            axios.put('/api/company/profile', this.profile, store.getHeaders())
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
        }
    }
};
