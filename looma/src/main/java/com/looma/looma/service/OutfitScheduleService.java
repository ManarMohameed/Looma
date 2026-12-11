package com.looma.looma.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.looma.looma.entity.Outfit;
import com.looma.looma.entity.OutfitSchedule;
import com.looma.looma.repository.OutfitRepository;
import com.looma.looma.repository.OutfitScheduleRepository;

@Service
public class OutfitScheduleService {

    private final OutfitScheduleRepository scheduleRepository;
    private final OutfitRepository outfitRepository;
    private final OutfitService outfitService;

    public OutfitScheduleService(
            OutfitScheduleRepository scheduleRepository,
            OutfitRepository outfitRepository,
            OutfitService outfitService) {

        this.scheduleRepository = scheduleRepository;
        this.outfitRepository = outfitRepository;
        this.outfitService = outfitService;
    }

    // Create a new outfit schedule
    public OutfitSchedule createSchedule(
            Integer outfitId,
            LocalDateTime scheduledAt,
            Integer userId) {

        // Verify outfit ownership
        outfitService.getOutfit(outfitId, userId);

        // Validate the scheduled date and time
        if (scheduledAt == null ||
                !scheduledAt.isAfter(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a future date and time");
        }

        OutfitSchedule schedule = new OutfitSchedule();

        schedule.setOutfitId(outfitId);
        schedule.setScheduledAt(scheduledAt);
        schedule.setReminderAt(scheduledAt.minusHours(24));
        schedule.setReminderSeen(false);

        return scheduleRepository.save(schedule);
    }

    // Get all schedules belonging to the logged-in user
    public List<OutfitSchedule> getUserSchedules(Integer userId) {

        List<Outfit> userOutfits =
                outfitRepository.findByUserId(userId);

        List<OutfitSchedule> schedules = new ArrayList<>();

        for (Outfit outfit : userOutfits) {
            schedules.addAll(
                    scheduleRepository.findByOutfitId(
                            outfit.getOutfitId())
            );
        }

        return schedules;
    }

    // Update an existing schedule
    public OutfitSchedule updateSchedule(
            Integer scheduleId,
            LocalDateTime scheduledAt,
            Integer userId) {

        OutfitSchedule schedule = scheduleRepository
                .findById(scheduleId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Schedule not found"));

        // Verify outfit ownership
        outfitService.getOutfit(schedule.getOutfitId(), userId);

        // Validate the new scheduled date and time
        if (scheduledAt == null ||
                !scheduledAt.isAfter(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a future date and time");
        }

        schedule.setScheduledAt(scheduledAt);
        schedule.setReminderAt(scheduledAt.minusHours(24));
        schedule.setReminderSeen(false);

        return scheduleRepository.save(schedule);
    }

    // Delete a schedule
    public void deleteSchedule(
            Integer scheduleId,
            Integer userId) {

        OutfitSchedule schedule = scheduleRepository
                .findById(scheduleId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Schedule not found"));

        // Verify outfit ownership before deletion
        outfitService.getOutfit(schedule.getOutfitId(), userId);

        scheduleRepository.delete(schedule);
    }
}
