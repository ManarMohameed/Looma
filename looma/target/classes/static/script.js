
let currentUser = null;
let allWardrobeItems = [];
let selectedCategory = "";

// Get the currently logged-in user
async function getCurrentUser() {
    const response = await fetch("/api/users/me", {
        credentials: "same-origin"
    });

    if (!response.ok) {
        window.location.href = "login.html";
        return null;
    }

    currentUser = await response.json();

    document.getElementById("userWelcome").textContent =
        `Welcome, ${currentUser.username}!`;

    return currentUser;
}


// Display wardrobe items
function displayItems(items) {

    const container = document.getElementById("wardrobeItems");

    // Remove old item cards
    container.querySelectorAll(".card").forEach(card => card.remove());

    const loading = document.getElementById("loadingMessage");
    const empty = document.getElementById("emptyMessage");

    loading.hidden = true;
    empty.hidden = items.length !== 0;

    items.forEach(item => {

        const card = document.createElement("div");
        card.className = "card";

        // Item photo
        const photo = document.createElement("div");
        photo.className = "photo";

        if (item.imageUrl) {
            const image = document.createElement("img");
            image.src = item.imageUrl;
            image.alt = item.itemName;
            photo.appendChild(image);
        } else {
            photo.textContent = item.category;
        }

        // Item title row
        const titleRow = document.createElement("div");
        titleRow.className = "title-row";

        const title = document.createElement("h3");
        title.textContent = item.itemName;

        // Container for action buttons
        const actions = document.createElement("div");
        actions.className = "item-actions";

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.title = "Delete item";

        const deleteIcon = document.createElement("img");
        deleteIcon.src = "images/delete-logo.png";
        deleteIcon.alt = "Delete";
        deleteIcon.className = "delete-icon";

        deleteButton.appendChild(deleteIcon);

        deleteButton.addEventListener("click", () => {
            deleteItem(item.itemId);
        });

        // Edit button
        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.title = "Edit item";

        const editIcon = document.createElement("img");
        editIcon.src = "images/edit-logo.png";
        editIcon.alt = "Edit";
        editIcon.className = "edit-icon";

        editButton.appendChild(editIcon);

        editButton.addEventListener("click", () => {
        window.location.href = `edit-item.html?id=${item.itemId}`;
        });

        // Arrange action buttons vertically
        actions.append(deleteButton, editButton);

        titleRow.append(title, actions);

        // Item details
        const details = document.createElement("p");
        details.textContent = `${item.brand} - ${item.productNumber}`;

        // Add all elements to the card
        card.append(photo, titleRow, details);
        container.append(card);
    });
}


// Delete wardrobe item
async function deleteItem(itemId) {

    const confirmed = confirm("Are you sure you want to delete this item?");

    if (!confirmed) return;

    try {
        const response = await fetch(`/api/items/${itemId}`, {
            method: "DELETE",
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Failed to delete item");
        }

        loadWardrobe();

    } catch (error) {
        console.error("Delete error:", error);
        alert("Failed to delete item. Please try again.");
    }
}


// Load all wardrobe items
async function loadWardrobe() {

    try {
        const user = await getCurrentUser();
        if (!user) return;

        const response = await fetch("/api/items", {
            credentials: "same-origin"
        });
        if (!response.ok) {
            throw new Error("Failed to load wardrobe");
        }

        allWardrobeItems = await response.json();
        console.log("Wardrobe items:", allWardrobeItems);
        applyFilters();

    } catch (error) {
        console.error("Error:", error);

        document.getElementById("loadingMessage").hidden = true;
        document.getElementById("errorMessage").hidden = false;
    }
}


// Apply category filter and search together
function applyFilters() {
    let filteredItems = allWardrobeItems;
    // Filter by selected category
    if (selectedCategory) {
        filteredItems = filteredItems.filter(item =>
            item.category?.toLowerCase() === selectedCategory.toLowerCase()
        );
    }
    displayItems(filteredItems);
}

// Update selected category
function filterByCategory(category) {
    selectedCategory = category;
    applyFilters();
}

// Search items by brand or product number
const searchInput = document.getElementById("searchInput");
searchInput.addEventListener("input", () => {
    const searchValue = searchInput.value.trim();
    let filteredItems = allWardrobeItems;

    // Apply selected category first
    if (selectedCategory) {
        filteredItems = filteredItems.filter(item =>
            item.category?.toLowerCase() === selectedCategory.toLowerCase()
        );
    }

    // Search by brand (case-insensitive)
    // or product number (case-sensitive)
    filteredItems = filteredItems.filter(item => {

        const brand = (item.brand || "").trim();
        const productNumber = item.productNumber || "";
        const matchesBrand =
            brand.toLowerCase().includes(searchValue.toLowerCase());
        const matchesProductNumber =
            productNumber.includes(searchValue);
        return matchesBrand || matchesProductNumber;
    });

    displayItems(filteredItems);
});


// Category buttons
const categoryButtons = document.querySelectorAll(".chip");

categoryButtons.forEach(button => {

    button.addEventListener("click", () => {

        // Update active category button
        categoryButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        // Filter items by selected category
        const category = button.dataset.category;

        filterByCategory(category);
    });
});


// Load wardrobe when the page opens
loadWardrobe();


// Show success message after adding an item
const params = new URLSearchParams(window.location.search);

if (params.get("added") === "1") {

    const successMessage = document.getElementById("successMessage");

    successMessage.hidden = false;

    window.history.replaceState({}, document.title, "index.html");
}
