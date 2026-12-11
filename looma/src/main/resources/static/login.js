// ==========================================
// DOM Elements
// ==========================================

// Get the login form
const loginForm = document.getElementById("loginForm");


// ==========================================
// Handle User Login
// ==========================================

loginForm.addEventListener("submit", async function (event) {

    // Prevent the default form submission
    event.preventDefault();

    // Get the user's email and password
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {

        // Send login credentials to the backend
        const response = await fetch("/api/users/login", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "same-origin",

            body: JSON.stringify({
                email: email,
                password: password
            })
        });


        // Redirect to the home page after successful login
        if (response.ok) {
            window.location.href = "home.html";

        } else {

            // Display an error for invalid login credentials
            alert("Invalid email or password");
        }

    } catch (error) {

        // Handle server connection errors
        alert("Unable to connect to the server");
        console.error(error);
    }
});
