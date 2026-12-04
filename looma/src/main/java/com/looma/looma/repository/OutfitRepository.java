package com.looma.looma.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.looma.looma.entity.Outfit;
import java.util.List;

public interface OutfitRepository extends JpaRepository<Outfit, Integer> {

    List<Outfit> findByUserId(Integer userId);

}