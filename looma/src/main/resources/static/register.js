/* =====================================================
   1. Register Form
   الحصول على نموذج إنشاء الحساب
===================================================== */

const registerForm = document.getElementById("registerForm");


/* =====================================================
   2. Handle Registration Submission
   التعامل مع إرسال نموذج التسجيل
===================================================== */

registerForm.addEventListener("submit", async function(event) {
    // Prevent the default form submission
    event.preventDefault();

    // Get and prepare the user's registration information
    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
        // Send registration data to the backend
        const response = await fetch("/api/users/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                email: email,
                password: password
            })
        });

        // Handle successful registration
        if (response.ok) {
            alert("Account created successfully!");
            window.location.href = "login.html";

        } else {
            // Display the error returned by the server
            const error = await response.json();
            alert(error.message || "Unable to create account.");
        }

    } catch (error) {
        // Handle connection or network errors
        alert("Unable to connect to the server.");
        console.error("Registration error:", error);
    }
});
