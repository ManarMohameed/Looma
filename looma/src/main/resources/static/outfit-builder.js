// ==========================================
// Global Variables
// ==========================================

// Currently selected wardrobe category
let currentCategory = "";

// Check whether the user is editing an existing outfit
const editingOutfitId = new URLSearchParams(window.location.search).get("outfitId");

// Store all wardrobe items loaded from the server
let loadedItems = [];

// Store selected items: itemId -> item
const selectedItems = new Map();

// Store the position, size, and layer of each item on the canvas
// Values are percentages of the canvas dimensions
const layout = new Map();

// Currently active item on the canvas
let activeId = null;

// Store the current drag or resize operation
let drag = null;


// ==========================================
// Constants
// ==========================================

// Minimum width and height allowed for a canvas item
const MIN_SIZE = 8;


// ==========================================
// DOM Elements
// ==========================================

const itemsEl = document.getElementById("items");
const canvasEl = document.getElementById("preview");
const messageEl = document.getElementById("message");
const categoriesEl = document.getElementById("categories");
const countEl = document.getElementById("selected-count");
const nameEl = document.getElementById("outfit-name");

const saveBtn = document.getElementById("save-btn");
const forwardBtn = document.getElementById("forward-btn");
const backBtn = document.getElementById("back-btn");
const removeBtn = document.getElementById("remove-btn");


// ==========================================
// Utility Functions
// ==========================================

// Display a message to the user
function showMessage(text, type) {
    messageEl.textContent = text;
    messageEl.className = "message" + (type ? " " + type : "");
}


// Round a number to two decimal places
function round2(number) {
    return Math.round(number * 100) / 100;
}


// Keep a value within a specified minimum and maximum
function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}


// Display an item's image inside its photo container
function fillPhoto(photo, item) {
    const src = imageSrc(item.imageUrl);

    if (src) {
        photo.style.backgroundImage = "url('" + src + "')";
        photo.style.backgroundSize = "cover";
        photo.style.backgroundPosition = "center";
    } else {
        photo.textContent = "Photo";
    }
}


// ==========================================
// Outfit Canvas Management
// ==========================================

// Get the next available layer number
function nextLayer() {
    let max = 0;

    layout.forEach(function (place) {
        if (place.z > max) {
            max = place.z;
        }
    });

    return max + 1;
}


// Add a wardrobe item to the outfit canvas
// Each new item starts at a slightly different position
function addToOutfit(item) {
    const step = (selectedItems.size % 6) * 8;

    selectedItems.set(item.itemId, item);

    layout.set(item.itemId, {
        x: 6 + step,
        y: 6 + step,
        w: 40,
        h: 40,
        z: nextLayer()
    });

    activeId = item.itemId;
}


// Remove an item from the selected outfit
function removeFromOutfit(itemId) {
    selectedItems.delete(itemId);
    layout.delete(itemId);

    if (activeId === itemId) {
        activeId = null;
    }
}


// Apply an item's position and dimensions to its canvas element
function applyPlace(element, place) {
    element.style.left = place.x + "%";
    element.style.top = place.y + "%";
    element.style.width = place.w + "%";
    element.style.height = place.h + "%";
}


// Highlight the active item and update the tool buttons
function highlightActive() {
    canvasEl.querySelectorAll(".piece").forEach(function (element) {
        element.classList.toggle(
            "active",
            Number(element.dataset.id) === activeId
        );
    });

    const none = activeId === null;

    forwardBtn.disabled = none;
    backBtn.disabled = none;
    removeBtn.disabled = none;
}


// ==========================================
// Render Outfit Canvas
// ==========================================

function renderCanvas() {
    canvasEl.innerHTML = "";

    // Show a hint when no items are selected
    if (selectedItems.size === 0) {
        const hint = document.createElement("p");

        hint.className = "canvas-empty";
        hint.textContent = "Pick items below to build your outfit";

        canvasEl.appendChild(hint);

        highlightActive();
        return;
    }

    // Create a canvas element for each selected item
    selectedItems.forEach(function (item, itemId) {
        const place = layout.get(itemId);

        const piece = document.createElement("div");

        piece.className = "piece";
        piece.dataset.id = itemId;
        piece.title = item.itemName || "";
        piece.style.zIndex = place.z;

        applyPlace(piece, place);

        // Display the item's image if available
        const src = imageSrc(item.imageUrl);

        if (src) {
            piece.style.backgroundImage = "url('" + src + "')";
        } else {
            piece.classList.add("no-photo");
            piece.textContent = item.itemName || "Item";
        }

        // Add the resize handle
        const handle = document.createElement("div");
        handle.className = "handle";

        piece.appendChild(handle);
        canvasEl.appendChild(piece);
    });

    highlightActive();
}


// Update the selected item count and refresh the canvas
function updateSelection() {
    countEl.textContent = selectedItems.size + " selected";

    renderCanvas();
    showMessage("", "");
}


// ==========================================
// Change Item Layer Order
// ==========================================

// Move the active item forward or backward
function moveLayer(direction) {
    if (activeId === null) {
        return;
    }

    // Sort items according to their current layer order
    const ids = Array.from(layout.keys()).sort(function (a, b) {
        return layout.get(a).z - layout.get(b).z;
    });

    const index = ids.indexOf(activeId);
    const neighbour = index + direction;

    // Stop if the item is already at the requested end
    if (neighbour < 0 || neighbour >= ids.length) {
        return;
    }

    // Swap the layer values of the two items
    const mine = layout.get(activeId);
    const other = layout.get(ids[neighbour]);

    const saved = mine.z;

    mine.z = other.z;
    other.z = saved;

    renderCanvas();
}


// ==========================================
// Wardrobe Items
// ==========================================

// Create a selectable wardrobe item card
function createCard(item) {
    const card = document.createElement("div");

    card.className = "card selectable" +
        (selectedItems.has(item.itemId) ? " selected" : "");

    card.dataset.id = item.itemId;

    // Item photo
    const photo = document.createElement("div");
    photo.className = "photo";

    fillPhoto(photo, item);

    // Item name
    const name = document.createElement("h3");
    name.textContent = item.itemName;

    // Item brand and product number
    const details = document.createElement("p");

    details.textContent = [item.brand, item.productNumber]
        .filter(Boolean)
        .join(" - ");

    card.append(photo, name, details);

    return card;
}


// Display wardrobe items inside the selection area
function renderItems(items) {
    itemsEl.innerHTML = "";

    // Display a message if the category has no items
    if (items.length === 0) {
        const empty = document.createElement("p");

        empty.className = "empty-text";
        empty.textContent = "No items here yet";

        itemsEl.appendChild(empty);
        return;
    }

    items.forEach(function (item) {
        itemsEl.appendChild(createCard(item));
    });
}


// Load wardrobe items from the server
async function loadItems() {
    showMessage("", "");

    let path = "/api/items";

    // Apply the selected category filter
    if (currentCategory) {
        path += "?category=" + encodeURIComponent(currentCategory);
    }

    try {
        loadedItems = await apiRequest(path);
        renderItems(loadedItems);

    } catch (error) {
        itemsEl.innerHTML = "";
        showMessage(error.message, "error");
    }
}


// ==========================================
// Load Existing Outfit for Editing
// ==========================================

async function loadExistingOutfit() {
    try {
        showMessage("Loading outfit...", "");

        // Fetch outfit information and its associated items
        const outfit = await apiRequest(
            "/api/outfits/" + editingOutfitId
        );

        const links = await apiRequest(
            "/api/outfits/" + editingOutfitId + "/items"
        );

        // Display the existing outfit name
        nameEl.value = outfit.outfitName;

        selectedItems.clear();
        layout.clear();

        // Restore the selected items and their canvas positions
        (links || []).forEach(function (link) {
            const item = loadedItems.find(function (i) {
                return i.itemId === link.itemId;
            });

            if (!item) {
                return;
            }

            selectedItems.set(item.itemId, item);

            layout.set(item.itemId, {
                x: Number(link.positionX ?? 0),
                y: Number(link.positionY ?? 0),
                w: Number(link.width ?? 40),
                h: Number(link.height ?? 40),
                z: Number(link.zIndex ?? link.zindex ?? 1)
            });
        });

        // Select the first restored item as the active item
        activeId = selectedItems.size
            ? selectedItems.keys().next().value
            : null;

        renderItems(loadedItems);
        updateSelection();

        showMessage("Outfit loaded successfully.", "success");

    } catch (error) {
        showMessage(error.message, "error");
    }
}


// ==========================================
// Save Outfit
// ==========================================

// Get the current local date and time
// Example: 2026-12-09T14:30:05
function localDateTimeNow() {
    const now = new Date();

    function pad(number) {
        return String(number).padStart(2, "0");
    }

    return now.getFullYear() + "-" +
        pad(now.getMonth() + 1) + "-" +
        pad(now.getDate()) + "T" +
        pad(now.getHours()) + ":" +
        pad(now.getMinutes()) + ":" +
        pad(now.getSeconds());
}


// Send a POST request with JSON data
function postJson(path, body) {
    return apiRequest(path, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });
}


// Prepare the selected items and their canvas positions for saving
function layoutForSave() {
    const pieces = [];

    selectedItems.forEach(function (item, itemId) {
        const place = layout.get(itemId);

        pieces.push({
            itemId: itemId,
            positionX: round2(place.x),
            positionY: round2(place.y),
            width: round2(place.w),
            height: round2(place.h),
            zIndex: place.z,
            zindex: place.z
        });
    });

    // Sort items according to their layer order
    pieces.sort(function (a, b) {
        return a.zIndex - b.zIndex;
    });

    return pieces;
}


// Build the outfit information entered by the user
function buildOutfitData() {
    return {
        outfitName: nameEl.value.trim(),
        itemIds: Array.from(selectedItems.keys())
    };
}


// Validate the outfit information before saving
function validateOutfit(data) {

    if (data.outfitName === "") {
        return "Please enter a name for your outfit";
    }

    if (data.outfitName.length > 100) {
        return "The name is too long (max 100 characters)";
    }

    if (data.itemIds.length === 0) {
        return "Pick at least one item for your outfit";
    }

    return "";
}


// Delete an outfit if saving its items fails
// This prevents leaving an incomplete outfit on the server
async function discardOutfit(outfitId) {
    try {
        await apiRequest("/api/outfits/" + outfitId, {
            method: "DELETE"
        });

    } catch (firstError) {

        // Try deleting the associated items before deleting the outfit
        try {
            const links = (
                await apiRequest("/api/outfits/" + outfitId + "/items")
            ) || [];

            for (const link of links) {
                await apiRequest(
                    "/api/outfits/" + outfitId + "/items/" + link.itemId,
                    {
                        method: "DELETE"
                    }
                );
            }

            await apiRequest("/api/outfits/" + outfitId, {
                method: "DELETE"
            });

        } catch (secondError) {
            // No further cleanup action is available
        }
    }
}


// Save the outfit and its selected items
async function saveOutfit() {
    const data = buildOutfitData();
    const problem = validateOutfit(data);

    // Stop if the outfit information is invalid
    if (problem) {
        showMessage(problem, "error");
        return;
    }

    saveBtn.disabled = true;
    showMessage("Saving...", "");

    let outfitId = null;

    try {

        // Step 1: Create the outfit using its name and creation date
        const created = await postJson("/api/outfits", {
            outfitName: data.outfitName,
            createdAt: localDateTimeNow()
        });

        outfitId = created.outfitId;

        // Step 2: Save each selected item with its canvas layout
        for (const piece of layoutForSave()) {
            await postJson(
                "/api/outfits/" + outfitId + "/items",
                piece
            );
        }

        // Clear the canvas after a successful save
        selectedItems.clear();
        layout.clear();

        activeId = null;
        nameEl.value = "";

        renderItems(loadedItems);
        updateSelection();

        showMessage(
            'Saved "' + data.outfitName +
            '"! You can find it in My Outfits.',
            "success"
        );

    } catch (error) {

        // Remove the incomplete outfit if saving fails
        if (outfitId !== null) {
            await discardOutfit(outfitId);
        }

        showMessage(error.message, "error");

    } finally {
        saveBtn.disabled = false;
    }
}


// ==========================================
// Event Listeners
// ==========================================

// Save the outfit when the Save button is clicked
saveBtn.addEventListener("click", saveOutfit);


// Clear validation messages when the outfit name changes
nameEl.addEventListener("input", function () {
    showMessage("", "");
});


// Add or remove an item when its wardrobe card is clicked
itemsEl.addEventListener("click", function (event) {
    const card = event.target.closest(".card.selectable");

    if (!card) {
        return;
    }

    const id = Number(card.dataset.id);

    // Remove the item if it is already selected
    if (selectedItems.has(id)) {
        removeFromOutfit(id);
        card.classList.remove("selected");

    } else {

        // Otherwise, add it to the outfit canvas
        const item = loadedItems.find(function (i) {
            return i.itemId === id;
        });

        if (item) {
            addToOutfit(item);
            card.classList.add("selected");
        }
    }

    updateSelection();
});


// ==========================================
// Canvas Dragging and Resizing
// ==========================================

// Select and start moving or resizing a canvas item
canvasEl.addEventListener("pointerdown", function (event) {

    // Ignore non-left mouse button clicks
    if (event.pointerType === "mouse" && event.button !== 0) {
        return;
    }

    const piece = event.target.closest(".piece");

    // Clear the active selection if the canvas background is clicked
    if (!piece) {
        activeId = null;
        highlightActive();
        return;
    }

    const id = Number(piece.dataset.id);
    const place = layout.get(id);

    if (!place) {
        return;
    }

    activeId = id;
    highlightActive();

    const rect = canvasEl.getBoundingClientRect();

    // Store the starting position and dimensions for the drag operation
    drag = {
        mode: event.target.closest(".handle") ? "resize" : "move",
        id: id,
        element: piece,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        canvasWidth: rect.width,
        canvasHeight: rect.height,
        origin: {
            x: place.x,
            y: place.y,
            w: place.w,
            h: place.h
        }
    };

    piece.setPointerCapture(event.pointerId);
    event.preventDefault();
});


// Update the item's position or size while dragging
canvasEl.addEventListener("pointermove", function (event) {

    if (!drag || event.pointerId !== drag.pointerId) {
        return;
    }

    const place = layout.get(drag.id);

    if (!place) {
        return;
    }

    // Convert pointer movement into canvas percentages
    const dx = (
        (event.clientX - drag.startX) / drag.canvasWidth
    ) * 100;

    const dy = (
        (event.clientY - drag.startY) / drag.canvasHeight
    ) * 100;


    // Move the item within the canvas boundaries
    if (drag.mode === "move") {

        place.x = clamp(
            drag.origin.x + dx,
            0,
            100 - place.w
        );

        place.y = clamp(
            drag.origin.y + dy,
            0,
            100 - place.h
        );

    } else {

        // Resize the item while keeping its minimum size
        place.w = clamp(
            drag.origin.w + dx,
            MIN_SIZE,
            100 - place.x
        );

        place.h = clamp(
            drag.origin.h + dy,
            MIN_SIZE,
            100 - place.y
        );
    }

    applyPlace(drag.element, place);
});


// End the current drag or resize operation
function endDrag(event) {
    if (drag && event.pointerId === drag.pointerId) {
        drag = null;
    }
}


// Listen for pointer release or cancellation
canvasEl.addEventListener("pointerup", endDrag);
canvasEl.addEventListener("pointercancel", endDrag);


// ==========================================
// Canvas Tool Buttons
// ==========================================

// Move the active item one layer forward
forwardBtn.addEventListener("click", function () {
    moveLayer(1);
});


// Move the active item one layer backward
backBtn.addEventListener("click", function () {
    moveLayer(-1);
});


// Remove the active item from the outfit
removeBtn.addEventListener("click", function () {

    if (activeId === null) {
        return;
    }

    const id = activeId;

    removeFromOutfit(id);

    // Remove the selected style from its wardrobe card
    const card = itemsEl.querySelector(
        '.card[data-id="' + id + '"]'
    );

    if (card) {
        card.classList.remove("selected");
    }

    updateSelection();
});


// ==========================================
// Category Filtering
// ==========================================

// Load wardrobe items when a category chip is selected
categoriesEl.addEventListener("click", function (event) {
    const chip = event.target.closest(".chip");

    if (!chip) {
        return;
    }

    // Update the active category chip
    categoriesEl.querySelectorAll(".chip").forEach(function (c) {
        c.classList.remove("active");
    });

    chip.classList.add("active");

    // Load items belonging to the selected category
    currentCategory = chip.dataset.category;

    loadItems();
});


// ==========================================
// Initialize Outfit Builder
// ==========================================

async function initializeBuilder() {

    // Display the initial empty selection
    updateSelection();

    // Load wardrobe items
    await loadItems();

    // Load an existing outfit if the page is in edit mode
    if (editingOutfitId) {
        await loadExistingOutfit();
    }
}


// Start the outfit builder
initializeBuilder();
