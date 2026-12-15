
const client = window.supabaseClient;

// ---------- DASHBOARD ROUTES ----------

function getDashboard(role) {
    if (role === "restaurant") {
        return "./pages/restaurant-dashboard.html";
    }

    if (role === "ngo") {
        return "./pages/ngo-dashboard.html";
    }

    return null;
}


// ---------- REGISTRATION ----------

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = document.getElementById("registerButton");
        const message = document.getElementById("message");

        const fullName = document.getElementById("fullName").value.trim();
        const organization = document.getElementById("organization").value.trim();
        const role = document.getElementById("role").value;
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        if (!client) {
            message.textContent = "Supabase connection is unavailable.";
            return;
        }

        if (!["restaurant", "ngo"].includes(role)) {
            message.textContent = "Please select a valid account type.";
            return;
        }

        button.disabled = true;
        button.textContent = "Creating account...";
        message.textContent = "";

        try {
            const { data, error } = await client.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: window.location.origin + "/login.html",
                    data: {
                        full_name: fullName,
                        organization_name: organization,
                        role: role
                    }
                }
            });

            if (error) throw error;

            if (data.session) {
                message.textContent = "Account created successfully! Redirecting...";

                const dashboard = getDashboard(role);

                setTimeout(() => {
                    window.location.href = dashboard;
                }, 1000);

            } else {
                message.textContent =
                    "Account created! Please verify your email if requested, then log in.";
            }

        } catch (error) {
            message.textContent = "Registration failed: " + error.message;
        } finally {
            button.disabled = false;
            button.textContent = "Create Account";
        }
    });
}


// ---------- LOGIN ----------

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = document.getElementById("loginButton");
        const message = document.getElementById("message");

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        if (!client) {
            message.textContent = "Supabase connection is unavailable.";
            return;
        }

        button.disabled = true;
        button.textContent = "Logging in...";
        message.textContent = "";

        try {
            // Authenticate user
            const { data, error } = await client.auth.signInWithPassword({
                email,
                password
            });

            if (error) throw error;

            // Fetch user profile and role
            const { data: profile, error: profileError } = await client
                .from("profiles")
                .select("data")
                .eq("id", data.user.id)
                .maybeSingle();

            if (profileError) throw profileError;

            if (!profile) {
                await client.auth.signOut();
                throw new Error("Your account profile was not found.");
            }

            const role = profile.data?.role;

            // Only restaurant and NGO accounts are supported
            const dashboard = getDashboard(role);

            if (!dashboard) {
                await client.auth.signOut();
                throw new Error("Invalid account type. Please register as a restaurant or NGO.");
            }

            message.textContent = "Login successful! Opening your dashboard...";

            window.location.href = dashboard;

        } catch (error) {
            message.textContent = "Login failed: " + error.message;
        } finally {
            button.disabled = false;
            button.textContent = "Login";
        }
    });
}
