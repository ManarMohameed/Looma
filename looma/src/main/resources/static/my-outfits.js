// Set this to true to see sample cards without the backend
const USE_SAMPLE_DATA = false;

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

const outfitsEl = document.getElementById("outfits");
const messageEl = document.getElementById("message");

let outfits = [];

function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = "message" + (type ? " " + type : "");
}

// The layer number of a piece (the field name may be zIndex or zindex)
function layerOf(link) {
  const z = link.zIndex !== undefined ? link.zIndex : link.zindex;
  return z === undefined || z === null ? 0 : z;
}

// Gets the outfits (with their wardrobe items) from the sample data or from the backend
async function fetchOutfits() {
  if (USE_SAMPLE_DATA) {
    return SAMPLE_OUTFITS.slice();
  }

  const results = await Promise.all([
    apiRequest("/api/outfits"),
    apiRequest("/api/items")
  ]);
  const outfitList = results[0] || [];
  const wardrobeItems = results[1] || [];

  const wardrobeById = new Map();
  wardrobeItems.forEach(function (item) {
    wardrobeById.set(item.itemId, item);
  });

  return await Promise.all(outfitList.map(async function (outfit) {
    const links = (await apiRequest("/api/outfits/" + outfit.outfitId + "/items")) || [];

    const items = links
      .slice()
      .sort(function (a, b) {
        return layerOf(a) - layerOf(b);
      })
      .map(function (link) {
        return wardrobeById.get(link.itemId);
      })
      .filter(Boolean);

    return {
      outfitId: outfit.outfitId,
      outfitName: outfit.outfitName,
      items: items
    };
  }));
}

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

function createOutfitCard(outfit) {
  const card = document.createElement("article");
  card.className = "outfit-card";
  card.dataset.id = outfit.outfitId;

  const items = outfit.items || [];

  const thumbs = document.createElement("div");
  thumbs.className = "outfit-thumbs";
  items.forEach(function (item) {
    thumbs.appendChild(createThumb(item));
  });

  const info = document.createElement("div");
  info.className = "outfit-info";

  const name = document.createElement("h3");
  name.textContent = outfit.outfitName;

  const count = document.createElement("p");
  count.textContent = items.length + (items.length === 1 ? " item" : " items");

  info.append(name, count);

  const actions = document.createElement("div");
  actions.className = "outfit-actions";

  const editBtn = document.createElement("button");
  editBtn.className = "small-btn";
  editBtn.type = "button";
  editBtn.dataset.action = "edit";
  editBtn.textContent = "Edit";

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "small-btn danger";
  deleteBtn.type = "button";
  deleteBtn.dataset.action = "delete";
  deleteBtn.textContent = "Delete";

  actions.append(editBtn, deleteBtn);

  card.append(thumbs, info, actions);
  return card;
}

function renderOutfits() {
  outfitsEl.innerHTML = "";

  if (outfits.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-text";
    empty.textContent = "No outfits yet. Tap + New to build your first look.";
    outfitsEl.
	appendChild(empty);
	    return;
	  }

	  outfits.forEach(function (outfit) {
	    outfitsEl.appendChild(createOutfitCard(outfit));
	  });
	}

	async function loadOutfits() {
	  showMessage("", "");

	  try {
	    outfits = await fetchOutfits();
	    renderOutfits();
	  } catch (error) {
	    outfitsEl.innerHTML = "";
	    showMessage(error.message, "error");
	  }
	}

	loadOutfits();
	
	// —— Delete an outfit ——

	async function deleteOutfitOnServer(outfitId) {
	  try {
	    await apiRequest("/api/outfits/" + outfitId, { method: "DELETE" });
	  } catch (firstError) {
	    // Some databases refuse to delete an outfit that still has items,
	    // so we remove its items first and then the outfit itself.
	    const links = (await apiRequest("/api/outfits/" + outfitId + "/items")) || [];
	    for (const link of links) {
	      await apiRequest("/api/outfits/" + outfitId + "/items/" + link.itemId, { method: "DELETE" });
	    }
	    await apiRequest("/api/outfits/" + outfitId, { method: "DELETE" });
	  }
	}

	async function handleDelete(card, button) {
	  const outfitId = Number(card.dataset.id);
	  const outfit = outfits.find(function (o) {
	    return o.outfitId === outfitId;
	  });
	  const name = outfit ? outfit.outfitName : "this outfit";

	  if (!window.confirm('Delete "' + name + '"? This cannot be undone.')) {
	    return;
	  }

	  button.disabled = true;
	  showMessage("Deleting...", "");

	  try {
	    if (!USE_SAMPLE_DATA) {
	      await deleteOutfitOnServer(outfitId);
	    }

	    outfits = outfits.filter(function (o) {
	      return o.outfitId !== outfitId;
	    });
	    renderOutfits();
	    showMessage('Deleted "' + name + '".', "success");
	  } catch (error) {
	    button.disabled = false;
	    showMessage(error.message, "error");
	  }
	}

	outfitsEl.addEventListener("click", function (event) {
	  const button = event.target.closest(".small-btn");
	  if (!button) {
	    return;
	  }

	  const card = button.closest(".outfit-card");
	  if (!card) {
	    return;
	  }

	  if (button.dataset.action === "delete") {
	    handleDelete(card, button);
	  }
	});