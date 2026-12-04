package com.looma.looma.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.looma.looma.entity.RememberToken;

public interface RememberTokenRepository
        extends JpaRepository<RememberToken, Integer> {
    Optional<RememberToken> findByTokenHash(String tokenHash); //تحقق مو رمز الجهاز
    List<RememberToken> findByUserUserId(Integer userId); //نعرض اجهزخ المستخدم
    void deleteByTokenHash(String tokenHash); //تسجيل الخروج من جهاز معين
    }
