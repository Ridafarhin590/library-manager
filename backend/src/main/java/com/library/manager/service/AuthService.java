package com.library.manager.service;

import com.library.manager.dto.request.LoginRequest;
import com.library.manager.dto.response.LoginResponse;
import com.library.manager.entity.AppUser;
import com.library.manager.exception.InvalidCredentialsException;
import com.library.manager.repository.UserRepository;
import com.library.manager.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

/**
 * Login: checks the username and password, then gives a JWT.
 * Logs carry the user id and role only, never the password or the token.
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public LoginResponse login(LoginRequest request) {
        String username = request.username().trim().toLowerCase(Locale.ROOT);
        AppUser user = userRepository.findByUsernameAndDeletedFalse(username)
                .filter(AppUser::isEnabled)
                .filter(u -> passwordEncoder.matches(request.password(), u.getPasswordHash()))
                .orElseThrow(() -> {
                    log.warn("Failed login for username={}", username);
                    return new InvalidCredentialsException();
                });
        JwtService.IssuedToken issued = jwtService.issue(user);
        log.info("Login: userId={}, role={}", user.getId(), user.getRole());
        return new LoginResponse(issued.token(), "Bearer", issued.expiresAt(), user.getUsername(), user.getRole().name());
    }
}