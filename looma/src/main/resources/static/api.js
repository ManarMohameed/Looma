// Shared helpers for talking to the Looma backend.
// The pages are served by the backend itself (localhost:8080) and the user comes from the login session.
const API_BASE = "";

// Not used any more: the logged-in user is known by the server from the session
const CURRENT_USER_ID = null;

async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(API_BASE + path, Object.assign({ credentials: "same-origin" }, options));
  } catch (error) {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  if (response.status === 401) {
    window.location.href = "login.html";
    throw new Error("Please log in first");
  }

  if (response.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }

  if (!response.ok) {
    const message = data && data.message ? data.message : "Something went wrong";
    throw new Error(message);
  }
  return data;
}

function imageSrc(imageUrl) {
  return imageUrl ? API_BASE + imageUrl : null;
}