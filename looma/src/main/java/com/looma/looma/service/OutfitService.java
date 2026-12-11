package com.looma.looma.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.looma.looma.entity.Outfit;
import com.looma.looma.entity.OutfitItem;
import com.looma.looma.repository.OutfitItemRepository;
import com.looma.looma.repository.OutfitRepository;
import com.looma.looma.repository.WardrobeItemRepository;

@Service
public class OutfitService {

    private final OutfitRepository outfitRepository;
    private final OutfitItemRepository outfitItemRepository;
    private final WardrobeItemRepository wardrobeItemRepository;

    public OutfitService(
            OutfitRepository outfitRepository,
            OutfitItemRepository outfitItemRepository,
            WardrobeItemRepository wardrobeItemRepository) {

        this.outfitRepository = outfitRepository;
        this.outfitItemRepository = outfitItemRepository;
        this.wardrobeItemRepository = wardrobeItemRepository;
    }

    // Create a new outfit
    public Outfit createOutfit(Outfit outfit, Integer userId) {

        outfit.setUserId(userId);

        return outfitRepository.save(outfit);
    }

    // Get all outfits belonging to a user
    public List<Outfit> getUserOutfits(Integer userId) {

        return outfitRepository.findByUserId(userId);
    }

    // Get an outfit and verify its ownership
    public Outfit getOutfit(Integer outfitId, Integer userId) {

        return outfitRepository.findById(outfitId)
                .filter(outfit -> outfit.getUserId().equals(userId))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Outfit not found"));
    }

    // Rename an outfit
    public Outfit updateOutfit(
            Integer outfitId,
            String outfitName,
            Integer userId) {

        Outfit outfit = getOutfit(outfitId, userId);

        outfit.setOutfitName(outfitName);

        return outfitRepository.save(outfit);
    }

    // Delete an outfit
    public void deleteOutfit(Integer outfitId, Integer userId) {

        Outfit outfit = getOutfit(outfitId, userId);

        outfitRepository.delete(outfit);
    }

    // Add a wardrobe item to an outfit
    public OutfitItem addItem(
            Integer outfitId,
            OutfitItem outfitItem,
            Integer userId) {

        getOutfit(outfitId, userId);

        // Verify that the item belongs to the logged-in user
        boolean belongsToUser = wardrobeItemRepository
                .existsByItemIdAndUserId(
                        outfitItem.getItemId(), userId);

        if (!belongsToUser) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Wardrobe item not found");
        }

        outfitItem.setId(null);
        outfitItem.setOutfitId(outfitId);

        return outfitItemRepository.save(outfitItem);
    }

    // Get all items in an outfit
    public List<OutfitItem> getOutfitItems(
            Integer outfitId,
            Integer userId) {

        getOutfit(outfitId, userId);

        return outfitItemRepository.findByOutfitId(outfitId);
    }

    // Update an outfit item's position and size
    public OutfitItem updateItemLayout(
            Integer outfitId,
            Integer itemId,
            OutfitItem updatedItem,
            Integer userId) {

        getOutfit(outfitId, userId);

        OutfitItem existingItem = outfitItemRepository
                .findByOutfitIdAndItemId(outfitId, itemId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Outfit item not found"));

        existingItem.setPositionX(updatedItem.getPositionX());
        existingItem.setPositionY(updatedItem.getPositionY());
        existingItem.setWidth(updatedItem.getWidth());
        existingItem.setHeight(updatedItem.getHeight());
        existingItem.setZIndex(updatedItem.getZIndex());

        return outfitItemRepository.save(existingItem);
    }

    // Remove an item from an outfit
    public void removeItem(
            Integer outfitId,
            Integer itemId,
            Integer userId) {

        getOutfit(outfitId, userId);

        outfitItemRepository.deleteByOutfitIdAndItemId(
                outfitId, itemId);
    }
}
