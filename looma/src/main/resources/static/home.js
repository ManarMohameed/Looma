// ==========================================
// DOM Elements
// ==========================================

// Home Page Elements
const welcomeTitle = document.getElementById("welcomeTitle");
const itemsCountEl = document.getElementById("itemsCount");
const outfitsCountEl = document.getElementById("outfitsCount");

// Dashboard Sections
const recentItemsGrid = document.getElementById("recentItemsGrid");
const savedOutfitsPreview = document.getElementById("savedOutfitsPreview");

// Profile Avatar Elements
const homeAvatarImg = document.getElementById("homeAvatarImg");
const homeAvatarFallback = document.getElementById("homeAvatarFallback");

// Currently edited schedule ID
let editingScheduleId = null;


// ==========================================
// Home Avatar
// ==========================================

// Display the user's saved profile picture
function renderHomeAvatar(savedImageData) {
    if (!homeAvatarImg || !homeAvatarFallback) {
        return;
    }

    if (savedImageData) {
        homeAvatarImg.src = savedImageData;
        homeAvatarImg.hidden = false;
        homeAvatarImg.removeAttribute("hidden");

        homeAvatarFallback.hidden = true;
        homeAvatarFallback.setAttribute("hidden", "");
    } else {
        homeAvatarImg.removeAttribute("src");
        homeAvatarImg.hidden = true;
        homeAvatarImg.setAttribute("hidden", "");

        homeAvatarFallback.hidden = false;
        homeAvatarFallback.removeAttribute("hidden");
    }
}


// ==========================================
// Load Current User
// ==========================================

// Fetch the logged-in user's information
async function loadCurrentUser() {
    const response = await fetch("/api/users/me", {
        credentials: "include"
    });

    // Redirect to login if the user is not authenticated
    if (response.status === 401 || !response.ok) {
        window.location.href = "login.html";
        return null;
    }

    const user = await response.json();

    // Display a personalized welcome message
    if (welcomeTitle && user.username) {
        welcomeTitle.textContent = `Welcome back, ${user.username}!`;
    }

    // Load the avatar saved for this specific user
    const avatarKey =
        `looma_avatar_${user.userId ?? user.username ?? "default"}`;

    const savedAvatar = localStorage.getItem(avatarKey);

    renderHomeAvatar(savedAvatar);

    return user;
}


// ==========================================
// Recent Wardrobe Items
// ==========================================

// Display the three most recently added wardrobe items
function renderRecentItems(items) {
    if (!recentItemsGrid) {
        return;
    }

    // Display an empty message if there are no items
    if (!Array.isArray(items) || items.length === 0) {
        recentItemsGrid.innerHTML =
            `<p class="empty-hint">No items added yet.</p>`;

        return;
    }

    // Get the latest three items
    const latestThree = [...items].reverse().slice(0, 3);

    // Create a card for each recent item
    recentItemsGrid.innerHTML = latestThree
        .map((item) => {
            const safeName = item.itemName || item.category || "Item";

            // Display the item image or a placeholder
            const imgHtml = item.imageUrl
                ? `<img src="${item.imageUrl}" alt="${safeName}">`
                : `<div class="recent-item-placeholder">${item.category || "Item"}</div>`;

            return `
                <a
                    href="edit-item.html?id=${item.itemId}"
                    class="recent-item-card"
                    style="text-decoration:none;"
                >
                    ${imgHtml}
                    <p class="recent-item-name">${safeName}</p>
                </a>
            `;
        })
        .join("");
}


// ==========================================
// Saved Outfit Previews
// ==========================================

// Display saved outfits with their canvas layouts
function renderSavedOutfits(outfits) {
    if (!savedOutfitsPreview) {
        return;
    }

    // Display an empty message if there are no saved outfits
    if (!Array.isArray(outfits) || outfits.length === 0) {
        savedOutfitsPreview.innerHTML =
            `<p class="empty-hint">No saved outfits yet.</p>`;

        return;
    }

    // Create a preview card for each outfit
    savedOutfitsPreview.innerHTML = outfits
        .map(function (outfit) {
            const items = outfit.items || [];

            // Create the outfit pieces using their saved positions
            const pieces = items
                .map(function (item) {
                    const src = imageSrc(item.imageUrl);

                    if (!src) {
                        return "";
                    }

                    return `
                        <img
                            src="${src}"
                            alt="${item.itemName || "Outfit item"}"
                            style="
                                position: absolute;
                                left: ${Number(item.positionX ?? 0)}%;
                                top: ${Number(item.positionY ?? 0)}%;
                                width: ${Number(item.width ?? 40)}%;
                                height: ${Number(item.height ?? 40)}%;
                                z-index: ${Number(item.zIndex ?? 1)};
                                object-fit: contain;
                            "
                        >
                    `;
                })
                .join("");

            return `
                <a
                    href="my-outfits.html?outfitId=${outfit.outfitId}"
                    class="saved-outfit-card"
                    style="text-decoration:none;"
                >

                    <div class="outfit-composition">
                        ${pieces}
                    </div>

                    <div>
                        <p class="saved-outfit-title">
                            ${outfit.outfitName || "Saved Outfit"}
                        </p>

                        <p class="saved-outfit-meta">
                            ${items.length} items
                        </p>
                    </div>

                </a>
            `;
        })
        .join("");
}


// ==========================================
// Schedule Outfit Options
// ==========================================

// Fill the schedule dropdown with saved outfits
function loadScheduleOutfitOptions(outfits) {
    const select = document.getElementById("scheduleOutfit");

    if (!select) {
        return;
    }

    // Add the default dropdown option
    select.innerHTML = '<option value="">Select an outfit</option>';

    // Add each saved outfit as an option
    outfits.forEach(function (outfit) {
        const option = document.createElement("option");

        option.value = outfit.outfitId;
        option.textContent = outfit.outfitName || "Saved Outfit";

        select.appendChild(option);
    });
}


// ==========================================
// Scheduled Outfits
// ==========================================

// Display scheduled outfits with their dates and available actions
function renderScheduledOutfits(schedules, outfits) {
    const container = document.getElementById("scheduledOutfits");

    if (!container) {
        return;
    }

    // Display an empty message when there are no schedules
    if (!Array.isArray(schedules) || schedules.length === 0) {
        container.innerHTML =
            '<p class="empty-hint">No scheduled outfits yet.</p>';

        return;
    }

    // Map outfit IDs to their names
    const outfitNames = new Map(
        outfits.map(outfit => [
            Number(outfit.outfitId),
            outfit.outfitName || "Saved Outfit"
        ])
    );

    container.innerHTML = "";

    // Sort schedules by date and time
    schedules
        .sort((a, b) =>
            new Date(a.scheduledAt) - new Date(b.scheduledAt)
        )
        .forEach(schedule => {
            const date = new Date(schedule.scheduledAt);

            // Create the schedule card
            const card = document.createElement("div");
            card.className = "scheduled-outfit-card";

            // Outfit Name
            const title = document.createElement("h3");

            title.textContent =
                outfitNames.get(Number(schedule.outfitId)) || "Saved Outfit";

            // Scheduled Date
            const dateText = document.createElement("p");

            dateText.textContent = date.toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            });

            // Scheduled Time
            const timeText = document.createElement("p");

            timeText.textContent = date.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit"
            });


            // ==========================================
            // Edit Schedule Button
            // ==========================================

            const editBtn = document.createElement("button");

            editBtn.type = "button";
            editBtn.className = "small-btn";
            editBtn.title = "Edit Schedule";

            // Edit Button Icon
            const editIcon = document.createElement("img");

            editIcon.src = "images/edit-logo.png";
            editIcon.alt = "Edit";
            editIcon.className = "delete-icon";

            editBtn.appendChild(editIcon);

            // Load the selected schedule into the form
            editBtn.addEventListener("click", function () {
                editingScheduleId = schedule.scheduleId;

                const scheduledDate = new Date(schedule.scheduledAt);

                // Format the date and time for the form inputs
                const year = scheduledDate.getFullYear();

                const month = String(
                    scheduledDate.getMonth() + 1
                ).padStart(2, "0");

                const day = String(
                    scheduledDate.getDate()
                ).padStart(2, "0");

                const hours = String(
                    scheduledDate.getHours()
                ).padStart(2, "0");

                const minutes = String(
                    scheduledDate.getMinutes()
                ).padStart(2, "0");

                document.getElementById("scheduleOutfit").value =
                    schedule.outfitId;

                document.getElementById("scheduleDate").value =
                    `${year}-${month}-${day}`;

                document.getElementById("scheduleTime").value =
                    `${hours}:${minutes}`;

                // Change the form button to update mode
                document.getElementById("scheduleBtn").textContent =
                    "Update Schedule";

                document.getElementById("scheduleMessage").textContent = "";

                // Scroll to the schedule form
                document.querySelector(".schedule-form").scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            });


            // ==========================================
            // Delete Schedule Button
            // ==========================================

            const deleteBtn = document.createElement("button");

            // Delete Button Icon
            const deleteIcon = document.createElement("img");

            deleteIcon.src = "images/delete-logo.png";
            deleteIcon.alt = "Delete";
            deleteIcon.className = "delete-icon";

            deleteBtn.appendChild(deleteIcon);

            deleteBtn.type = "button";
            deleteBtn.className = "small-btn danger";

            // Delete the selected schedule
            deleteBtn.addEventListener("click", async function () {
                const confirmed = confirm(
                    "Are you sure you want to delete this schedule?"
                );

                if (!confirmed) {
                    return;
                }

                try {
                    const response = await fetch(
                        `/api/schedules/${schedule.scheduleId}`,
                        {
                            method: "DELETE",
                            credentials: "include"
                        }
                    );

                    if (!response.ok) {
                        throw new Error("Failed to delete schedule");
                    }

                    // Remove the deleted schedule card
                    card.remove();

                    // Display an empty message if no schedules remain
                    if (!container.querySelector(".scheduled-outfit-card")) {
                        container.innerHTML =
                            '<p class="empty-hint">No scheduled outfits yet.</p>';
                    }

                } catch (error) {
                    console.error(error);
                    alert("Could not delete the schedule.");
                }
            });


            // Add all schedule information and buttons to the card
            card.append(
                title,
                dateText,
                timeText,
                editBtn,
                deleteBtn
            );

            container.appendChild(card);
        });
}


// ==========================================
// Load Home Dashboard
// ==========================================

// Load user information, wardrobe items, outfits, and schedules
async function loadHomeDashboard() {
    try {
        // Load the current user
        const user = await loadCurrentUser();

        if (!user) {
            return;
        }

        // Fetch wardrobe items and saved outfits simultaneously
        const [itemsRes, outfitsRes] = await Promise.all([
            fetch("/api/items", {
                credentials: "include"
            }),

            fetch("/api/outfits", {
                credentials: "include"
            })
        ]);

        let wardrobeItems = [];


        // ==========================================
        // Load Wardrobe Items
        // ==========================================

        if (itemsRes.ok) {
            wardrobeItems = await itemsRes.json();

            // Update wardrobe item count
            if (itemsCountEl) {
                itemsCountEl.textContent = wardrobeItems.length;
            }

            // Display recent wardrobe items
            renderRecentItems(wardrobeItems);
        }


        // ==========================================
        // Load Saved Outfits
        // ==========================================

        if (outfitsRes.ok) {
            const outfits = await outfitsRes.json();

            // Fill the schedule outfit dropdown
            loadScheduleOutfitOptions(outfits);

            // Update saved outfit count
            if (outfitsCountEl) {
                outfitsCountEl.textContent = outfits.length;
            }

            // Sort outfits by creation date and get the latest three
            const latestOutfits = [...outfits]
                .sort(function (a, b) {
                    const dateA = a.createdAt
                        ? new Date(a.createdAt).getTime()
                        : 0;

                    const dateB = b.createdAt
                        ? new Date(b.createdAt).getTime()
                        : 0;

                    if (dateA && dateB) {
                        return dateB - dateA;
                    }

                    return Number(b.outfitId) - Number(a.outfitId);
                })
                .slice(0, 3);


            // Create a map for finding wardrobe items by ID
            const wardrobeById = new Map(
                wardrobeItems.map(item => [
                    item.itemId,
                    item
                ])
            );


            // Fetch the items belonging to the latest outfits
            const outfitsWithItems = await Promise.all(
                latestOutfits.map(async function (outfit) {
                    const links = await fetch(
                        "/api/outfits/" + outfit.outfitId + "/items",
                        {
                            credentials: "include"
                        }
                    ).then(response =>
                        response.ok ? response.json() : []
                    );

                    return {
                        ...outfit,

                        // Restore item information and canvas layout
                        items: links
                            .slice()
                            .sort((a, b) =>
                                (a.zIndex ?? a.zindex ?? 0) -
                                (b.zIndex ?? b.zindex ?? 0)
                            )
                            .map(function (link) {
                                const item = wardrobeById.get(link.itemId);

                                if (!item) {
                                    return null;
                                }

                                return {
                                    ...item,
                                    positionX: link.positionX,
                                    positionY: link.positionY,
                                    width: link.width,
                                    height: link.height,
                                    zIndex: link.zIndex ?? link.zindex ?? 1
                                };
                            })
                            .filter(Boolean)
                    };
                })
            );

            // Display the latest saved outfits
            renderSavedOutfits(outfitsWithItems);


            // ==========================================
            // Load Scheduled Outfits
            // ==========================================

            const schedulesRes = await fetch("/api/schedules", {
                credentials: "include"
            });

            if (schedulesRes.ok) {
                const schedules = await schedulesRes.json();

                renderScheduledOutfits(schedules, outfits);
            }
        }

    } catch (err) {
        console.error("Failed to load home dashboard:", err);
    }
}


// ==========================================
// Save or Update Scheduled Outfit
// ==========================================

async function saveScheduledOutfit() {

    // Get the selected outfit, date, and time
    const outfitId = document.getElementById("scheduleOutfit").value;
    const date = document.getElementById("scheduleDate").value;
    const time = document.getElementById("scheduleTime").value;

    const message = document.getElementById("scheduleMessage");


    // Validate the required fields
    if (!outfitId || !date || !time) {
        message.textContent =
            "Please select an outfit, date and time.";

        return;
    }

    // Combine the selected date and time
    const scheduledAt = `${date}T${time}`;

    // Ensure the selected schedule is in the future
    if (new Date(scheduledAt) <= new Date()) {
        message.textContent =
            "Please select a future date and time.";

        return;
    }

    try {
        const isEditing = editingScheduleId !== null;

        // Send POST for a new schedule or PUT for an existing one
        const response = await fetch(
            isEditing
                ? `/api/schedules/${editingScheduleId}`
                : "/api/schedules",
            {
                method: isEditing ? "PUT" : "POST",
                credentials: "include",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    outfitId: Number(outfitId),
                    scheduledAt: scheduledAt
                })
            }
        );

        if (!response.ok) {
            const error = await response.text();

            throw new Error(error || "Failed to schedule outfit.");
        }


        // Display the appropriate success message
        message.textContent = editingScheduleId !== null
            ? "Your schedule has been updated successfully! ♡"
            : "Your outfit has been scheduled successfully! ♡";

        // Reset the editing state
        editingScheduleId = null;

        // Clear the schedule form
        document.getElementById("scheduleOutfit").value = "";
        document.getElementById("scheduleDate").value = "";
        document.getElementById("scheduleTime").value = "";

        // Restore the original button text
        document.getElementById("scheduleBtn").textContent =
            "Schedule Outfit";

        // Refresh the dashboard to display the updated schedules
        await loadHomeDashboard();

    } catch (error) {
        console.error("Schedule error:", error);

        message.textContent =
            "Could not schedule your outfit. Please try again.";
    }
}


// ==========================================
// Event Listeners
// ==========================================

// Handle the schedule form button
document.getElementById("scheduleBtn").addEventListener(
    "click",
    saveScheduledOutfit
);


// Load dashboard information when the page is ready
document.addEventListener("DOMContentLoaded", loadHomeDashboard);