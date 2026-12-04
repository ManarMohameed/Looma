package com.looma.looma.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.looma.looma.entity.WardrobeItem;

    public interface WardrobeItemRepository extends JpaRepository<WardrobeItem, Integer> {
        
    	List<WardrobeItem> findByUserId(Integer userId); //تطلع القطع الخاصه بالمستخدم عبر الid 

        List<WardrobeItem> findByUserIdAndCategoryIgnoreCase(Integer userId, String category);//تختار نوع تطلعه زي التوب مثلا
        
        boolean existsByItemIdAndUserId(Integer itemId, Integer userId);
    }