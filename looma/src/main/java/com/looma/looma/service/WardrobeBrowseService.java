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

    // Get wardrobe items with an optional category filter
    public List<WardrobeItem> getItems(Integer userId, String category) {

        if (category == null || category.isBlank()) {
            return itemRepository.findByUserId(userId);
        }

        String validCategory = ItemCategory.normalize(category);

        return itemRepository.findByUserIdAndCategoryIgnoreCase(
                userId, validCategory);
    }

    // Add a new wardrobe item
    public WardrobeItem addItem(WardrobeItem item, Integer userId) {

        String validCategory = ItemCategory.normalize(item.getCategory());

        item.setCategory(validCategory);
        item.setUserId(userId);

        return itemRepository.save(item);
    }

    // Update an existing wardrobe item
    public WardrobeItem updateItem(
            Integer itemId,
            WardrobeItem updatedItem,
            Integer userId) {

        WardrobeItem existingItem = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Item not found in your wardrobe"));

        // Verify item ownership
        if (!existingItem.getUserId().equals(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Item not found in your wardrobe");
        }

        // Update item information
        existingItem.setItemName(updatedItem.getItemName());
        existingItem.setCategory(
                ItemCategory.normalize(updatedItem.getCategory()));
        existingItem.setBrand(updatedItem.getBrand());
        existingItem.setProductNumber(updatedItem.getProductNumber());
        existingItem.setImageUrl(updatedItem.getImageUrl());

        return itemRepository.save(existingItem);
    }

    // Delete a wardrobe item
    public void deleteItem(Integer itemId, Integer userId) {

        if (!itemRepository.existsByItemIdAndUserId(itemId, userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Item not found in your wardrobe");
        }

        itemRepository.deleteById(itemId);
    }
}
