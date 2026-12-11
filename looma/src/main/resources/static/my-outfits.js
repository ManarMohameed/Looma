// ==========================================
// Sample Data (For Testing)
// ==========================================

// Set to true to display sample outfits without connecting to the backend
const USE_SAMPLE_DATA = false;

// Sample outfits used for testing
const SAMPLE_OUTFITS = [
    {
        outfitId: 1,
        outfitName: "Work look",
        items: [
            { itemId: 1, itemName: "Pink Blazer", imageUrl: null },
            { itemId: 3, itemName: "Light Jeans", imageUrl: null },
            { itemId: 5, itemName: "White Sneakers", imageUrl: null }
        ]
    },
    {
        outfitId: 2,
        outfitName: "Weekend brunch",
        items: [
            { itemId: 2, itemName: "Cream Blouse", imageUrl: null },
            { itemId: 4, itemName: "Floral Dress", imageUrl: null }
        ]
    }
];


// ==========================================
// DOM Elements
// ==========================================

const outfitsEl = document.getElementById("outfits");
const messageEl = document.getElementById("message");


// Store the outfits currently displayed
let outfits = [];


// ==========================================
// Utility Functions
// ==========================================

// Display success or error messages
function showMessage(text, type) {
    messageEl.textContent = text;
    messageEl.className = "message" + (type ? " " + type : "");
}


// Get the layer number of an outfit item
// The backend may return either zIndex or zindex
function layerOf(link) {
    const z = link.zIndex !== undefined
        ? link.zIndex
        : link.zindex;

    return z === undefined || z === null ? 0 : z;
}


// ==========================================
// Fetch Saved Outfits
// ==========================================

// Get outfits and their associated wardrobe items
async function fetchOutfits() {

    // Use sample data when testing without the backend
    if (USE_SAMPLE_DATA) {
        return SAMPLE_OUTFITS.slice();
    }

    // Fetch outfits and wardrobe items simultaneously
    const results = await Promise.all([
        apiRequest("/api/outfits"),
        apiRequest("/api/items")
    ]);

    const outfitList = results[0] || [];
    const wardrobeItems = results[1] || [];

    // Create a map to find wardrobe items by their IDs
    const wardrobeById = new Map();

    wardrobeItems.forEach(function (item) {
        wardrobeById.set(item.itemId, item);
    });

    // Fetch the items belonging to each outfit
    return await Promise.all(
        outfitList.map(async function (outfit) {

            const links = (
                await apiRequest(
                    "/api/outfits/" + outfit.outfitId + "/items"
                )
            ) || [];

            // Sort outfit items according to their layer order
            const items = links
                .slice()
                .sort(function (a, b) {
                    return layerOf(a) - layerOf(b);
                })
                .map(function (link) {

                    const item = wardrobeById.get(link.itemId);

                    if (!item) {
                        return null;
                    }

                    // Combine wardrobe item data with its canvas layout
                    return {
                        ...item,
                        positionX: link.positionX,
                        positionY: link.positionY,
                        width: link.width,
                        height: link.height,
                        zIndex: link.zIndex ?? link.zindex ?? 1
                    };
                })
                .filter(Boolean);

            return {
                outfitId: outfit.outfitId,
                outfitName: outfit.outfitName,
                items: items
            };
        })
    );
}


// ==========================================
// Create Outfit Thumbnails
// ==========================================

// Create a thumbnail for an individual wardrobe item
function createThumb(item) {
    const thumb = document.createElement("div");

    thumb.className = "thumb";
    thumb.title = item.itemName || "";

    const photo = document.createElement("div");
    photo.className = "photo";

    const src = imageSrc(item.imageUrl);

    if (src) {
        photo.style.backgroundImage = "url('" + src + "')";
        photo.style.backgroundSize = "cover";
        photo.style.backgroundPosition = "center";
    } else {
        photo.textContent = "Photo";
    }

    thumb.appendChild(photo);

    return thumb;
}


// ==========================================
// Create Outfit Card
// ==========================================

// Build a card containing the outfit preview, name, and actions
function createOutfitCard(outfit) {
    const card = document.createElement("article");

    card.className = "outfit-card";
    card.dataset.id = outfit.outfitId;

    const items = outfit.items || [];


    // Outfit Preview
    const composition = document.createElement("div");
    composition.className = "outfit-composition";

    // Display each item using its saved canvas position and size
    items.forEach(function (item, index) {

        const src = imageSrc(item.imageUrl);

        if (!src) {
            return;
        }

        const image = document.createElement("img");

        image.src = src;
        image.alt = item.itemName || "Outfit item";

        image.style.left =
            Number(item.positionX ?? (6 + index)) + "%";

        image.style.top =
            Number(item.positionY ?? (6 + index)) + "%";

        image.style.width =
            Number(item.width ?? 40) + "%";

        image.style.height =
            Number(item.height ?? 40) + "%";

        image.style.zIndex =
            Number(item.zIndex ?? 1);

        image.style.objectFit = "contain";

        composition.appendChild(image);
    });


    // Outfit Information
    const info = document.createElement("div");
    info.className = "outfit-info";

    const name = document.createElement("h3");
    name.textContent = outfit.outfitName;

    const count = document.createElement("p");

    count.textContent = items.length +
        (items.length === 1 ? " item" : " items");

    info.append(name, count);


    // Outfit Action Buttons
    const actions = document.createElement("div");
    actions.className = "outfit-actions";

    // Edit Button
    const editBtn = document.createElement("button");

    editBtn.className = "small-btn";
    editBtn.type = "button";
    editBtn.dataset.action = "edit";
    editBtn.textContent = "Edit";

    // Delete Button
    const deleteBtn = document.createElement("button");

    deleteBtn.className = "small-btn danger";
    deleteBtn.type = "button";
    deleteBtn.dataset.action = "delete";
    deleteBtn.textContent = "Delete";

    actions.append(editBtn, deleteBtn);

    // Combine all card sections
    card.append(composition, info, actions);

    return card;
}


// ==========================================
// Render Saved Outfits
// ==========================================

// Display all outfits inside the outfits container
function renderOutfits() {
    outfitsEl.innerHTML = "";

    // Display an empty message when no outfits exist
    if (outfits.length === 0) {
        const empty = document.createElement("p");

        empty.className = "empty-text";
        empty.textContent =
            "No outfits yet. Tap + New to build your first look.";

        outfitsEl.appendChild(empty);
        return;
    }

    // Create and display an outfit card for each outfit
    outfits.forEach(function (outfit) {
        outfitsEl.appendChild(createOutfitCard(outfit));
    });
}


// ==========================================
// Load Outfits
// ==========================================

// Fetch outfits and display either all outfits or one selected outfit
async function loadOutfits() {
    showMessage("", "");

    try {
        const allOutfits = await fetchOutfits();

        // Show the View All link when viewing a specific outfit
        const viewAllLink = document.getElementById("view-all-link");

        if (viewAllLink) {
            viewAllLink.hidden =
                !new URLSearchParams(window.location.search).has("outfitId");
        }

        // Check whether a specific outfit was requested
        const selectedOutfitId =
            new URLSearchParams(window.location.search).get("outfitId");

        outfitsEl.classList.toggle(
            "single-outfit",
            Boolean(selectedOutfitId)
        );

        // Display only the selected outfit when an ID is provided
        if (selectedOutfitId) {
            outfits = allOutfits.filter(function (outfit) {
                return Number(outfit.outfitId) === Number(selectedOutfitId);
            });
        } else {
            outfits = allOutfits;
        }

        renderOutfits();

    } catch (error) {
        outfitsEl.innerHTML = "";
        showMessage(error.message, "error");
    }
}


// ==========================================
// Delete Outfit
// ==========================================

// Delete an outfit from the server
async function deleteOutfitOnServer(outfitId) {
    try {
        // Try deleting the outfit directly
        await apiRequest("/api/outfits/" + outfitId, {
            method: "DELETE"
        });

    } catch (firstError) {

        // If deletion fails, remove its items first
        const links = (
            await apiRequest(
                "/api/outfits/" + outfitId + "/items"
            )
        ) || [];

        for (const link of links) {
            await apiRequest(
                "/api/outfits/" + outfitId + "/items/" + link.itemId,
                {
                    method: "DELETE"
                }
            );
        }

        // Delete the outfit after removing its items
        await apiRequest("/api/outfits/" + outfitId, {
            method: "DELETE"
        });
    }
}


// Handle the outfit deletion process
async function handleDelete(card, button) {
    const outfitId = Number(card.dataset.id);

    const outfit = outfits.find(function (o) {
        return o.outfitId === outfitId;
    });

    const name = outfit
        ? outfit.outfitName
        : "this outfit";


    // Ask the user to confirm deletion
    if (!window.confirm(
        'Delete "' + name + '"? This cannot be undone.'
    )) {
        return;
    }

    button.disabled = true;
    showMessage("Deleting...", "");

    try {

        // Delete from the backend unless sample data is being used
        if (!USE_SAMPLE_DATA) {
            await deleteOutfitOnServer(outfitId);
        }

        // Remove the deleted outfit from the displayed list
        outfits = outfits.filter(function (o) {
            return o.outfitId !== outfitId;
        });

        renderOutfits();

        showMessage(
            'Deleted "' + name + '".',
            "success"
        );

    } catch (error) {
        button.disabled = false;
        showMessage(error.message, "error");
    }
}


// ==========================================
// Outfit Card Events
// ==========================================

// Handle Edit and Delete button clicks
outfitsEl.addEventListener("click", function (event) {

    const button = event.target.closest(".small-btn");

    if (!button) {
        return;
    }

    const card = button.closest(".outfit-card");

    if (!card) {
        return;
    }


    // Open the Outfit Builder in edit mode
    if (button.dataset.action === "edit") {
        const outfitId = card.dataset.id;

        window.location.href =
            "outfit-builder.html?outfitId=" + outfitId;

        return;
    }


    // Delete the selected outfit
    if (button.dataset.action === "delete") {
        handleDelete(card, button);
    }
});


// ==========================================
// Initialize My Outfits Page
// ==========================================

// Load saved outfits when the page starts
loadOutfits();
