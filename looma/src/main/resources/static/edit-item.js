
// Get the item ID from the page URL
const params = new URLSearchParams(window.location.search);
const itemId = params.get("id");

// Get form elements
const editForm = document.getElementById("editItemForm");
const itemImage = document.getElementById("itemImage");
const itemName = document.getElementById("itemName");
const category = document.getElementById("category");
const brand = document.getElementById("brand");
const productNumber = document.getElementById("productNumber");

const currentImageContainer = document.getElementById("currentImageContainer");
const currentImage = document.getElementById("currentImage");

// Store original item information
let originalItem = null;


// Load the selected item
async function loadItem() {
    try {
        if (!itemId) {
            throw new Error("Item ID is missing.");
        }

        const response = await fetch("/api/items", {
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Failed to load wardrobe items.");
        }

        const items = await response.json();

        // Find the selected item
        originalItem = items.find(item =>
            String(item.itemId) === String(itemId)
        );

        if (!originalItem) {
            throw new Error("Item not found.");
        }

        // Fill the form with current item information
        itemName.value = originalItem.itemName || "";
        category.value = originalItem.category || "";
        brand.value = originalItem.brand || "";
        productNumber.value = originalItem.productNumber || "";

        // Display current photo
        if (originalItem.imageUrl) {
            currentImage.src = originalItem.imageUrl;
            currentImageContainer.hidden = false;
        }

    } catch (error) {
        console.error(error);
        alert("Could not load this item.");
        window.location.href = "index.html";
    }
}


// Handle form submission
editForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!originalItem) {
        alert("Item information is not available.");
        return;
    }

    try {
        // Check if a new photo was selected
        const imageFile = itemImage.files[0];

        // Keep the current image unless a new one is uploaded
        let imageUrl = originalItem.imageUrl;

        // Check whether any information has changed
        const hasChanges =
            itemName.value !== (originalItem.itemName || "") ||
            category.value !== (originalItem.category || "") ||
            brand.value !== (originalItem.brand || "") ||
            productNumber.value !== (originalItem.productNumber || "") ||
            Boolean(imageFile);

        // No changes: return to wardrobe
        if (!hasChanges) {
            window.location.href = "index.html";
            return;
        }

        // Upload the new photo if selected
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

        // Prepare updated item information
        const updatedItem = {
            itemName: itemName.value,
            category: category.value || originalItem.category,
            brand: brand.value,
            productNumber: productNumber.value || null,
            imageUrl: imageUrl
        };

        // Send updated information to the backend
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

        // Return to wardrobe
        window.location.href = "index.html";

    } catch (error) {
        console.error(error);
        alert("Something went wrong while updating the item.");
    }
});


// Load item when page opens
loadItem();
