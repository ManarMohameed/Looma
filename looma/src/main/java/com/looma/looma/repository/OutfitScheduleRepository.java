package com.looma.looma.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.looma.looma.entity.OutfitSchedule;

public interface OutfitScheduleRepository
        extends JpaRepository<OutfitSchedule, Integer> {

    List<OutfitSchedule> findByOutfitId(Integer outfitId);

    List<OutfitSchedule> findByReminderSeenFalse();
}
