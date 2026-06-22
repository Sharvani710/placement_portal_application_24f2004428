const Register = {
    template: `
        <div class="row justify-content-center py-5">
            <div class="col-md-8 col-sm-12">
                <div class="card border-0 shadow-lg rounded-4 overflow-hidden">
                    <div class="card-body p-5">
                        <div class="text-center mb-4">
                            <i class="bi bi-person-plus text-primary" style="font-size: 3rem;"></i>
                            <h2 class="fw-bold mt-2 font-outfit text-dark">Register Account</h2>
                            <p class="text-muted">Create your Placement Portal account as Student or Company</p>
                        </div>
                        
                        <div v-if="error" class="alert alert-danger alert-dismissible fade show" role="alert">
                            <i class="bi bi-exclamation-triangle-fill me-2"></i> {{ error }}
                            <button type="button" class="btn-close" @click="error = null" aria-label="Close"></button>
                        </div>
                        
                        <div v-if="success" class="alert alert-success" role="alert">
                            <i class="bi bi-check-circle-fill me-2"></i> Registration successful! Redirecting to login...
                        </div>

                        <form @submit.prevent="handleRegister" v-if="!success">
                            <h5 class="fw-bold mb-3 text-secondary border-bottom pb-2">1. Basic Account Info</h5>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Username</label>
                                    <input type="text" class="form-control" v-model="form.username" required :disabled="loading">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Email Address</label>
                                    <input type="email" class="form-control" v-model="form.email" required :disabled="loading">
                                </div>
                            </div>
                            
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Password</label>
                                    <input type="password" class="form-control" v-model="form.password" required :disabled="loading">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Confirm Password</label>
                                    <input type="password" class="form-control" v-model="form.confirm_password" required :disabled="loading">
                                </div>
                            </div>

                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Full Name / HR Name</label>
                                    <input type="text" class="form-control" v-model="form.full_name" required :disabled="loading">
                                </div>
                                <div class="col-md-6 mb-4">
                                    <label class="form-label fw-semibold">I want to register as</label>
                                    <select class="form-select" v-model="form.role" required :disabled="loading">
                                        <option value="" disabled>Select User Role</option>
                                        <option value="student">Student</option>
                                        <option value="company">Company Recruiter</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Conditional Fields for Student -->
                            <div v-if="form.role === 'student'" class="mt-2 animate-fade-in">
                                <h5 class="fw-bold mb-3 text-secondary border-bottom pb-2">2. Student Profile Details</h5>
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label fw-semibold">Roll Number</label>
                                        <input type="text" class="form-control" placeholder="e.g. 24F001" v-model="form.roll_number" required :disabled="loading">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label fw-semibold">Branch</label>
                                        <input type="text" class="form-control" placeholder="e.g. CSE, ECE, ME" v-model="form.branch" required :disabled="loading">
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label fw-semibold">Current Year (1-4)</label>
                                        <input type="number" class="form-control" min="1" max="4" v-model.number="form.year" required :disabled="loading">
                                    </div>
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label fw-semibold">CGPA (0.0 - 10.0)</label>
                                        <input type="number" step="0.01" min="0" max="10" class="form-control" placeholder="e.g. 8.5" v-model.number="form.cgpa" required :disabled="loading">
                                    </div>
                                    <div class="col-md-4 mb-3">
                                        <label class="form-label fw-semibold">Phone Number</label>
                                        <input type="text" class="form-control" v-model="form.phone" required :disabled="loading">
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label fw-semibold">Skills (Comma separated)</label>
                                    <input type="text" class="form-control" placeholder="Python, Flask, JavaScript, SQL" v-model="form.skills" :disabled="loading">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label fw-semibold">Experience / Projects Summary</label>
                                    <textarea class="form-control" rows="3" placeholder="Briefly describe your projects or past experience..." v-model="form.experience" :disabled="loading"></textarea>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label fw-semibold">Resume URL</label>
                                    <input type="url" class="form-control" placeholder="https://drive.google.com/... (link to your PDF resume)" v-model="form.resume_url" :disabled="loading">
                                </div>
                            </div>

                            <!-- Conditional Fields for Company -->
                            <div v-if="form.role === 'company'" class="mt-2 animate-fade-in">
                                <h5 class="fw-bold mb-3 text-secondary border-bottom pb-2">2. Company Profile Details</h5>
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label fw-semibold">Company Name</label>
                                        <input type="text" class="form-control" placeholder="e.g. TechCorp Solutions" v-model="form.company_name" required :disabled="loading">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label fw-semibold">Industry / Domain</label>
                                        <input type="text" class="form-control" placeholder="e.g. Software, Finance, Healthcare" v-model="form.industry" required :disabled="loading">
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label fw-semibold">Office Location</label>
                                        <input type="text" class="form-control" placeholder="e.g. Bangalore, IN" v-model="form.location" required :disabled="loading">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label fw-semibold">Company Website</label>
                                        <input type="url" class="form-control" placeholder="https://example.com" v-model="form.website" :disabled="loading">
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label fw-semibold">HR Contact Person</label>
                                        <input type="text" class="form-control" v-model="form.hr_contact" required :disabled="loading">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label fw-semibold">HR Phone Number</label>
                                        <input type="text" class="form-control" v-model="form.hr_phone" required :disabled="loading">
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label fw-semibold">Company Description</label>
                                    <textarea class="form-control" rows="3" placeholder="Brief info about your organization..." v-model="form.description" :disabled="loading"></textarea>
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                class="btn btn-primary w-100 py-3 rounded-3 fw-bold mt-4 d-flex align-items-center justify-content-center"
                                :disabled="loading"
                            >
                                <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                <i v-else class="bi bi-check-circle me-2"></i>
                                Register Account
                            </button>
                        </form>
                        
                        <div class="text-center mt-4">
                            <p class="text-muted mb-0">Already have an account?</p>
                            <router-link to="/login" class="fw-bold text-decoration-none text-primary">
                                Login here
                            </router-link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            form: {
                username: '',
                email: '',
                password: '',
                confirm_password: '',
                role: '',
                full_name: '',
                // Student fields
                roll_number: '',
                branch: '',
                year: null,
                cgpa: null,
                phone: '',
                skills: '',
                experience: '',
                resume_url: '',
                // Company fields
                company_name: '',
                industry: '',
                location: '',
                website: '',
                hr_contact: '',
                hr_phone: '',
                description: ''
            },
            loading: false,
            error: null,
            success: false
        };
    },
    methods: {
        handleRegister() {
            this.loading = true;
            this.error = null;
            
            if (this.form.password !== this.form.confirm_password) {
                this.error = "Passwords do not match!";
                this.loading = false;
                return;
            }

            axios.post('/api/auth/register', this.form)
            .then(() => {
                this.success = true;
                this.loading = false;
                setTimeout(() => {
                    this.$router.push('/login');
                }, 2000);
            })
            .catch(err => {
                this.loading = false;
                if (err.response && err.response.data && err.response.data.message) {
                    this.error = err.response.data.message;
                } else {
                    this.error = "Registration failed. Please review values and try again.";
                }
            });
        }
    }
};
