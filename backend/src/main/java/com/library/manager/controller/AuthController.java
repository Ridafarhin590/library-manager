package com.library.manager.controller;

import com.library.manager.dto.request.LoginRequest;
import com.library.manager.dto.response.ApiResponse;
import com.library.manager.dto.response.CurrentUserResponse;
import com.library.manager.dto.response.LoginResponse;
import com.library.manager.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /**
     * POST /api/v1/auth/login  { "username": "admin", "password": "..." } -> token.
     * Open to everyone (see SecurityConfig).
     */
    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok("Login successful", authService.login(request));
    }

    /** GET /api/v1/auth/me -> who the sent token belongs to. Needs a valid token. */
    @GetMapping("/me")
    public ApiResponse<CurrentUserResponse> me(Authentication authentication) {
        String role = authentication.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
        return ApiResponse.ok("Current user", new CurrentUserResponse(authentication.getName(), role));
    }
}