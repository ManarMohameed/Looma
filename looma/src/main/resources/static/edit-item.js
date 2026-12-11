// ========================================
// Get Item ID from URL
// ========================================

const params = new URLSearchParams(window.location.search);
const itemId = params.get("id");


// ========================================
// DOM Elements
// ========================================

const editForm = document.getElementById("editItemForm");

const itemImage = document.getElementById("itemImage");
const itemName = document.getElementById("itemName");
const category = document.getElementById("category");
const brand = document.getElementById("brand");
const productNumber = document.getElementById("productNumber");

const currentImageContainer = document.getElementById("currentImageContainer");
const currentImage = document.getElementById("currentImage");


// ========================================
// Store Original Item Information
// ========================================

let originalItem = null;


// ========================================
// Load Selected Item
// ========================================

async function loadItem() {
    try {

        // Check whether the item ID exists in the URL
        if (!itemId) {
            throw new Error("Item ID is missing.");
        }

        // Fetch all wardrobe items
        const response = await fetch("/api/items", {
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Failed to load wardrobe items.");
        }

        const items = await response.json();

        // Find the item that matches the URL ID
        originalItem = items.find(item =>
            String(item.itemId) === String(itemId)
        );

        if (!originalItem) {
            throw new Error("Item not found.");
        }

        // Fill the form with the item's current information
        itemName.value = originalItem.itemName || "";
        category.value = originalItem.category || "";
        brand.value = originalItem.brand || "";
        productNumber.value = originalItem.productNumber || "";

        // Display the current image, if available
        if (originalItem.imageUrl) {
            currentImage.src = originalItem.imageUrl;
            currentImageContainer.hidden = false;
        }

    } catch (error) {

        console.error(error);
        alert("Could not load this item.");

        // Return to the wardrobe page if loading fails
        window.location.href = "index.html";
    }
}


// ========================================
// Handle Edit Form Submission
// ========================================

editForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    // Make sure the item information has been loaded
    if (!originalItem) {
        alert("Item information is not available.");
        return;
    }

    try {

        // Check whether the user selected a new image
        const imageFile = itemImage.files[0];

        // Keep the existing image unless a new one is uploaded
        let imageUrl = originalItem.imageUrl;

        // Check whether any item information has changed
        const hasChanges =
            itemName.value !== (originalItem.itemName || "") ||
            category.value !== (originalItem.category || "") ||
            brand.value !== (originalItem.brand || "") ||
            productNumber.value !== (originalItem.productNumber || "") ||
            Boolean(imageFile);

        // If nothing changed, return to the wardrobe page
        if (!hasChanges) {
            window.location.href = "index.html";
            return;
        }

        // Upload the new image if one was selected
        if (imageFile) {

            const formData = new FormData();
            formData.append("file", imageFile);

            const imageResponse = await fetch("/api/images", {
                method: "POST",
                body: formData,
                credentials: "same-origin"
            });

            if (!imageResponse.ok) {
                throw new Error("Image upload failed.");
            }

            const imageData = await imageResponse.json();
            imageUrl = imageData.imageUrl;
        }

        // Prepare the updated item data
        const updatedItem = {
            itemName: itemName.value,
            category: category.value || originalItem.category,
            brand: brand.value,
            productNumber: productNumber.value || null,
            imageUrl: imageUrl
        };

        // Send the updated information to the backend
        const response = await fetch(`/api/items/${itemId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify(updatedItem)
        });

        if (!response.ok) {
            throw new Error("Failed to update item.");
        }

        alert("Item updated successfully!");

        // Return to the wardrobe page
        window.location.href = "index.html";

    } catch (error) {

        console.error(error);
        alert("Something went wrong while updating the item.");
    }
});


// ========================================
// Initialize Page
// ========================================

// Load the selected item when the page opens
loadItem();
