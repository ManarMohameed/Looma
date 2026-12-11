// ========================================
// API Configuration
// ========================================

// The frontend is served by the backend (localhost:8080).
// An empty base URL means API requests use the current server.
const API_BASE = "";

// The logged-in user is identified through the server session.
// No user ID needs to be stored on the frontend.
const CURRENT_USER_ID = null;


// ========================================
// Shared API Request Function
// ========================================

async function apiRequest(path, options = {}) {
    let response;

    try {

        // Send the request using the current login session
        response = await fetch(
            API_BASE + path,
            Object.assign(
                { credentials: "same-origin" },
                options
            )
        );

    } catch (error) {

        // Handle connection errors
        throw new Error("Cannot reach the server. Is the backend running?");
    }


    // Redirect to login if the session has expired
    if (response.status === 401) {
        window.location.href = "login.html";
        throw new Error("Please log in first");
    }


    // Return null when the server responds with No Content
    if (response.status === 204) {
        return null;
    }


    // Read the response data as JSON
    let data = null;

    try {
        data = await response.json();
    } catch (error) {
        data = null;
    }


    // Handle unsuccessful responses
    if (!response.ok) {
        const message =
            data && data.message
                ? data.message
                : "Something went wrong";

        throw new Error(message);
    }

    return data;
}


// ========================================
// Image URL Helper
// ========================================

function imageSrc(imageUrl) {

    // Return the complete image URL if one exists
    return imageUrl ? API_BASE + imageUrl : null;
}
