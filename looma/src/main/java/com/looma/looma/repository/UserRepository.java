// Location: backend/src/main/java/com/looma/looma/repository/UserRepository.java
// Purpose: talks to the "users" table (save, find, check email).
package com.looma.looma.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.looma.looma.entity.User;

public interface UserRepository extends JpaRepository<User, Integer> {

    Optional<User> findByEmail(String email); //find user by email

    boolean existsByEmail(String email); //chick if email is already exist
}
