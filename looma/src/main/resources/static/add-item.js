// ========================================
// DOM Elements
// ========================================

const addItemForm = document.getElementById("addItemForm");


// ========================================
// Handle Add Item Form Submission
// ========================================

addItemForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    // Get the selected image file
    const imageFile = document.getElementById("itemImage").files[0];

    try {

        // ========================================
        // 1. Upload Item Image
        // ========================================

        const formData = new FormData();
        formData.append("file", imageFile);

        const imageResponse = await fetch("/api/images", {
            method: "POST",
            credentials: "same-origin",
            body: formData
        });

        if (!imageResponse.ok) {
            throw new Error("Image upload failed");
        }

        const imageData = await imageResponse.json();


        // ========================================
        // 2. Prepare Item Information
        // ========================================

        const item = {
            itemName: document.getElementById("itemName").value,
            category: document.getElementById("category").value,
            brand: document.getElementById("brand").value,
            productNumber: document.getElementById("productNumber").value || null,
            imageUrl: imageData.imageUrl
        };


        // ========================================
        // 3. Save Item to the Backend
        // ========================================

        const response = await fetch("/api/items", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify(item)
        });

        if (!response.ok) {
            throw new Error("Could not add item");
        }


        // ========================================
        // 4. Confirm Success and Redirect
        // ========================================

        alert("Item added successfully!");

        // Redirect to the wardrobe page with a success indicator
        window.location.href = "index.html?added=1";

    } catch (error) {

        // Display an error if uploading or saving fails
        console.error(error);
        alert("Something went wrong while adding the item.");
    }
});
