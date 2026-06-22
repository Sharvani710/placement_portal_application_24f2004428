const Login = {
    template: `
        <div class="row justify-content-center align-items-center min-vh-75 py-5">
            <div class="col-md-5 col-sm-12">
                <div class="card border-0 shadow-lg rounded-4 overflow-hidden">
                    <div class="card-body p-5">
                        <div class="text-center mb-4">
                            <i class="bi bi-mortarboard text-primary" style="font-size: 3rem;"></i>
                            <h2 class="fw-bold mt-2 font-outfit text-dark">Welcome Back</h2>
                            <p class="text-muted">Sign in to your Placement Portal account</p>
                        </div>
                        
                        <div v-if="error" class="alert alert-danger alert-dismissible fade show" role="alert">
                            <i class="bi bi-exclamation-triangle-fill me-2"></i> {{ error }}
                            <button type="button" class="btn-close" @click="error = null" aria-label="Close"></button>
                        </div>

                        <form @submit.prevent="handleLogin">
                            <div class="form-floating mb-3">
                                <input 
                                    type="text" 
                                    class="form-control" 
                                    id="username" 
                                    placeholder="Username" 
                                    v-model="username" 
                                    required
                                    :disabled="loading"
                                >
                                <label for="username"><i class="bi bi-person me-2"></i>Username</label>
                            </div>
                            
                            <div class="form-floating mb-4">
                                <input 
                                    type="password" 
                                    class="form-control" 
                                    id="password" 
                                    placeholder="Password" 
                                    v-model="password" 
                                    required
                                    :disabled="loading"
                                >
                                <label for="password"><i class="bi bi-lock me-2"></i>Password</label>
                            </div>

                            <button 
                                type="submit" 
                                class="btn btn-primary w-100 py-3 rounded-3 fw-bold mb-3 d-flex align-items-center justify-content-center"
                                :disabled="loading"
                            >
                                <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                <i v-else class="bi bi-box-arrow-in-right me-2"></i>
                                Sign In
                            </button>
                        </form>
                        
                        <div class="text-center mt-4">
                            <p class="text-muted mb-0">Don't have an account?</p>
                            <router-link to="/register" class="fw-bold text-decoration-none text-primary">
                                Create an account here
                            </router-link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            username: '',
            password: '',
            loading: false,
            error: null
        };
    },
    methods: {
        handleLogin() {
            this.loading = true;
            this.error = null;
            
            axios.post('/api/auth/login', {
                username: this.username,
                password: this.password
            })
            .then(response => {
                const data = response.data;
                // Save auth to reactive store
                store.setAuth(data.token, { username: data.username, id: data.user_id }, data.role);
                
                // Redirect user based on role
                if (data.role === 'admin') {
                    this.$router.push('/admin/dashboard');
                } else if (data.role === 'company') {
                    this.$router.push('/company/dashboard');
                } else if (data.role === 'student') {
                    this.$router.push('/student/dashboard');
                } else {
                    this.error = "Invalid role returned from server.";
                    store.clearAuth();
                }
            })
            .catch(err => {
                this.loading = false;
                if (err.response && err.response.data && err.response.data.message) {
                    this.error = err.response.data.message;
                } else {
                    this.error = "Failed to connect to the server. Please try again.";
                }
            });
        }
    }
};
