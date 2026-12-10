let currentCategory = "";
let loadedItems = [];
const selectedItems = new Map(); // itemId -> item
const layout = new Map();        // itemId -> { x, y, w, h, z } in percent of the canvas
let activeId = null;             // the piece selected on the canvas
let drag = null;                 // the move or resize that is happening right now

const MIN_SIZE = 8; // the smallest width or height of a piece, in percent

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

function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = "message" + (type ? " " + type : "");
}

function round2(number) {
  return Math.round(number * 100) / 100;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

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

// —— The outfit (what is on the canvas) ——

function nextLayer() {
  let max = 0;
  layout.forEach(function (place) {
    if (place.z > max) {
      max = place.z;
    }
  });
  return max + 1;
}

// A new piece starts at a slightly shifted spot so every piece can be seen
function addToOutfit(item) {
  const step = (selectedItems.size % 6) * 8;
  selectedItems.set(item.itemId, item);
  layout.set(item.itemId, { x: 6 + step, y: 6 + step, w: 40, h: 40, z: nextLayer() });
  activeId = item.itemId;
}

function removeFromOutfit(itemId) {
  selectedItems.delete(itemId);
  layout.delete(itemId);
  if (activeId === itemId) {
    activeId = null;
  }
}

function applyPlace(element, place) {
  element.style.left = place.x + "%";
  element.style.top = place.y + "%";
  element.style.width = place.w + "%";
  element.style.height = place.h + "%";
}

// Shows which piece is active and enables or disables the tool buttons
function highlightActive() {
  canvasEl.querySelectorAll(".piece").forEach(function (element) {
    element.classList.toggle("active", Number(element.dataset.id) === activeId);
  });

  const none = activeId === null;
  forwardBtn.disabled = none;
  backBtn.disabled = none;
  removeBtn.disabled = none;
}

function renderCanvas() {
  canvasEl.innerHTML = "";

  if (selectedItems.size === 0) {
    const hint = document.createElement("p");
    hint.className = "canvas-empty";
    hint.textContent = "Pick items below to build your outfit";
    canvasEl.appendChild(hint);
    highlightActive();
    return;
  }

  selectedItems.forEach(function (item, itemId) {
    const place = layout.get(itemId);

    const piece = document.createElement("div");
    piece.className = "piece";
    piece.dataset.id = itemId;
    piece.title = item.itemName || "";
    piece.style.zIndex = place.z;
    applyPlace(piece, place);

    const src = imageSrc(item.imageUrl);
    if (src) {
      piece.style.backgroundImage = "url('" + src + "')";
    } else {
      piece.classList.add("no-photo");
      piece.textContent = item.itemName || "Item";
    }

    const handle = document.createElement("div");
    handle.className = "handle";
    piece.appendChild(handle);

    canvasEl.appendChild(piece);
  });

  highlightActive();
}

function updateSelection() {
  countEl.textContent = selectedItems.size + " selected";
  renderCanvas();
  showMessage("", "");
}

// Moves the active piece one layer forward (1) or back (-1)
function moveLayer(direction) {
  if (activeId === null) {
    return;
  }

  const ids = Array.from(layout.keys()).
  sort(function (a, b) {
      return layout.get(a).z - layout.get(b).z;
    });

    const index = ids.indexOf(activeId);
    const neighbour = index + direction;
    if (neighbour < 0 || neighbour >= ids.length) {
      return;
    }

    const mine = layout.get(activeId);
    const other = layout.get(ids[neighbour]);
    const saved = mine.z;
    mine.z = other.z;
    other.z = saved;

    renderCanvas();
  }

  // —— The wardrobe items ——

  function createCard(item) {
    const card = document.createElement("div");
    card.className = "card selectable" + (selectedItems.has(item.itemId) ? " selected" : "");
    card.dataset.id = item.itemId;

    const photo = document.createElement("div");
    photo.className = "photo";
    fillPhoto(photo, item);

    const name = document.createElement("h3");
    name.textContent = item.itemName;

    const details = document.createElement("p");
    details.textContent = [item.brand, item.productNumber].filter(Boolean).join(" - ");

    card.append(photo, name, details);
    return card;
  }

  function renderItems(items) {
    itemsEl.innerHTML = "";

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

  async function loadItems() {
    showMessage("", "");

    let path = "/api/items";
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

  // —— Saving an outfit ——

  // Current time as a local date-time text, for example 2026-12-09T14:30:05
  function localDateTimeNow() {
    const now = new Date();
    function pad(number) {
      return String(number).padStart(2, "0");
    }
    return now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate()) +
      "T" + pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds());
  }

  function postJson(path, body) {
    return apiRequest(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
  }

  // The pieces with the position and size they have on the canvas (percent values)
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
        zindex: place.z // we send both names, the backend reads the one it knows
      });
    });

    pieces.sort(function (a, b) {
      return a.zIndex - b.zIndex;
    });
    return pieces;
  }

  // The data the user typed and picked
  function buildOutfitData() {
    return {
      outfitName: nameEl.value.trim(),
      itemIds: Array.from(selectedItems.keys())
    };
  }

  // Returns an error text, or "" when everything is fine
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

  // Best effort: remove a half-saved outfit so we do not leave an empty one behind
  async function discardOutfit(outfitId) {
    try {
      await apiRequest("/api/outfits/" + outfitId, { method: "DELETE" });
    } catch (firstError) {
      try {
        const links = (await apiRequest("/api/outfits/" + outfitId + "/items")) || [];
        for (const link of links) {
          await apiRequest("/api/outfits/" + outfitId + "/items/" + link.itemId, { method: "DELETE" });
        }
        await apiRequest("/api/outfits/" + outfitId, { method: "DELETE" });
      } catch (secondError) {
        // nothing more we can do
      }
    }
  }

  async function saveOutfit() {
	const data = buildOutfitData();
	  const problem = validateOutfit(data);

	  if (problem) {
	    showMessage(problem, "error");
	    return;
	  }

	  saveBtn.disabled = true;
	  showMessage("Saving...", "");

	  let outfitId = null;

	  try {
	    // Step 1: create the outfit (only its name)
	    const created = await postJson("/api/outfits", {
	      outfitName: data.outfitName,
	      createdAt: localDateTimeNow()
	    });
	    outfitId = created.outfitId;

	    // Step 2: add every piece with its position and size from the canvas
	    for (const piece of layoutForSave()) {
	      await postJson("/api/outfits/" + outfitId + "/items", piece);
	    }

	    // Start fresh for the next outfit
	    selectedItems.clear();
	    layout.clear();
	    activeId = null;
	    nameEl.value = "";
	    renderItems(loadedItems);
	    updateSelection();

	    showMessage('Saved "' + data.outfitName + '"! You can find it in My Outfits.', "success");
	  } catch (error) {
	    if (outfitId !== null) {
	      await discardOutfit(outfitId);
	    }
	    showMessage(error.message, "error");
	  } finally {
	    saveBtn.disabled = false;
	  }
	}

	// —— Events ——

	saveBtn.addEventListener("click", saveOutfit);

	nameEl.addEventListener("input", function () {
	  showMessage("", "");
	});

	// Click on an item in the wardrobe = add it to the canvas, click again = remove it
	itemsEl.addEventListener("click", function (event) {
	  const card = event.target.closest(".card.selectable");
	  if (!card) {
	    return;
	  }

	  const id = Number(card.dataset.id);

	  if (selectedItems.has(id)) {
	    removeFromOutfit(id);
	    card.classList.remove("selected");
	  } else {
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

	// Press on a piece = make it active and start moving it (or resizing it, if you press the handle)
	canvasEl.addEventListener("pointerdown", function (event) {
	  if (event.pointerType === "mouse" && event.button !== 0) {
	    return;
	  }

	  const piece = event.target.closest(".piece");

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
	  drag = {
	    mode: event.target.closest(".handle") ? "resize" : "move",
	    id: id,
	    element: piece,
	    pointerId: event.pointerId,
	    startX: event.clientX,
	    startY: event.clientY,
	    canvasWidth: rect.width,
	    canvasHeight: rect.height,
	    origin: { x: place.x, y: place.y, w: place.w, h: place.h }
	  };

	  piece.setPointerCapture(event.pointerId);
	  event.preventDefault();
	});

	canvasEl.addEventListener("pointermove", function (event) {
	  if (!drag || event.pointerId !== drag.pointerId) {
	    return;
	  }

	  const place = layout.get(drag.id);
	  if (!place) {
	    return;
	  }

	  const dx = ((event.clientX - drag.startX) / drag.canvasWidth) * 100;
	  const dy = ((event.clientY - drag.startY) / drag.canvasHeight) * 100;

	  if (drag.mode === "move") {
	    place.x = clamp(drag.origin.x + dx, 0, 100 - place.w);
	    place.y = clamp(drag.origin.y + dy, 0, 100 - place.h);
	  } else {
	    place.w = clamp(drag.origin.w + dx, MIN_SIZE, 100 - place.x);
	    place.h = clamp(drag.origin.h + dy, MIN_SIZE, 100 - place.y);
	  }

	  applyPlace(drag.element, place);
	});

	function endDrag(event) {
	  if (drag && event.pointerId === drag.pointerId) {
	    drag = null;
	  }
	}

	canvasEl.addEventListener("pointerup", endDrag);
	canvasEl.addEventListener("pointercancel", endDrag);

	forwardBtn.addEventListener("click", function () {
	  moveLayer(1);
	});

	backBtn.addEventListener("click", function () {
	  moveLayer(-1);
	});

	// Remove the active piece from the outfit
	removeBtn.addEventListener("click", function () {
	  if (activeId === null) {
	    return;
	  }

	  const id = activeId;
	  removeFromOutfit(id);

	  const card = itemsEl.querySelector('.card[data-id="' + id + '"]');
	  if (card) {
	    card.classList.
		remove("selected");
		  }

		  updateSelection();
		});

		categoriesEl.addEventListener("click", function (event) {
		  const chip = event.target.closest(".chip");
		  if (!chip) {
		    return;
		  }

		  categoriesEl.querySelectorAll(".chip").forEach(function (c) {
		    c.classList.remove("active");
		  });
		  chip.classList.add("active");

		  currentCategory = chip.dataset.category;
		  loadItems();
		});

		updateSelection();
		loadItems();