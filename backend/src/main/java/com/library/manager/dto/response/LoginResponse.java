package com.library.manager.dto.response;

import java.time.Instant;

/**
 * data of a successful login. tokenType is always "Bearer": the client then sends
 * "Authorization: Bearer <token>" with every request.
 */
public record LoginResponse(String token, String tokenType, Instant expiresAt, String username, String role) {
}