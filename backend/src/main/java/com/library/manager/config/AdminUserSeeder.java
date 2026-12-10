package com.library.manager.config;

import com.library.manager.entity.AppUser;
import com.library.manager.entity.Role;
import com.library.manager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.Locale;

/**
 * Creates the login accounts at startup:
 * - an ADMIN, only when ADMIN_PASSWORD is set;
 * - a LIBRARIAN, only when LIBRARIAN_PASSWORD is set.
 * An account whose username already exists is never changed, and no password is ever logged.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class AdminUserSeeder implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${library.admin.username:admin}")
    private String adminUsername;

    @Value("${library.admin.password:}")
    private String adminPassword;

    @Value("${library.librarian.username:librarian}")
    private String librarianUsername;

    @Value("${library.librarian.password:}")
    private String librarianPassword;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        createIfMissing(adminUsername, adminPassword, Role.ADMIN);
        createIfMissing(librarianUsername, librarianPassword, Role.LIBRARIAN);
    }

    private void createIfMissing(String username, String password, Role role) {
        if (!StringUtils.hasText(password)) {
            log.info("{}_PASSWORD not set: no {} user created at startup", role, role);
            return;
        }
        String name = username.trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByUsername(name)) {
            return;
        }
        AppUser user = new AppUser();
        user.setUsername(name);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);
        userRepository.save(user);
        log.info("User created: username={}, role={}", name, role);
    }
}