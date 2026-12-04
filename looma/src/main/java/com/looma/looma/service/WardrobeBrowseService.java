// Location: backend/src/main/java/com/looma/looma/service/WardrobeBrowseService.java
// Purpose: list a user's items (optional category filter) and delete an item.
package com.looma.looma.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.looma.looma.entity.WardrobeItem;
import com.looma.looma.repository.WardrobeItemRepository;
import com.looma.looma.validation.ItemCategory;

@Service
public class WardrobeBrowseService {

    private final WardrobeItemRepository itemRepository;

    public WardrobeBrowseService(WardrobeItemRepository itemRepository) {
        this.itemRepository = itemRepository;
    }

    public List<WardrobeItem> getItems(Integer userId, String category) {
        if (category == null || category.isBlank()) {
            return itemRepository.findByUserId(userId);
        }
        String validCategory = ItemCategory.normalize(category);
        return itemRepository.findByUserIdAndCategoryIgnoreCase(userId, validCategory);
    }

    public void deleteItem(Integer itemId, Integer userId) {
        if (!itemRepository.existsByItemIdAndUserId(itemId, userId)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Item not found in your wardrobe");
        }

        itemRepository.deleteById(itemId);
    }
    
    public WardrobeItem addItem(WardrobeItem item, Integer userId) {
        String validCategory = ItemCategory.normalize(item.getCategory());
        item.setCategory(validCategory);
        item.setUserId(userId);
        return itemRepository.save(item);
    }
    

    // Update an existing wardrobe item
    public WardrobeItem updateItem(Integer itemId, WardrobeItem updatedItem, Integer userId) {

        // Find the item or return NOT_FOUND
        WardrobeItem existingItem = itemRepository.findById(itemId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Item not found in your wardrobe"));

        // Make sure the item belongs to the logged-in user
        if (!existingItem.getUserId().equals(userId)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Item not found in your wardrobe");
        }

        // Update item information
        existingItem.setItemName(updatedItem.getItemName());
        existingItem.setCategory(ItemCategory.normalize(updatedItem.getCategory()));
        existingItem.setBrand(updatedItem.getBrand());
        existingItem.setProductNumber(updatedItem.getProductNumber());
        existingItem.setImageUrl(updatedItem.getImageUrl());

        // Save updated item
        return itemRepository.save(existingItem);
    }

}
