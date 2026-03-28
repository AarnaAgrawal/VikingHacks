(function () {
    const STORAGE_KEY = "starscholars-demo-login";
    const DEMO_EMAIL = "demo@starscholars.com";
    const DEMO_PASSWORD = "password123";

    function saveSession() {
        window.localStorage.setItem(STORAGE_KEY, DEMO_EMAIL);
    }

    function clearSession() {
        window.localStorage.removeItem(STORAGE_KEY);
    }

    function readSession() {
        return window.localStorage.getItem(STORAGE_KEY);
    }

    function onLoginPage() {
        const form = document.getElementById("login-form");
        if (!form) {
            return;
        }

        const feedback = document.getElementById("login-feedback");

        form.addEventListener("submit", function (event) {
            event.preventDefault();

            const email = document.getElementById("email").value.trim().toLowerCase();
            const password = document.getElementById("password").value;

            if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
                saveSession();
                feedback.textContent = "Login successful. Opening dashboard...";
                feedback.className = "form-feedback is-success";
                window.setTimeout(function () {
                    window.location.href = "dashboard.html";
                }, 350);
                return;
            }

            feedback.textContent = "Use demo@starscholars.com and password123";
            feedback.className = "form-feedback is-error";
        });
    }

    function onDashboardPage() {
        const user = document.getElementById("dashboard-user");
        if (!user) {
            return;
        }

        const session = readSession();
        if (session !== DEMO_EMAIL) {
            window.location.href = "login.html";
            return;
        }

        user.textContent = "Demo Student";

        const emailLine = document.getElementById("student-email");
        if (emailLine) {
            emailLine.textContent = DEMO_EMAIL;
        }

        const logoutButton = document.getElementById("logout-button");
        if (logoutButton) {
            logoutButton.addEventListener("click", function () {
                clearSession();
                window.location.href = "login.html";
            });
        }
    }

    onLoginPage();
    onDashboardPage();
})();
