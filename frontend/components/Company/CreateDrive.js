const CreateDrive = {
    template: `
        <div class="row justify-content-center">
            <div class="col-md-8 col-sm-12">
                <div class="card border-0 shadow rounded-4 overflow-hidden">
                    <div class="card-header bg-dark bg-gradient text-white p-4">
                        <h3 class="fw-bold font-outfit m-0">Post Placement Drive</h3>
                        <small class="text-white-50">Create a recruitment proposal for student applicants</small>
                    </div>

                    <div class="card-body p-4">
                        <!-- Error Banner -->
                        <div v-if="error" class="alert alert-danger" role="alert">
                            <i class="bi bi-exclamation-triangle-fill me-2"></i> {{ error }}
                        </div>
                        
                        <!-- Success Banner -->
                        <div v-if="success" class="alert alert-success" role="alert">
                            <i class="bi bi-check-circle-fill me-2"></i> Drive proposal submitted successfully! Redirecting...
                        </div>

                        <form @submit.prevent="submitDrive" v-if="!success">
                            <!-- Job Info -->
                            <div class="mb-3">
                                <label class="form-label fw-semibold">Job Title</label>
                                <input type="text" class="form-control" placeholder="e.g. Software Engineer Graduate" v-model="form.job_title" required :disabled="loading">
                            </div>
                            
                            <div class="mb-3">
                                <label class="form-label fw-semibold">Job Description</label>
                                <textarea class="form-control" rows="5" placeholder="Detail the roles, responsibilities, requirements..." v-model="form.job_description" required :disabled="loading"></textarea>
                            </div>

                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Salary Package (LPA)</label>
                                    <input type="number" step="0.1" class="form-control" placeholder="e.g. 12.5" v-model.number="form.salary_lpa" required :disabled="loading">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Required Skills (Comma separated)</label>
                                    <input type="text" class="form-control" placeholder="Python, JavaScript, REST APIs, SQL" v-model="form.required_skills" required :disabled="loading">
                                </div>
                            </div>

                            <!-- Eligibility Criteria -->
                            <h5 class="fw-bold mb-3 mt-4 text-secondary border-bottom pb-2">Eligibility Criteria</h5>
                            
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Minimum CGPA (0.0 - 10.0)</label>
                                    <input type="number" step="0.1" min="0" max="10" class="form-control" placeholder="e.g. 7.5" v-model.number="form.min_cgpa" required :disabled="loading">
                                </div>
                            </div>

                            <!-- Checkboxes for Eligible Branches -->
                            <div class="mb-3">
                                <label class="form-label fw-semibold d-block">Eligible Branches</label>
                                <div class="d-flex flex-wrap gap-3">
                                    <div class="form-check" v-for="branch in branches" :key="branch">
                                        <input 
                                            class="form-check-input" 
                                            type="checkbox" 
                                            :id="'branch-' + branch" 
                                            :value="branch"
                                            v-model="selectedBranches"
                                            :disabled="loading"
                                        >
                                        <label class="form-check-label" :for="'branch-' + branch">
                                            {{ branch }}
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <!-- Checkboxes for Eligible Years -->
                            <div class="mb-3">
                                <label class="form-label fw-semibold d-block">Eligible Years</label>
                                <div class="d-flex flex-wrap gap-4">
                                    <div class="form-check" v-for="year in years" :key="year">
                                        <input 
                                            class="form-check-input" 
                                            type="checkbox" 
                                            :id="'year-' + year" 
                                            :value="year.toString()"
                                            v-model="selectedYears"
                                            :disabled="loading"
                                        >
                                        <label class="form-check-label" :for="'year-' + year">
                                            Year {{ year }}
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <!-- Deadlines -->
                            <h5 class="fw-bold mb-3 mt-4 text-secondary border-bottom pb-2">Important Dates</h5>
                            
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Application Deadline</label>
                                    <input type="datetime-local" class="form-control" v-model="form.application_deadline" required :disabled="loading">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label fw-semibold">Interview Date (Optional)</label>
                                    <input type="datetime-local" class="form-control" v-model="form.interview_date" :disabled="loading">
                                </div>
                            </div>

                            <!-- Actions -->
                            <div class="d-flex justify-content-end mt-4">
                                <button type="submit" class="btn btn-primary px-5 py-3 rounded-3 fw-bold" :disabled="loading">
                                    <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    <i v-else class="bi bi-send me-2"></i> Submit Proposal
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
            form: {
                job_title: '',
                job_description: '',
                required_skills: '',
                min_cgpa: null,
                eligible_branches: '',
                eligible_years: '',
                salary_lpa: null,
                application_deadline: '',
                interview_date: ''
            },
            branches: ['CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE', 'Other'],
            years: [1, 2, 3, 4],
            selectedBranches: [],
            selectedYears: [],
            loading: false,
            success: false,
            error: null
        };
    },
    methods: {
        submitDrive() {
            this.loading = true;
            this.error = null;
            this.success = false;

            if (this.selectedBranches.length === 0) {
                this.error = "Please select at least one eligible branch.";
                this.loading = false;
                return;
            }
            if (this.selectedYears.length === 0) {
                this.error = "Please select at least one eligible year.";
                this.loading = false;
                return;
            }

            // Convert arrays to comma separated strings
            this.form.eligible_branches = this.selectedBranches.join(',');
            this.form.eligible_years = this.selectedYears.join(',');

            axios.post('/api/company/drives', this.form, store.getHeaders())
            .then(() => {
                this.success = true;
                this.loading = false;
                setTimeout(() => {
                    this.$router.push('/company/drives');
                }, 1500);
            })
            .catch(err => {
                this.loading = false;
                if (err.response && err.response.data && err.response.data.message) {
                    this.error = err.response.data.message;
                } else {
                    this.error = "Error submitting placement drive proposal.";
                }
                console.error(err);
            });
        }
    }
};
