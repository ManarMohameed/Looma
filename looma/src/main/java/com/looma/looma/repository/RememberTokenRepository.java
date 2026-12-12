package com.looma.looma.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import com.looma.looma.entity.RememberToken;

public interface RememberTokenRepository
        extends JpaRepository<RememberToken, Integer> {

    Optional<RememberToken> findByTokenHash(String tokenHash);

    List<RememberToken> findByUserUserId(Integer userId);

    @Transactional
    void deleteByTokenHash(String tokenHash);
}
