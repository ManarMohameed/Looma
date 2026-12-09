const welcomeTitle = document.getElementById("welcomeTitle");
const itemsCountEl = document.getElementById("itemsCount");
const outfitsCountEl = document.getElementById("outfitsCount");
const recentItemsGrid = document.getElementById("recentItemsGrid");
const savedOutfitsPreview = document.getElementById("savedOutfitsPreview");
const homeAvatarImg = document.getElementById("homeAvatarImg");
const homeAvatarFallback = document.getElementById("homeAvatarFallback");

function renderHomeAvatar(savedImageData) {
  if (!homeAvatarImg || !homeAvatarFallback) return;

  if (savedImageData) {
    homeAvatarImg.src = savedImageData;
    homeAvatarImg.hidden = false;
    homeAvatarFallback.hidden = true;
  } else {
    homeAvatarImg.removeAttribute("src");
    homeAvatarImg.hidden = true;
    homeAvatarFallback.hidden = false;
  }
}

async function loadCurrentUser() {
  const response = await fetch("/api/users/me", {
    credentials: "include"
  });

  if (response.status === 401 || !response.ok) {
    window.location.href = "login.html";
    return null;
  }

  const user = await response.json();
  if (welcomeTitle && user.username) {
    welcomeTitle.textContent = `Welcome back, ${user.username}!`;
  }

  const avatarKey = `looma_avatar_${user.userId ?? user.username ?? "default"}`;
  const savedAvatar = localStorage.getItem(avatarKey);
  renderHomeAvatar(savedAvatar);

  return user;
}

function renderRecentItems(items) {
  if (!recentItemsGrid) return;

  if (!Array.isArray(items) || items.length === 0) {
    recentItemsGrid.innerHTML = `<p class="empty-hint">No items added yet.</p>`;
    return;
  }

  // اخر قطع انضافت
  const latestThree = [...items].reverse().slice(0, 3);

  recentItemsGrid.innerHTML = latestThree
    .map((item) => {
      const safeName = item.itemName || item.category || "Item";
      const imgHtml = item.imageUrl
        ? `<img src="${item.imageUrl}" alt="${safeName}">`
        : `<div class="recent-item-placeholder">${item.category || "Item"}</div>`;

      return `
        <a href="edit-item.html?id=${item.itemId}" class="recent-item-card" style="text-decoration:none;">
          ${imgHtml}
          <p class="recent-item-name">${safeName}</p>
        </a>
      `;
    })
    .join("");
}

function renderSavedOutfits(outfits) {
  if (!savedOutfitsPreview) return;

  if (!Array.isArray(outfits) || outfits.length === 0) {
    savedOutfitsPreview.innerHTML = `<p class="empty-hint">No saved outfits yet.</p>`;
    return;
  }

  // اخر اوتفت
  const latestOutfit = outfits[outfits.length - 1];
  const outfitName = latestOutfit.outfitName || "Saved Outfit";

  savedOutfitsPreview.innerHTML = `
    <a href="planner.html" class="saved-outfit-card" style="text-decoration:none;">
      <div>
        <p class="saved-outfit-title">${outfitName}</p>
        <p class="saved-outfit-meta">Tap to open in Planner</p>
      </div>
      <span class="see-all-link">Open &gt;</span>
    </a>
  `;
}

async function loadHomeDashboard() {
  try {
    const user = await loadCurrentUser();
    if (!user) return;

    const [itemsRes, outfitsRes] = await Promise.all([
      fetch("/api/items", { credentials: "include" }),
      fetch("/api/outfits", { credentials: "include" })
    ]);

    if (itemsRes.ok) {
      const items = await itemsRes.json();
      if (itemsCountEl) {
        itemsCountEl.textContent = Array.isArray(items) ? items.length : 0;
      }
      renderRecentItems(items);
    }

    if (outfitsRes.ok) {
      const outfits = await outfitsRes.json();
      if (outfitsCountEl) {
        outfitsCountEl.textContent = Array.isArray(outfits) ? outfits.length : 0;
      }
      renderSavedOutfits(outfits);
    }
  } catch (err) {
    console.error("Failed to load home dashboard:", err);
  }
}

document.addEventListener("DOMContentLoaded", loadHomeDashboard);