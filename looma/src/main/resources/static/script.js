/* =====================================================
   1. Global Variables
   المتغيرات العامة المستخدمة في صفحة خزانة الملابس
===================================================== */

let currentUser = null;
let allWardrobeItems = [];
let selectedCategory = "";


/* =====================================================
   2. User Authentication
   جلب بيانات المستخدم الحالي والتحقق من تسجيل الدخول
===================================================== */

async function getCurrentUser() {
    const response = await fetch("/api/users/me", {
        credentials: "same-origin"
    });

    // Redirect to login page if the user is not authenticated
    if (!response.ok) {
        window.location.href = "login.html";
        return null;
    }

    currentUser = await response.json();

    // Display the logged-in user's name
    document.getElementById("userWelcome").textContent =
        `Welcome, ${currentUser.username}!`;

    return currentUser;
}


/* =====================================================
   3. Display Wardrobe Items
   إنشاء وعرض بطاقات قطع الملابس داخل الخزانة
===================================================== */

function displayItems(items) {
    const container = document.getElementById("wardrobeItems");

    // Remove previously displayed item cards
    container.querySelectorAll(".card").forEach(card => card.remove());

    const loading = document.getElementById("loadingMessage");
    const empty = document.getElementById("emptyMessage");

    // Update loading and empty messages
    loading.hidden = true;
    empty.hidden = items.length !== 0;

    items.forEach(item => {
        const card = document.createElement("div");
        card.className = "card";

        // Create the item photo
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

        // Create the item title row
        const titleRow = document.createElement("div");
        titleRow.className = "title-row";

        const title = document.createElement("h3");
        title.textContent = item.itemName;

        // Container for edit and delete buttons
        const actions = document.createElement("div");
        actions.className = "item-actions";

        // Create the delete button
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.title = "Delete item";
        deleteButton.setAttribute("aria-label", "Delete item");

        const deleteIcon = document.createElement("img");
        deleteIcon.src = "images/delete-logo.png";
        deleteIcon.alt = "Delete";
        deleteIcon.className = "delete-icon";

        deleteButton.appendChild(deleteIcon);

        deleteButton.addEventListener("click", () => {
            deleteItem(item.itemId);
        });

        // Create the edit button
        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.title = "Edit item";
        editButton.setAttribute("aria-label", "Edit item");

        const editIcon = document.createElement("img");
        editIcon.src = "images/edit-logo.png";
        editIcon.alt = "Edit";
        editIcon.className = "edit-icon";

        editButton.appendChild(editIcon);

        editButton.addEventListener("click", () => {
            window.location.href = `edit-item.html?id=${item.itemId}`;
        });

        // Add action buttons to their container
        actions.append(deleteButton, editButton);

        // Combine the title and action buttons
        titleRow.append(title, actions);

        // Display item brand and product number
        const details = document.createElement("p");
        details.textContent =
            `${item.brand || ""} - ${item.productNumber || ""}`;

        // Add all elements to the item card
        card.append(photo, titleRow, details);
        container.append(card);
    });
}


/* =====================================================
   4. Delete Wardrobe Item
   حذف قطعة من الخزانة بعد تأكيد المستخدم
===================================================== */

async function deleteItem(itemId) {
    const confirmed = confirm(
        "Are you sure you want to delete this item?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`/api/items/${itemId}`, {
            method: "DELETE",
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Failed to delete item");
        }

        // Reload the wardrobe after successful deletion
        loadWardrobe();

    } catch (error) {
        console.error("Delete error:", error);
        alert("Failed to delete item. Please try again.");
    }
}


/* =====================================================
   5. Load Wardrobe Data
   تحميل قطع الملابس الخاصة بالمستخدم من الخادم
===================================================== */

async function loadWardrobe() {
    try {
        // Verify the logged-in user
        const user = await getCurrentUser();

        if (!user) return;

        // Request all wardrobe items
        const response = await fetch("/api/items", {
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Failed to load wardrobe");
        }

        allWardrobeItems = await response.json();

        // Display items using the active filters
        applyFilters();

    } catch (error) {
        console.error("Error:", error);

        document.getElementById("loadingMessage").hidden = true;
        document.getElementById("errorMessage").hidden = false;
    }
}


/* =====================================================
   6. Search and Category Filtering
   البحث والتصفية حسب التصنيف والعلامة التجارية ورقم المنتج
===================================================== */

// Apply category and search filters together
function applyFilters() {
    let filteredItems = allWardrobeItems;

    // Filter items by the selected category
    if (selectedCategory) {
        filteredItems = filteredItems.filter(item =>
            item.category?.toLowerCase() === selectedCategory.toLowerCase()
        );
    }

    // Filter items using the search input
    const searchValue = searchInput.value.trim().toLowerCase();

    if (searchValue) {
        filteredItems = filteredItems.filter(item => {
            const brand = (item.brand || "").trim().toLowerCase();
            const productNumber = String(item.productNumber || "").toLowerCase();

            return brand.includes(searchValue) ||
                productNumber.includes(searchValue);
        });
    }

    // Display the filtered results
    displayItems(filteredItems);
}


// Update the selected category
function filterByCategory(category) {
    selectedCategory = category;
    applyFilters();
}


/* =====================================================
   7. Search Input Events
   تحديث النتائج عند كتابة المستخدم في مربع البحث
===================================================== */

const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", () => {
    applyFilters();
});


/* =====================================================
   8. Category Button Events
   التعامل مع أزرار تصنيفات الملابس
===================================================== */

const categoryButtons = document.querySelectorAll(".chip");

categoryButtons.forEach(button => {
    button.addEventListener("click", () => {

        // Remove active state from all category buttons
        categoryButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        // Highlight the selected category button
        button.classList.add("active");

        // Apply the selected category filter
        const category = button.dataset.category;
        filterByCategory(category);
    });
});


/* =====================================================
   9. Success Message
   عرض رسالة نجاح بعد إضافة قطعة جديدة
===================================================== */

const params = new URLSearchParams(window.location.search);

if (params.get("added") === "1") {
    const successMessage = document.getElementById("successMessage");

    successMessage.hidden = false;

    // Remove the query parameter from the browser URL
    window.history.replaceState({}, document.title, "index.html");
}


/* =====================================================
   10. Initialize Wardrobe Page
   تحميل الخزانة عند فتح الصفحة
===================================================== */

loadWardrobe();
