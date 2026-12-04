package com.looma.looma.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.looma.looma.entity.OutfitItem;
import java.util.List;
import java.util.Optional;

public interface OutfitItemRepository extends JpaRepository<OutfitItem, Integer> {

    List<OutfitItem> findByOutfitId(Integer outfitId);

    Optional<OutfitItem> findByOutfitIdAndItemId(Integer outfitId, Integer itemId);

    void deleteByOutfitIdAndItemId(Integer outfitId, Integer itemId);

}