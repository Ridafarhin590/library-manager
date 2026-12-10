package com.library.manager.repository;

import com.library.manager.entity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<AppUser, Long> {

    /** Login: an account that is not soft-deleted. Usernames are stored in lower case. */
    Optional<AppUser> findByUsernameAndDeletedFalse(String username);

    /** Startup seeding: deleted accounts count too, because the username column is unique. */
    boolean existsByUsername(String username);
}