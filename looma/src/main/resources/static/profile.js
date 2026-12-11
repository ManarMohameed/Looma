// ==========================================
// DOM Elements
// ==========================================

// Profile Messages and Content
const loadingMessage = document.getElementById("loadingMessage");
const errorMessage = document.getElementById("errorMessage");
const profileContent = document.getElementById("profileContent");

// Profile Statistics
const profileItemsCount = document.getElementById("profileItemsCount");
const profileOutfitsCount = document.getElementById("profileOutfitsCount");

// User Information
const profileUsername = document.getElementById("profileUsername");
const profileEmail = document.getElementById("profileEmail");

// Profile Actions
const logoutBtn = document.getElementById("logoutBtn");

// Avatar Elements
const avatarImage = document.getElementById("avatarImage");
const avatarFallback = document.getElementById("avatarFallback");
const avatarInput = document.getElementById("avatarInput");


// ==========================================
// Avatar Storage
// ==========================================

// Default storage key for guest users
let currentUserKey = "looma_avatar_guest";


// ==========================================
// Display User Avatar
// ==========================================

function renderAvatar(savedImageData) {

    // Display the saved avatar if available
    if (savedImageData && avatarImage) {
        avatarImage.src = savedImageData;
        avatarImage.hidden = false;

        if (avatarFallback) {
            avatarFallback.hidden = true;
        }

    } else if (avatarImage) {

        // Show the default avatar when no image is saved
        avatarImage.removeAttribute("src");
        avatarImage.hidden = true;

        if (avatarFallback) {
            avatarFallback.hidden = false;
        }
    }
}


// ==========================================
// Load Profile Information
// ==========================================

async function loadProfile() {
    try {

        // Fetch the currently logged-in user
        const response = await fetch("/api/users/me", {
            method: "GET",
            credentials: "include"
        });

        // Redirect to login if the user is not authenticated
        if (response.status === 401) {
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to load profile");
        }

        const user = await response.json();


        // Fetch wardrobe items and saved outfits simultaneously
        const [itemsResponse, outfitsResponse] = await Promise.all([
            fetch("/api/items", {
                credentials: "include"
            }),

            fetch("/api/outfits", {
                credentials: "include"
            })
        ]);


        // Update wardrobe items count
        if (itemsResponse.ok) {
            const items = await itemsResponse.json();
            profileItemsCount.textContent = items.length;
        }

        // Update saved outfits count
        if (outfitsResponse.ok) {
            const outfits = await outfitsResponse.json();
            profileOutfitsCount.textContent = outfits.length;
        }


        // Display user information
        profileUsername.textContent = user.username || "-";
        profileEmail.textContent = user.email || "-";


        // Load the avatar saved for this specific user
        currentUserKey = `looma_avatar_${user.userId ?? user.username ?? "default"}`;

        const savedAvatar = localStorage.getItem(currentUserKey);
        renderAvatar(savedAvatar);


        // Show the profile after loading is complete
        loadingMessage.hidden = true;
        errorMessage.hidden = true;
        profileContent.hidden = false;

    } catch (err) {

        // Display an error message if loading fails
        loadingMessage.hidden = true;
        errorMessage.hidden = false;
    }
}


// ==========================================
// Handle Avatar Upload
// ==========================================

function handleAvatarChange(event) {

    // Get the selected image file
    const file = event.target.files && event.target.files[0];

    if (!file) {
        return;
    }

    // Read the selected image
    const reader = new FileReader();

    reader.onload = () => {
        const imageDataUrl = reader.result;

        // Save the avatar locally for the current user
        localStorage.setItem(currentUserKey, imageDataUrl);

        // Update the displayed avatar
        renderAvatar(imageDataUrl);
    };

    reader.readAsDataURL(file);
}


// ==========================================
// Handle User Logout
// ==========================================

async function handleLogout() {
    try {

        // Send logout request to the server
        const response = await fetch("/api/users/logout", {
            method: "POST",
            credentials: "include"
        });

        if (!response.ok && response.status !== 204) {
            throw new Error("Logout failed");
        }

        // Redirect to login after successful logout
        window.location.href = "login.html";

    } catch (err) {

        // Display an error if logout fails
        errorMessage.textContent = "Could not log out. Please try again.";
        errorMessage.hidden = false;
    }
}


// ==========================================
// Event Listeners
// ==========================================

// Listen for avatar image selection
if (avatarInput) {
    avatarInput.addEventListener("change", handleAvatarChange);
}

// Listen for logout button click
if (logoutBtn) {
    logoutBtn.addEventListener("click", handleLogout);
}


// ==========================================
// Initialize Profile Page
// ==========================================

// Load profile data when the page is ready
document.addEventListener("DOMContentLoaded", loadProfile);
