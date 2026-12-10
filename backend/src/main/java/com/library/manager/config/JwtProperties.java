package com.library.manager.config;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * library.jwt.* from application.yml. The secret comes only from the JWT_SECRET environment variable.
 * The app does not start without it, or with one shorter than 32 characters (HS256 needs a 256-bit key).
 */
@Validated
@ConfigurationProperties(prefix = "library.jwt")
public record JwtProperties(
        @NotBlank(message = "JWT_SECRET is not set")
        @Size(min = 32, message = "JWT_SECRET must be at least 32 characters")
        String secret,

        @Min(value = 1, message = "JWT_EXPIRATION_MINUTES must be at least 1")
        long expirationMinutes,

        @NotBlank
        String issuer) {
}