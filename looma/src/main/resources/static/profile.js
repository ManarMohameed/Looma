const loadingMessage = document.getElementById("loadingMessage");
const errorMessage = document.getElementById("errorMessage");
const profileContent = document.getElementById("profileContent");

const profileUsername = document.getElementById("profileUsername");
const profileEmail = document.getElementById("profileEmail");
const logoutBtn = document.getElementById("logoutBtn");

const avatarImage = document.getElementById("avatarImage");
const avatarFallback = document.getElementById("avatarFallback");
const avatarInput = document.getElementById("avatarInput");

let currentUserKey = "looma_avatar_guest";

function renderAvatar(savedImageData) {
  if (savedImageData && avatarImage) {
    avatarImage.src = savedImageData;
    avatarImage.hidden = false;
    if (avatarFallback) avatarFallback.hidden = true;
  } else if (avatarImage) {
    avatarImage.removeAttribute("src");
    avatarImage.hidden = true;
    if (avatarFallback) avatarFallback.hidden = false;
  }
}

async function loadProfile() {
  try {
    const response = await fetch("/api/users/me", {
      method: "GET",
      credentials: "include"
    });

    if (response.status === 401) {
      window.location.href = "login.html";
      return;
    }

    if (!response.ok) {
      throw new Error("Failed to load profile");
    }

    const user = await response.json();

    profileUsername.textContent = user.username || "-";
    profileEmail.textContent = user.email || "-";

    currentUserKey = `looma_avatar_${user.userId ?? user.username ?? "default"}`;
    const savedAvatar = localStorage.getItem(currentUserKey);
    renderAvatar(savedAvatar);

    loadingMessage.hidden = true;
    errorMessage.hidden = true;
    profileContent.hidden = false;
  } catch (err) {
    loadingMessage.hidden = true;
    errorMessage.hidden = false;
  }
}

function handleAvatarChange(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const imageDataUrl = reader.result;
    localStorage.setItem(currentUserKey, imageDataUrl);
    renderAvatar(imageDataUrl);
  };
  reader.readAsDataURL(file);
}

async function handleLogout() {
  try {
    const response = await fetch("/api/users/logout", {
      method: "POST",
      credentials: "include"
    });

    if (!response.ok && response.status !== 204) {
      throw new Error("Logout failed");
    }

    window.location.href = "login.html";
  } catch (err) {
    errorMessage.textContent = "Could not log out. Please try again.";
    errorMessage.hidden = false;
  }
}

if (avatarInput) {
  avatarInput.addEventListener("change", handleAvatarChange);
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", handleLogout);
}

document.addEventListener("DOMContentLoaded", loadProfile);