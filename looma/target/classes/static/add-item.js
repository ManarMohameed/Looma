
const addItemForm = document.getElementById("addItemForm");

addItemForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const imageFile = document.getElementById("itemImage").files[0];

    try {
        // 1. Upload the image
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

        // 2. Save the item details
        const item = {
            itemName: document.getElementById("itemName").value,
            category: document.getElementById("category").value,
            brand: document.getElementById("brand").value,
            productNumber: document.getElementById("productNumber").value || null,
            imageUrl: imageData.imageUrl
        };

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

        alert("Item added successfully!");
        window.location.href = "index.html?added=1";

    } catch (error) {
        console.error(error);
        alert("Something went wrong while adding the item.");
    }
});
