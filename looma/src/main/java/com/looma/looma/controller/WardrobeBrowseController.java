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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.looma.looma.entity.WardrobeItem;
import com.looma.looma.service.WardrobeBrowseService;

import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/items")
public class WardrobeBrowseController {

    private final WardrobeBrowseService browseService;

    public WardrobeBrowseController(WardrobeBrowseService browseService) {
        this.browseService = browseService;
    }

    // Get wardrobe items, optionally filtered by category
    @GetMapping
    public List<WardrobeItem> getItems(
            HttpSession session,
            @RequestParam(name = "category", required = false) String category) {

        Integer userId = getUserId(session);

        return browseService.getItems(userId, category);
    }

    // Add a new wardrobe item
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WardrobeItem addItem(
            @RequestBody WardrobeItem item,
            HttpSession session) {

        Integer userId = getUserId(session);

        return browseService.addItem(item, userId);
    }

    // Update an existing wardrobe item
    @PutMapping("/{itemId}")
    public WardrobeItem updateItem(
            @PathVariable("itemId") Integer itemId,
            @RequestBody WardrobeItem updatedItem,
            HttpSession session) {

        Integer userId = getUserId(session);

        return browseService.updateItem(itemId, updatedItem, userId);
    }

    // Delete a wardrobe item
    @DeleteMapping("/{itemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteItem(
            @PathVariable("itemId") Integer itemId,
            HttpSession session) {

        Integer userId = getUserId(session);

        browseService.deleteItem(itemId, userId);
    }

    // Get the logged-in user's ID from the session
    private Integer getUserId(HttpSession session) {

        Integer userId = (Integer) session.getAttribute("userId");

        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Not logged in"
            );
        }

        return userId;
    }
}
