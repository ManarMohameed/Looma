const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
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

        if (response.ok) {
            alert("Account created successfully!");
            window.location.href = "login.html";
        } else {
            const error = await response.json();
            alert(error.message || "Unable to create account.");
        }

    } catch (error) {
        alert("Unable to connect to the server.");
        console.error(error);
    }
});