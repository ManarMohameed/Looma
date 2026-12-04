package com.looma.looma.controller;

import com.looma.looma.entity.Outfit;
import com.looma.looma.entity.OutfitItem;
import com.looma.looma.service.OutfitService;

import jakarta.servlet.http.HttpSession;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/outfits")
public class OutfitController {

    private final OutfitService outfitService;

    public OutfitController(OutfitService outfitService) {
        this.outfitService = outfitService;
    }

    // Create outfit
    @PostMapping
    public Outfit createOutfit(
            @RequestBody Outfit outfit,
            HttpSession session) {

        Integer userId = getUserId(session);
        return outfitService.createOutfit(outfit, userId);
    }

    // Get all user outfits
    @GetMapping
    public List<Outfit> getUserOutfits(HttpSession session) {

        Integer userId = getUserId(session);
        return outfitService.getUserOutfits(userId);
    }

    // Get one outfit
    @GetMapping("/{outfitId}")
    public Outfit getOutfit(
            @PathVariable Integer outfitId,
            HttpSession session) {

        Integer userId = getUserId(session);
        return outfitService.getOutfit(outfitId, userId);
    }

    // Rename outfit
    @PutMapping("/{outfitId}")
    public Outfit updateOutfit(
            @PathVariable Integer outfitId,
            @RequestBody Outfit outfit,
            HttpSession session) {

        Integer userId = getUserId(session);

        return outfitService.updateOutfit(
                outfitId, outfit.getOutfitName(), userId);
    }

    // Delete outfit
    @DeleteMapping("/{outfitId}")
    public void deleteOutfit(
            @PathVariable Integer outfitId,
            HttpSession session) {

        Integer userId = getUserId(session);
        outfitService.deleteOutfit(outfitId, userId);
    }

    // Add item to outfit
    @PostMapping("/{outfitId}/items")
    public OutfitItem addItem(
            @PathVariable Integer outfitId,
            @RequestBody OutfitItem outfitItem,
            HttpSession session) {

        Integer userId = getUserId(session);

        return outfitService.addItem(
                outfitId, outfitItem, userId);
    }

    // Get outfit items
    @GetMapping("/{outfitId}/items")
    public List<OutfitItem> getOutfitItems(
            @PathVariable Integer outfitId,
            HttpSession session) {

        Integer userId = getUserId(session);

        return outfitService.getOutfitItems(
                outfitId, userId);
    }

    // Update item position and size
    @PutMapping("/{outfitId}/items/{itemId}")
    public OutfitItem updateItemLayout(
            @PathVariable Integer outfitId,
            @PathVariable Integer itemId,
            @RequestBody OutfitItem updatedItem,
            HttpSession session) {

        Integer userId = getUserId(session);

        return outfitService.updateItemLayout(
                outfitId, itemId, updatedItem, userId);
    }

    // Remove item from outfit
    @DeleteMapping("/{outfitId}/items/{itemId}")
    public void removeItem(
            @PathVariable Integer outfitId,
            @PathVariable Integer itemId,
            HttpSession session) {

        Integer userId = getUserId(session);

        outfitService.removeItem(
                outfitId, itemId, userId);
    }

    // Get logged-in user ID
    private Integer getUserId(HttpSession session) {

        Integer userId = (Integer) session.getAttribute("userId");

        if (userId == null) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.UNAUTHORIZED,
                    "Not logged in");
        }

        return userId;
    }
}