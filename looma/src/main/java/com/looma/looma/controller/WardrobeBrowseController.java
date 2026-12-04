// Location: backend/src/main/java/com/looma/looma/controller/WardrobeBrowseController.java
// Purpose: endpoints GET /api/items?userId=&category= and DELETE /api/items/{itemId}.
package com.looma.looma.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PutMapping;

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

    @GetMapping
    public List<WardrobeItem> getItems(
            HttpSession session,
            @RequestParam(name = "category", required = false) String category) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Not logged in");
        }
        return browseService.getItems(userId, category);
    }

    @DeleteMapping("/{itemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteItem(
            @PathVariable("itemId") Integer itemId,
            HttpSession session) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Not logged in");
        }
        browseService.deleteItem(itemId, userId);
    }
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WardrobeItem addItem(
            @RequestBody WardrobeItem item,
            HttpSession session) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Not logged in");
        }
        return browseService.addItem(item, userId);
    }
    
 // Update an existing wardrobe item
    @PutMapping("/{itemId}")
    public WardrobeItem updateItem(
            @PathVariable("itemId") Integer itemId,
            @RequestBody WardrobeItem updatedItem,
            HttpSession session) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Not logged in");
        }
        return browseService.updateItem(itemId, updatedItem, userId);
    }
}
