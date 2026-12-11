package com.looma.looma.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.looma.looma.entity.Outfit;
import com.looma.looma.entity.OutfitItem;
import com.looma.looma.service.OutfitService;

import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/outfits")
public class OutfitController {

    private final OutfitService outfitService;

    public OutfitController(OutfitService outfitService) {
        this.outfitService = outfitService;
    }

    // Create a new outfit
    @PostMapping
    public Outfit createOutfit(
            @RequestBody Outfit outfit,
            HttpSession session) {

        Integer userId = getUserId(session);
        return outfitService.createOutfit(outfit, userId);
    }

    // Get all outfits belonging to the logged-in user
    @GetMapping
    public List<Outfit> getUserOutfits(HttpSession session) {

        Integer userId = getUserId(session);
        return outfitService.getUserOutfits(userId);
    }

    // Get a specific outfit
    @GetMapping("/{outfitId}")
    public Outfit getOutfit(
            @PathVariable Integer outfitId,
            HttpSession session) {

        Integer userId = getUserId(session);
        return outfitService.getOutfit(outfitId, userId);
    }

    // Update outfit name
    @PutMapping("/{outfitId}")
    public Outfit updateOutfit(
            @PathVariable Integer outfitId,
            @RequestBody Outfit outfit,
            HttpSession session) {

        Integer userId = getUserId(session);

        return outfitService.updateOutfit(
                outfitId, outfit.getOutfitName(), userId);
    }

    // Delete an outfit
    @DeleteMapping("/{outfitId}")
    public void deleteOutfit(
            @PathVariable Integer outfitId,
            HttpSession session) {

        Integer userId = getUserId(session);
        outfitService.deleteOutfit(outfitId, userId);
    }

    // Add an item to an outfit
    @PostMapping("/{outfitId}/items")
    public OutfitItem addItem(
            @PathVariable Integer outfitId,
            @RequestBody OutfitItem outfitItem,
            HttpSession session) {

        Integer userId = getUserId(session);

        return outfitService.addItem(
                outfitId, outfitItem, userId);
    }

    // Get all items in an outfit
    @GetMapping("/{outfitId}/items")
    public List<OutfitItem> getOutfitItems(
            @PathVariable Integer outfitId,
            HttpSession session) {

        Integer userId = getUserId(session);

        return outfitService.getOutfitItems(
                outfitId, userId);
    }

    // Update an outfit item's position and size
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

    // Remove an item from an outfit
    @DeleteMapping("/{outfitId}/items/{itemId}")
    public void removeItem(
            @PathVariable Integer outfitId,
            @PathVariable Integer itemId,
            HttpSession session) {

        Integer userId = getUserId(session);

        outfitService.removeItem(
                outfitId, itemId, userId);
    }

    // Get the logged-in user's ID from the session
    private Integer getUserId(HttpSession session) {

        Integer userId = (Integer) session.getAttribute("userId");

        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Not logged in");
        }

        return userId;
    }
}
