package com.looma.looma.controller;

import java.time.LocalDateTime;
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

import com.looma.looma.entity.OutfitSchedule;
import com.looma.looma.service.OutfitScheduleService;

import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/schedules")
public class OutfitScheduleController {

    private final OutfitScheduleService scheduleService;

    public OutfitScheduleController(OutfitScheduleService scheduleService) {
        this.scheduleService = scheduleService;
    }

    // Create a new outfit schedule
    @PostMapping
    public OutfitSchedule createSchedule(
            @RequestBody ScheduleRequest request,
            HttpSession session) {

        Integer userId = getUserId(session);

        return scheduleService.createSchedule(
                request.getOutfitId(),
                request.getScheduledAt(),
                userId
        );
    }

    // Get all schedules belonging to the logged-in user
    @GetMapping
    public List<OutfitSchedule> getUserSchedules(HttpSession session) {

        Integer userId = getUserId(session);

        return scheduleService.getUserSchedules(userId);
    }

    // Update an existing schedule
    @PutMapping("/{scheduleId}")
    public OutfitSchedule updateSchedule(
            @PathVariable Integer scheduleId,
            @RequestBody ScheduleRequest request,
            HttpSession session) {

        Integer userId = getUserId(session);

        return scheduleService.updateSchedule(
                scheduleId,
                request.getScheduledAt(),
                userId
        );
    }

    // Delete a schedule
    @DeleteMapping("/{scheduleId}")
    public void deleteSchedule(
            @PathVariable Integer scheduleId,
            HttpSession session) {

        Integer userId = getUserId(session);

        scheduleService.deleteSchedule(scheduleId, userId);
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

    // Request body for creating and updating schedules
    public static class ScheduleRequest {

        private Integer outfitId;
        private LocalDateTime scheduledAt;

        public Integer getOutfitId() {
            return outfitId;
        }

        public void setOutfitId(Integer outfitId) {
            this.outfitId = outfitId;
        }

        public LocalDateTime getScheduledAt() {
            return scheduledAt;
        }

        public void setScheduledAt(LocalDateTime scheduledAt) {
            this.scheduledAt = scheduledAt;
        }
    }
}
